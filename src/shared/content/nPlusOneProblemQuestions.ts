import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-N1-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.n-1-problem';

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
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const N_PLUS_ONE_PROBLEM_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-N1-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **N+1 query problem** in Hibernate/JPA?',
    answerMarkdown: `### Foundation: 1 Query Turns Into 101 Queries!

You fetch a list of **N** parent records (**1 query**). Then, inside a loop (or JSON serialization), you access a child association — Hibernate fires **1 separate SQL query per parent** (**N more queries**)!

Total = **1 + N queries**!
- 10 orders -> 11 queries (feels fine in dev!)
- 1,000 orders -> **1,001 queries** (destroys production latency & DB CPU!)`,
    codeSnippet: `// Query 1: SELECT * FROM orders  (returns 100 orders)
List<Order> orders = orderRepo.findAll();

// Loop triggers 100 MORE queries!
for (Order o : orders) {
    // Query 2, 3, ..., 101: SELECT * FROM order_items WHERE order_id = ?
    System.out.println(o.getItems().size());
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Foundation'],
  }),
  q({
    questionId: 'JPA-N1-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does changing `FetchType.LAZY` to `FetchType.EAGER` fix the N+1 problem?',
    answerMarkdown: `### NO! It Actually Makes It WORSE!

- With \`FetchType.EAGER\` on a JPQL query like \`findAll()\`, Hibernate **still** runs **1 query for parents + N queries for children** — **even when you don't touch the child field!**
- With \`LAZY\`, you only pay for children when you actually access them, and you can fetch them cleanly in **1 query** with \`JOIN FETCH\` or \`@EntityGraph\`.`,
    codeSnippet: `// EAGER on @ManyToOne + findAll() -> STILL fires N+1 queries!
// NEVER use FetchType.EAGER as a "fix" for N+1!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Foundation'],
  }),
  q({
    questionId: 'JPA-N1-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 4 main ways to solve the N+1 problem in Spring Data JPA?',
    answerMarkdown: `### Your N+1 Toolkit

1. **\`JOIN FETCH\`** in JPQL — loads parent + children in **1 SQL query**.
2. **\`@EntityGraph(attributePaths = ...)\`** — cleaner, reusable declarative fetch.
3. **\`@BatchSize(size = N)\`** (or global \`default_batch_fetch_size\`) — groups N queries into \`N / batchSize\` \`WHERE id IN (...)\` queries! Great fallback with pagination!
4. **DTO projections** — select only the exact columns needed in **1 flat query**.`,
    codeSnippet: `// Solution 1: JOIN FETCH (1 SQL query)
@Query("SELECT DISTINCT o FROM Order o JOIN FETCH o.items")
List<Order> findAllWithItems();

// Solution 2: @EntityGraph (1 SQL query)
@EntityGraph(attributePaths = "items")
List<Order> findAll();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Foundation'],
  }),
  q({
    questionId: 'JPA-N1-004',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'If `orderRepo.findAll()` returns 50 orders and each accesses a lazy `items` list inside a loop, how many SQL SELECT queries execute?',
    options: [
      { id: 'A', text: '1' },
      { id: 'B', text: '2' },
      { id: 'C', text: '50' },
      { id: 'D', text: '51' },
    ],
    correctAnswers: ['D'],
    answerMarkdown: `### 1 + 50 = 51 Queries

