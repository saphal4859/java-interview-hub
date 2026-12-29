import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-FJ-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.fetch-joins';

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
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const FETCH_JOINS_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-FJ-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Fetch Join** (`JOIN FETCH`) in JPQL, and why is it used?',
    answerMarkdown: `### Load Parent + Related Entities in ONE SQL Query

A **Fetch Join** tells Hibernate: *"Run a SQL JOIN **and** immediately initialize the associated entity/collection inside the returned objects."*

- Keeps relationships **\`FetchType.LAZY\`** globally.
- Fetches eagerly **only** for the specific query that needs it.
- Eliminates both **N+1 queries** and **\`LazyInitializationException\`**!`,
    codeSnippet: `@Query("SELECT o FROM Order o JOIN FETCH o.customer WHERE o.id = :id")
Optional<Order> findWithCustomer(@Param("id") Long id);
// Generates 1 single SQL SELECT with INNER JOIN customer`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Foundation'],
  }),
  q({
    questionId: 'JPA-FJ-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between a normal `JOIN` and a `JOIN FETCH` in JPQL?',
    answerMarkdown: `### Filtering Only vs Filtering + Loading

- **\`JOIN\`**: Joins the table in SQL **only** so you can write \`WHERE\` / \`ORDER BY\` conditions on it. The Java field stays **uninitialized (lazy)**!
- **\`JOIN FETCH\`**: Joins the table **AND** populates the Java field immediately — **zero extra SELECTs** when you call \`order.getCustomer().getName()\`.`,
    codeSnippet: `// JOIN: items are NOT loaded into Java -> still N+1!
SELECT o FROM Order o JOIN o.items i WHERE i.quantity > 5

// JOIN FETCH: items ARE loaded into Java -> 1 SQL query total!
SELECT o FROM Order o JOIN FETCH o.items i WHERE i.quantity > 5`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Foundation'],
  }),
  q({
    questionId: 'JPA-FJ-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `JOIN FETCH` (`INNER`) and `LEFT JOIN FETCH`?',
    answerMarkdown: `### When Parents Have Zero Children

- **\`JOIN FETCH\`** (INNER JOIN): Excludes any parent that has **no matching children** (e.g., a new \`Customer\` with 0 orders disappears!).
- **\`LEFT JOIN FETCH\`**: Returns **all parents** — those with children get them populated, and those without get an empty list \`[]\`.`,
    codeSnippet: `// Includes customers with 0 orders:
@Query("SELECT c FROM Customer c LEFT JOIN FETCH c.orders")
List<Customer> findAllWithOrders();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Foundation'],
  }),
  q({
    questionId: 'JPA-FJ-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `@EntityGraph` in Spring Data JPA, and how does it compare to `JOIN FETCH`?',
    answerMarkdown: `### Declarative Fetch Plan (No JPQL Required!)

\`@EntityGraph(attributePaths = {"customer", "items"})\` generates a **\`LEFT OUTER JOIN\`** under the hood **without** writing a single line of JPQL!

- **Use \`@EntityGraph\`** for simple, clean derived queries (\`findById\`, \`findByStatus\`).
- **Use \`JOIN FETCH\`** for complex custom JPQL queries with \`INNER JOIN\`, filtering, or nested logic.`,
    codeSnippet: `@EntityGraph(attributePaths = {"customer", "items"})
Optional<Order> findById(Long id); // 1 LEFT OUTER JOIN query!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Foundation'],
  }),
  q({
    questionId: 'JPA-FJ-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which SQL join type does Spring Data JPA `@EntityGraph` generate by default?',
    options: [
      { id: 'A', text: 'INNER JOIN' },
      { id: 'B', text: 'LEFT OUTER JOIN' },
      { id: 'C', text: 'RIGHT OUTER JOIN' },
      { id: 'D', text: 'CROSS JOIN' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### \`@EntityGraph\` Uses \`LEFT OUTER JOIN\`

So parent entities with \`null\` or empty associations are **never accidentally dropped** from the result set.`,
    codeSnippet: `// @EntityGraph(attributePaths = "items") -> generates LEFT OUTER JOIN order_items`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'MCQ'],
  }),
  q({
    questionId: 'JPA-FJ-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does the JPA specification normally forbid using an **alias** on `JOIN FETCH` in `WHERE` clauses?',
    answerMarkdown: `### Partial Collection Corruption Danger

If you wrote \`JOIN FETCH o.items i WHERE i.price > 100\`, Hibernate would load **only the expensive items** into \`order.getItems()\` — making the entity look like it only has those items in memory! If someone later saves or counts \`order.getItems()\`, they get **wrong data** (or Hibernate accidentally deletes the missing items with \`orphanRemoval\`)!

**Best practice:** Avoid filtering a \`JOIN FETCH\`ed collection in \`WHERE\`. Use a separate \`JOIN\` alias or a DTO projection for filtered child views.`,
    codeSnippet: `// DANGEROUS: order.getItems() will ONLY contain items > 100!
SELECT o FROM Order o JOIN FETCH o.items i WHERE i.price > 100

// SAFE: filter on a separate DTO query if you only want matching items
SELECT new com.app.ItemDto(o.id, i.name, i.price)
FROM Order o JOIN o.items i WHERE i.price > 100`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you use `JOIN FETCH` inside a **DTO projection** query (`SELECT new ...`)?',
    answerMarkdown: `### Runtime Error!

Hibernate throws:
> \`query specified join fetching, but the owner of the fetched association was not present in the select list\`

Why? Because a DTO constructor query doesn't select the parent **entity** — there is nothing to attach the fetched child onto! Use plain **\`JOIN\`** for DTO queries.`,
    codeSnippet: `// WRONG: throws IllegalArgumentException!
SELECT new com.app.OrderDto(o.id, c.name) FROM Order o JOIN FETCH o.customer c

// RIGHT: plain JOIN for DTO queries
SELECT new com.app.OrderDto(o.id, c.name) FROM Order o JOIN o.customer c`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `Page<Order> findWithItems(Pageable)` fail with `countQuery` when using `JOIN FETCH`?',
    answerMarkdown: `### Spring Generates an Invalid \`COUNT\` Query

To compute \`totalElements\`, Spring derives a count query like \`SELECT COUNT(o) FROM Order o JOIN FETCH o.items\`. Hibernate **rejects \`JOIN FETCH\` inside a \`COUNT\` query** because you can't fetch-join into a scalar count!

You must supply an explicit \`countQuery\` (without \`FETCH\`) — or better yet, use the **two-query ID pagination pattern** to also avoid in-memory paging!`,
    codeSnippet: `@Query(
    value = "SELECT o FROM Order o JOIN FETCH o.customer",
    countQuery = "SELECT COUNT(o) FROM Order o" // NO FETCH in countQuery!
)
Page<Order> findAllWithCustomer(Pageable pageable);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you safely paginate a `JOIN FETCH` on a **`@ManyToOne`** (or **`@OneToOne`**) relationship?',
    answerMarkdown: `### YES! \`*ToOne\` Does Not Multiply Rows!

- Joining a \`@ManyToOne\` (e.g., \`Order -> Customer\`) produces **1 row per Order** — so SQL \`LIMIT/OFFSET\` is 100% accurate and happens **in the database**!
- Only joining a **\`*ToMany\`** collection (\`@OneToMany\` / \`@ManyToMany\`) multiplies rows and triggers in-memory pagination (\`HHH90003004\`)!`,
    codeSnippet: `// SAFE & FAST: @ManyToOne JOIN FETCH + Pageable executes LIMIT in SQL!
@Query(
    value = "SELECT o FROM Order o JOIN FETCH o.customer",
    countQuery = "SELECT COUNT(o) FROM Order o"
)
Page<Order> findAllWithCustomer(Pageable pageable);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you perform a **nested (multi-level)** fetch join (e.g., `Order -> items -> product`)?',
    answerMarkdown: `### Chain \`JOIN FETCH\` Through Aliases

Give the first fetch join an alias (\`i\`) and fetch-join the next level (\`i.product\`). Same works with dot-notation in \`@EntityGraph(attributePaths = "items.product")\`.`,
    codeSnippet: `@Query("""
    SELECT o FROM Order o
    LEFT JOIN FETCH o.items i
    LEFT JOIN FETCH i.product
    WHERE o.id = :id
    """)
Optional<Order> findFullOrder(@Param("id") Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `@NamedEntityGraph` vs dynamic `attributePaths` in `@EntityGraph`?',
    answerMarkdown: `### Reusable Graph vs Inline Graph

- **\`@NamedEntityGraph\`**: Defined once on the **\`@Entity\`** class and referenced by name across multiple repositories.
- **\`@EntityGraph(attributePaths = {"items", "customer"})\`**: Defined right on the **repository method** — much less boilerplate and easier to read locally!`,
    codeSnippet: `// Inline (most popular in Spring Data JPA)
@EntityGraph(attributePaths = {"customer", "items.product"})
Optional<Order> findWithGraphById(Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `EntityGraphType.FETCH` and `EntityGraphType.LOAD`?',
    answerMarkdown: `### How Unlisted Attributes Behave

- **\`FETCH\`** (default): Attributes listed in the graph are treated as \`EAGER\`; **all other** attributes are treated as \`LAZY\`.
- **\`LOAD\`**: Attributes listed in the graph are treated as \`EAGER\`; all other attributes keep their **annotation's default** (\`EAGER\`/\`LAZY\`).`,
    codeSnippet: `@EntityGraph(attributePaths = "items", type = EntityGraph.EntityGraphType.FETCH)
Optional<Order> findById(Long id);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Hibernate\'s `FetchMode.JOIN` differ from JPQL `JOIN FETCH`?',
    answerMarkdown: `### Entity-Level vs Query-Level

- **\`@Fetch(FetchMode.JOIN)\`**: Applies **only** to \`findById()\` / \`em.find()\` — **completely ignored** by JPQL queries like \`findAll()\`!
- **JPQL \`JOIN FETCH\`**: Works explicitly for **that query** regardless of annotations.`,
    codeSnippet: `// @Fetch(FetchMode.JOIN) is IGNORED by findAll() / JPQL!
// Prefer explicit JOIN FETCH or @EntityGraph on repository methods.`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you use `JOIN FETCH` when two unrelated entities have no JPA `@ManyToOne` / `@OneToMany` mapping?',
    answerMarkdown: `### No — Only Mapped Associations

\`JOIN FETCH\` requires a mapped JPA association so Hibernate knows where to attach the loaded child entity. For unmapped tables, use a standard \`JOIN ... ON\` returning a **DTO projection** or tuple.`,
    codeSnippet: `@Query("""
    SELECT new com.app.AuditView(o.id, l.message)
    FROM Order o JOIN AuditLog l ON l.entityId = o.id
    """)
List<AuditView> findOrdersWithAudit();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins'],
  }),
  q({
    questionId: 'JPA-FJ-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your query `SELECT c FROM Customer c JOIN FETCH c.orders` suddenly "lost" 30% of your customers in the API response! Why?',
    answerMarkdown: `### \`INNER JOIN\` Dropped Customers With 0 Orders

\`JOIN FETCH\` defaults to **\`INNER JOIN FETCH\`**, which removes any \`Customer\` that has zero matching rows in \`orders\`!

### Fix
Change it to **\`LEFT JOIN FETCH c.orders\`**.`,
    codeSnippet: `@Query("SELECT c FROM Customer c LEFT JOIN FETCH c.orders")
List<Customer> findAllCustomers(); // keeps customers with 0 orders!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
  q({
    questionId: 'JPA-FJ-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added `WHERE i.status = \'CANCELLED\'` to `JOIN FETCH o.items i`, then called `order.setNotes("reviewed")` and committed — suddenly ALL non-cancelled items were **deleted** or missing from logic! What happened?',
    answerMarkdown: `### Filtered Fetch Join Corrupted the In-Memory Graph

Filtering a \`JOIN FETCH\`ed collection caused \`order.getItems()\` to contain **only** cancelled items instead of the real full collection!

### Fix
Never filter a fetched collection inside \`JOIN FETCH\`. Query the \`Order\` normally or use a **DTO query** to return only the cancelled items.`,
    codeSnippet: `// SAFE: query matching items directly
@Query("SELECT i FROM OrderItem i WHERE i.order.id = :orderId AND i.status = 'CANCELLED'")
List<OrderItem> findCancelledItems(@Param("orderId") Long orderId);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
  q({
    questionId: 'JPA-FJ-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer writes a `JOIN FETCH` inside a DTO constructor query and the app crashes at startup with `IllegalArgumentException: Validation failed for query`. Why?',
    answerMarkdown: `### \`JOIN FETCH\` Cannot Be Used With \`SELECT new ...\`

Because no parent entity is selected, Hibernate has nowhere to attach the fetched child! Replace \`JOIN FETCH\` with plain **\`JOIN\`**.`,
    codeSnippet: `// Replace JOIN FETCH -> JOIN
@Query("SELECT new com.app.OrderSummary(o.id, c.name) FROM Order o JOIN o.customer c")
List<OrderSummary> findSummaries();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
  q({
    questionId: 'JPA-FJ-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Boot app fails at startup with `QueryException: query specified join fetching` on a paginated `Page<Order>` repository method. How do you fix it?',
    answerMarkdown: `### Add Explicit \`countQuery\` (or Use Two-Query ID Pattern)

If joining a \`@ManyToOne\`, add \`countQuery = "SELECT COUNT(o) FROM Order o"\`. If joining a \`@OneToMany\`, use the **two-query ID pagination pattern** so you also avoid in-memory pagination!`,
    codeSnippet: `@Query(
    value = "SELECT o FROM Order o JOIN FETCH o.customer",
    countQuery = "SELECT COUNT(o) FROM Order o"
)
Page<Order> findOrders(Pageable pageable);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
  q({
    questionId: 'JPA-FJ-019',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After switching an `Order` endpoint to `JOIN FETCH o.items` AND `JOIN FETCH o.tags` (using `Set`s to avoid `MultipleBagFetchException`), payload transfer time from Postgres skyrocketed 10x! Why?',
    answerMarkdown: `### Silent Cartesian Product

Using \`Set\` avoids the *exception*, **not** the SQL Cartesian product! An order with 20 items and 15 tags returns **300 duplicate rows** over the wire for ONE order!

### Fix
Fetch \`items\` and \`tags\` in **two separate queries** inside the same \`@Transactional\` method (20 + 15 = **35 rows** instead of 300!).`,
    codeSnippet: `// 1 query (Cartesian): 20 * 15 = 300 rows per order
// 2 queries (separate): 20 + 15 = 35 rows per order!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
  q({
    questionId: 'JPA-FJ-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: An `Order` repository method uses `@EntityGraph(attributePaths = {"customer", "items"})` with `Pageable`, and you notice `HHH90003004` in logs. Why did `@EntityGraph` cause the same problem as `JOIN FETCH`?',
    answerMarkdown: `### \`@EntityGraph\` Compiles to \`LEFT JOIN FETCH\`

Under the hood, \`@EntityGraph\` **is** a fetch join! Including a \`@OneToMany\` (\`items\`) inside it with \`Pageable\` triggers the exact same in-memory pagination!

Paginate IDs first, then apply \`@EntityGraph\` on \`findAllByIdIn(List<Long> ids)\`.`,
    codeSnippet: `Page<Long> ids = orderRepo.findOrderIds(pageable);
List<Order> orders = orderRepo.findWithGraphByIdIn(ids.getContent());`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Fetch Joins', 'Scenario'],
  }),
];