1 query fetches all 50 orders, and then 50 separate \`SELECT * FROM order_items WHERE order_id = ?\` queries run — one per order.`,
    codeSnippet: `// 1 (orders) + 50 (items for each order) = 51 SELECT queries`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'MCQ'],
  }),
  q({
    questionId: 'JPA-N1-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you detect the N+1 problem during development and automated testing?',
    answerMarkdown: `### Make SQL Visible Immediately

1. **\`spring.jpa.show-sql=true\`** (quick glance in dev) or better: **\`datasource-proxy\` / P6Spy** (logs SQL **with real bind parameters**).
2. **Automated test assertion**: Use \`datasource-proxy\`'s \`QueryCountHolder\` (e.g. \`quick-perf\` or custom assertion) to **fail the CI test** if an endpoint executes more than \`2\` queries!`,
    codeSnippet: `logging:
  level:
    org.hibernate.SQL: DEBUG
    org.hibernate.orm.jdbc.bind: TRACE`,
    codeLang: 'yaml',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Foundation'],
  }),
  q({
    questionId: 'JPA-N1-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you combine `JOIN FETCH` on a `@OneToMany` collection with `Pageable` (pagination)?',
    answerMarkdown: `### The Infamous \`HHH90003004\` In-Memory Pagination Trap!

SQL \`LIMIT/OFFSET\` operates on **joined rows**, not distinct parent objects. So Hibernate **cannot** safely push \`LIMIT\` to the database!

Instead, it logs:
> \`firstResult/maxResults specified with collection fetch; applying in memory!\`

It loads the **ENTIRE TABLE** into JVM RAM and slices the page in Java — instant \`OutOfMemoryError\` in production!`,
    codeSnippet: `// BAD: loads ALL orders & items into RAM, then slices 20!
@Query("SELECT o FROM Order o JOIN FETCH o.items")
Page<Order> findAllWithItems(Pageable pageable);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you paginate a `@OneToMany` query WITHOUT `HHH90003004` in-memory pagination AND without N+1?',
    answerMarkdown: `### Two-Query ID Pattern (Production Gold Standard!)

1. **Query 1**: Paginate **only the parent IDs** in SQL (\`LIMIT/OFFSET\` works accurately & super fast!).
2. **Query 2**: Fetch full parents + children with \`JOIN FETCH ... WHERE o.id IN :ids\`.

Total = **2 fast SQL queries**, exact pagination, zero in-memory paging, zero N+1!`,
    codeSnippet: `// Query 1: fast SQL pagination on IDs only
@Query("SELECT o.id FROM Order o WHERE o.status = :status")
Page<Long> findIds(@Param("status") String status, Pageable pageable);

// Query 2: fetch full graphs for just those 20 IDs
@Query("SELECT DISTINCT o FROM Order o JOIN FETCH o.items WHERE o.id IN :ids")
List<Order> findAllWithItemsByIdIn(@Param("ids") List<Long> ids);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `MultipleBagFetchException`, and why does it happen when using two `JOIN FETCH`es?',
    answerMarkdown: `### Cannot Fetch Two \`List\` (\`Bag\`) Collections Together

If an entity has **two** \`@OneToMany List<...>\` collections (\`items\` AND \`payments\`) and you \`JOIN FETCH\` **both** in one query, Hibernate throws **\`MultipleBagFetchException\`** because the Cartesian product creates duplicate rows with no way to deduplicate!

### Fixes
1. Split into **two separate queries** inside the same \`@Transactional\` method (best — avoids huge Cartesian product!).
2. Or change one collection from \`List\` to \`Set\` (watch out for Cartesian product size!).`,
    codeSnippet: `// BEST FIX: 2 clean queries in one @Transactional method (no Cartesian product!)
List<Order> orders = orderRepo.findWithItemsByIdIn(ids);
orderRepo.findWithPaymentsByIdIn(ids); // populates payments in SAME L1 cache!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `spring.jpa.properties.hibernate.default_batch_fetch_size` act as a global safety net for N+1?',
    answerMarkdown: `### Turning N Queries Into \`N / 50\` Queries Automatically

Setting \`default_batch_fetch_size: 50\` makes Hibernate rewrite lazy loads into \`WHERE id IN (?, ?, ..., ?)\` chunks of 50.

It's a **zero-code-change** huge win across your entire app (100 queries -> **2 queries**)! Still use \`JOIN FETCH\` on critical hot endpoints.`,
    codeSnippet: `spring:
  jpa:
    properties:
      hibernate:
        default_batch_fetch_size: 50`,
    codeLang: 'yaml',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Cartesian Product** problem when using `JOIN FETCH` on collections?',
    answerMarkdown: `### Exploding Row Counts

If an \`Order\` has **10 items** AND **10 tags**, joining both multiplies them: \`10 * 10 = 100\` rows returned over the network **for just 1 order**! For 100 orders, Postgres transfers **10,000 rows** instead of 2,100!

### Fix
Fetch at most **one** \`@OneToMany\` per query — run a second query for the second collection inside the same persistence context.`,
    codeSnippet: `// 1 Order x 10 items x 10 tags = 100 rows in single JOIN (bad!)
// 2 queries: 10 rows + 10 rows = 20 rows total (fast!)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `JOIN` and `JOIN FETCH` in JPQL?',
    answerMarkdown: `### Filtering vs Initializing

- **\`JOIN\`**: Joins the table in SQL **only for filtering/sorting** (\`WHERE\`, \`ORDER BY\`). It does **NOT** initialize the lazy collection — accessing it in Java still causes N+1!
- **\`JOIN FETCH\`**: Joins the table **AND** populates the child entities into memory in that **same single SQL query**.`,
    codeSnippet: `// STILL causes N+1! (filters only, does NOT load items into Java)
SELECT o FROM Order o JOIN o.items i WHERE i.price > 100

// Fixes N+1! (loads items in the SAME query)
SELECT DISTINCT o FROM Order o JOIN FETCH o.items i WHERE i.price > 100`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `LEFT JOIN FETCH` differ from `INNER JOIN FETCH`?',
    answerMarkdown: `### Keeping Parents With Zero Children

- **\`JOIN FETCH\`** (\`INNER\`): Drops any parent that has **0 children** (e.g., an Order with no items disappears!).
- **\`LEFT JOIN FETCH\`**: Returns **all** parents, even those with empty child lists.`,
    codeSnippet: `// Keeps orders even if they have 0 items:
@Query("SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items")
List<Order> findAllWithItems();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why did Hibernate 6 stop returning duplicate parent entities for `JOIN FETCH` even without writing `DISTINCT`?',
    answerMarkdown: `### Hibernate 6 Deduplicates Automatically

In Hibernate 5, \`JOIN FETCH\` on a \`@OneToMany\` returned the same \`Order\` reference repeated once per item unless you added \`DISTINCT\`.

In **Hibernate 6 (Spring Boot 3+)**, entity deduplication is applied **automatically** in memory (without adding unnecessary SQL \`DISTINCT\` sorting overhead!).`,
    codeSnippet: `// In Spring Boot 3 / Hibernate 6, both return unique Order instances:
@Query("SELECT o FROM Order o LEFT JOIN FETCH o.items")
List<Order> findAllWithItems();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you get the N+1 problem even on a `@OneToOne` or `@ManyToOne` relationship?',
    answerMarkdown: `### YES! Especially With \`EAGER\`!

If you have 100 \`Employee\` rows and each has a \`@ManyToOne Department\` (or \`@OneToOne Laptop\`), \`employeeRepo.findAll()\` runs **1 query for employees + up to 100 queries** for departments/laptops — unless you use \`JOIN FETCH\`, \`@EntityGraph\`, or DTO projection!`,
    codeSnippet: `@EntityGraph(attributePaths = {"department", "laptop"})
List<Employee> findAll(); // 1 SQL query with JOINs!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem'],
  }),
  q({
    questionId: 'JPA-N1-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your `GET /api/orders` endpoint runs fine locally (5 orders, 40ms), but in production (2,000 orders) it takes 12 seconds and logs show 2,001 SELECT queries. How do you diagnose and fix it?',
    answerMarkdown: `### Classic Hidden N+1

1. **Diagnose**: Turn on \`org.hibernate.SQL: DEBUG\` (or check APM traces / \`datasource-proxy\` query count) — you'll see 1 query on \`orders\` followed by 2,000 \`SELECT ... WHERE order_id = ?\`.
2. **Fix**: Add pagination + **two-query ID pattern** (or a flat **DTO projection**), and add a CI test asserting total SQL count <= 2!`,
    codeSnippet: `// Step 1: Paginate properly (never return 2,000 rows unbounded!)
// Step 2: DTO projection -> 1 single SQL query!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
  q({
    questionId: 'JPA-N1-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Someone fixed N+1 on `Order` by adding `JOIN FETCH o.items`, and now Spring throws `MultipleBagFetchException` after adding `JOIN FETCH o.discounts`. What is the cleanest fix?',
    answerMarkdown: `### Split Into Two Queries Inside One Transaction

Because \`Persistence Context\` tracks loaded \`Order\`s by ID, running a second query for \`discounts\` automatically populates the \`discounts\` collection on the **exact same** \`Order\` objects already in memory — zero Cartesian product, zero exception!`,
    codeSnippet: `@Transactional(readOnly = true)
public List<Order> loadOrders(List<Long> ids) {
    List<Order> orders = orderRepo.findWithItemsByIdIn(ids);
    orderRepo.findWithDiscountsByIdIn(ids); // attaches discounts to same Order objects!
    return orders;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
  q({
    questionId: 'JPA-N1-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your paginated `Page<Order> findAllWithItems(Pageable)` works without throwing exceptions, yet production RAM spikes by 2 GB and logs show `HHH90003004`. Why?',
    answerMarkdown: `### In-Memory Pagination

\`JOIN FETCH\` on a collection + \`Pageable\` forces Hibernate to remove \`LIMIT/OFFSET\` from SQL, fetch **every row in the database** into Java heap, and paginate in memory!

Switch to the **two-query ID pattern**: paginate \`SELECT o.id\` first, then \`JOIN FETCH ... WHERE o.id IN :ids\`.`,
    codeSnippet: `Page<Long> idPage = orderRepo.findIds(pageable);
List<Order> orders = orderRepo.findWithItemsByIdIn(idPage.getContent());
return new PageImpl<>(orders, pageable, idPage.getTotalElements());`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
  q({
    questionId: 'JPA-N1-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You replaced `findAll()` with `@Query("SELECT o FROM Order o JOIN o.customer c")`, yet accessing `o.getCustomer().getName()` still causes N+1! Why?',
    answerMarkdown: `### Forgot the \`FETCH\` Keyword

\`JOIN\` only joins in SQL for filtering/sorting — it does **not** load \`customer\` into the Java entity! Change \`JOIN\` to **\`JOIN FETCH\`**.`,
    codeSnippet: `// Add FETCH!
@Query("SELECT o FROM Order o JOIN FETCH o.customer c")
List<Order> findAllWithCustomer();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
  q({
    questionId: 'JPA-N1-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added `default_batch_fetch_size: 50` and your 500-order endpoint dropped from 501 queries to 11 queries. Can you do even better?',
    answerMarkdown: `### Yes — 1 or 2 Queries

- \`default_batch_fetch_size: 50\` is a great global safety net (501 -> 11 queries).
- For hot API endpoints, replace with **\`JOIN FETCH\`** (2 queries with pagination) or a **DTO projection** (1 query).`,
    codeSnippet: `// 501 queries (N+1) -> 11 queries (batch_size=50) -> 1 query (DTO projection)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
  q({
    questionId: 'JPA-N1-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you prevent N+1 regressions from EVER reaching production in a large team?',
    answerMarkdown: `### Automated SQL Query-Count Guardrails

1. Set \`spring.jpa.open-in-view=false\` so lazy access outside services fails fast.
2. Default **every** relationship to \`FetchType.LAZY\`.
3. Add a lightweight integration test assertion using **\`datasource-proxy\`** (\`QueryCountHolder.getGrandTotal().getSelect()\`) on key list endpoints to fail the PR if query count jumps above expected (e.g. \`<= 2\`)!`,
    codeSnippet: `// Inside integration test after calling GET /api/orders
long selects = QueryCountHolder.getGrandTotal().getSelect();
assertThat(selects).isLessThanOrEqualTo(2); // fails PR if N+1 sneaks back in!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'N+1 Problem', 'Scenario'],
  }),
];
