import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-CAS-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.cascade-types';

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
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CASCADE_TYPES_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-CAS-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Cascading** in JPA/Hibernate?',
    answerMarkdown: `### Domino Effect for EntityManager Operations

Cascading tells Hibernate: *"When I perform an operation (\`persist\`, \`merge\`, \`remove\`, ...) on the **parent** entity, automatically perform that **same operation** on its related **child** entities too!"*

Without cascading, saving an \`Order\` with 3 new \`OrderItem\`s would require calling \`itemRepo.save()\` for every item manually.`,
    codeSnippet: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
private List<OrderItem> items = new ArrayList<>();

// Now saving the Order automatically inserts all OrderItems!
orderRepo.save(order);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CAS-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are all six `CascadeType` values in JPA?',
    answerMarkdown: `### The 6 JPA Cascade Types

1. **\`PERSIST\`**: Saving a new parent also saves new children.
2. **\`MERGE\`**: Merging a detached parent also merges children.
3. **\`REMOVE\`**: Deleting the parent also deletes its children.
4. **\`REFRESH\`**: Refreshing the parent from DB also refreshes children.
5. **\`DETACH\`**: Detaching the parent also detaches children.
6. **\`ALL\`**: Shorthand for **all five** above.`,
    codeSnippet: `// Explicit & safer than ALL when you don't want REMOVE:
@ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE})
private Set<Tag> tags = new HashSet<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CAS-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **default** `cascade` setting in JPA if you don\'t specify one?',
    answerMarkdown: `### No Cascading by Default

By default, \`cascade = {}\` (**empty array**). Nothing cascades automatically — you must explicitly opt in for every relationship where cascading makes business sense.`,
    codeSnippet: `// Default behavior: ZERO cascading
@OneToMany(mappedBy = "order")
private List<OrderItem> items;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CAS-004',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which `CascadeType` should you **NEVER** blindly put on a `@ManyToMany` relationship (like `Post <-> Tag`)?',
    options: [
      { id: 'A', text: 'CascadeType.PERSIST' },
      { id: 'B', text: 'CascadeType.MERGE' },
      { id: 'C', text: 'CascadeType.REMOVE (or CascadeType.ALL)' },
      { id: 'D', text: 'CascadeType.REFRESH' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Deleting One Post Could Wipe Out Shared Tags!

With \`CascadeType.REMOVE\` (or \`ALL\`) on \`@ManyToMany\`, deleting **one** blog post tries to delete the **shared \`Tag\`** (like \`"Java"\`) used by 500 other posts — either causing data loss or a FK constraint crash!`,
    codeSnippet: `// GOOD: never include REMOVE or ALL on @ManyToMany
@ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE})
private Set<Tag> tags = new HashSet<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'MCQ'],
  }),
  q({
    questionId: 'JPA-CAS-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why should you generally avoid `CascadeType.REMOVE` (and `ALL`) on a `@ManyToOne` side?',
    answerMarkdown: `### Child Should Never Delete Its Parent!

If \`OrderItem\` had \`@ManyToOne(cascade = CascadeType.ALL) private Order order;\`, deleting **one item** would cascade upward and **delete the entire \`Order\` and every other item**!

Cascading belongs strictly on the **owning parent -> dependent child** direction (like \`Order -> OrderItem\`).`,
    codeSnippet: `// BAD: deleting one OrderItem deletes the entire Order!
@ManyToOne(cascade = CascadeType.ALL)
private Order order;

// GOOD: no cascade on @ManyToOne!
@ManyToOne(fetch = FetchType.LAZY)
private Order order;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CAS-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `CascadeType.REMOVE` and database-level `ON DELETE CASCADE`?',
    answerMarkdown: `### Application Layer vs Database Layer

- **\`CascadeType.REMOVE\` (JPA)**: Hibernate loads child entities into memory, fires lifecycle callbacks (\`@PreRemove\`), clears caches, and runs **individual \`DELETE\` statements** for each child.
- **\`ON DELETE CASCADE\` (DB)**: The database deletes all child rows in **one instant** at the DB engine level — **much faster** for large child sets, **but** bypasses Hibernate callbacks & L2 cache!`,
    codeSnippet: `-- DB-level cascade (fast for bulk parent deletes)
ALTER TABLE order_items
  ADD CONSTRAINT fk_order FOREIGN KEY (order_id)
  REFERENCES orders(id) ON DELETE CASCADE;`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `CascadeType.REMOVE` and `orphanRemoval = true`?',
    answerMarkdown: `### Deleting the Parent vs Removing From the Parent's List

- **\`CascadeType.REMOVE\`**: Deletes children **only when the parent itself is deleted** (\`orderRepo.delete(order)\`).
- **\`orphanRemoval = true\`**: **Also** deletes a child when you **remove it from the parent's collection** (\`order.getItems().remove(item)\`) — even though the parent still exists!`,
    codeSnippet: `order.getItems().remove(item);
// With ONLY CascadeType.REMOVE -> item row STAYS in DB (with old FK)!
// With orphanRemoval = true     -> DELETE FROM order_items WHERE id = ?`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `CascadeType.PERSIST` fail if you forget to set the **back-reference** (`item.setOrder(this)`) on a bidirectional `@OneToMany`?',
    answerMarkdown: `### The Owning Side Holds the Foreign Key!

In a bidirectional \`Order <-> OrderItem\`, **\`OrderItem.order\`** is the owning side (the table with \`order_id\`). If you only do \`order.getItems().add(item)\` without \`item.setOrder(order)\`, Hibernate inserts the \`OrderItem\` with **\`order_id = NULL\`** (or throws NOT NULL constraint violation)!

**Fix:** Always write a helper method \`addItem(OrderItem item)\` on the parent entity!`,
    codeSnippet: `public void addItem(OrderItem item) {
    this.items.add(item);
    item.setOrder(this); // sets the owning FK side!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you call `repo.save(parent)` with `CascadeType.PERSIST` and a child is **already detached** (has a non-null ID)?',
    answerMarkdown: `### \`PersistentObjectException: detached entity passed to persist\`!

\`CascadeType.PERSIST\` tells Hibernate to call \`em.persist()\` on every child. If a child already exists in the DB (detached), Hibernate throws **\`PersistentObjectException\`**!

Either add \`CascadeType.MERGE\` (and call \`merge\`), or attach a **managed reference** using \`getReferenceById(childId)\`.`,
    codeSnippet: `// Safe way to link an existing child without triggering detached persist error:
Tag existingTag = tagRepo.getReferenceById(tagId);
post.getTags().add(existingTag);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does a bulk JPQL `DELETE FROM Order o WHERE o.status = \'OLD\'` trigger `CascadeType.REMOVE`?',
    answerMarkdown: `### NO! Bulk JPQL Bypasses All JPA Cascades!

\`DELETE FROM Order\` executes **straight SQL** without loading any \`Order\` entities into memory — so Hibernate **never** cascades \`CascadeType.REMOVE\` or \`orphanRemoval\`! You'll hit a foreign-key constraint error unless you delete children first or have DB-level \`ON DELETE CASCADE\`.`,
    codeSnippet: `// Bulk JPQL DELETE skips CascadeType.REMOVE!
// Either delete children first:
//   DELETE FROM OrderItem i WHERE i.order.status = 'OLD'
//   DELETE FROM Order o WHERE o.status = 'OLD'`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the performance danger of `CascadeType.REMOVE` on a `@OneToMany` with 10,000 child rows?',
    answerMarkdown: `### 10,001 Statements!

Hibernate must **load all 10,000 children** into RAM and issue **10,000 individual \`DELETE\` statements** (unless batching is tuned), which is painfully slow!

For large parent-child deletes, prefer a **bulk JPQL delete** on children first (1 SQL) followed by deleting the parent (1 SQL) — or DB \`ON DELETE CASCADE\`.`,
    codeSnippet: `// Fast delete of 10,000 items + parent (2 SQL statements total!)
itemRepo.deleteAllByOrderId(orderId);
orderRepo.deleteById(orderId);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When IS `CascadeType.ALL` completely appropriate?',
    answerMarkdown: `### Strict Parent-Child Composition (Aggregate Root)

Use \`CascadeType.ALL\` (often paired with \`orphanRemoval = true\`) **only** when the child **cannot exist without its parent** and is **never shared** with any other entity:
- \`Order -> OrderItem\`
- \`Invoice -> InvoiceLine\`
- \`User -> UserProfile\` (\`@OneToOne\`)`,
    codeSnippet: `// Classic DDD Aggregate Root: Order owns OrderItem completely
@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrderItem> items = new ArrayList<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `CascadeType.DETACH` do, and when do you need it?',
    answerMarkdown: `### Detaching the Whole Graph Together

When you call \`em.detach(order)\`, \`CascadeType.DETACH\` also detaches all loaded \`OrderItem\`s from the Persistence Context — so accidental edits to children won't be flushed either.`,
    codeSnippet: `em.detach(order); // also detaches every loaded child item`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you use cascading on `@ElementCollection`?',
    answerMarkdown: `### Automatic — No \`CascadeType\` Needed!

\`@ElementCollection\` holds **value types** (like \`List<String> tags\` or \`@Embeddable Address\`), not entities. Their lifecycle is **always** strictly tied to the parent entity automatically — inserts/updates/deletes cascade with zero extra configuration!`,
    codeSnippet: `@ElementCollection
@CollectionTable(name = "user_phones", joinColumns = @JoinColumn(name = "user_id"))
private List<String> phones = new ArrayList<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types'],
  }),
  q({
    questionId: 'JPA-CAS-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You deleted ONE `BlogPost` that had the tag `"Spring"`, and suddenly **50 other posts lost the `"Spring"` tag** (or the delete crashed with a FK error)! Why?',
    answerMarkdown: `### \`CascadeType.ALL\` / \`REMOVE\` on \`@ManyToMany\`

Because \`tags\` was a shared \`@ManyToMany\` entity with \`CascadeType.ALL\`, deleting the post cascaded \`DELETE\` straight into the \`tags\` table!

### Fix
Remove \`REMOVE\` / \`ALL\` — use **\`cascade = {CascadeType.PERSIST, CascadeType.MERGE}\`** only.`,
    codeSnippet: `@ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE})
@JoinTable(name = "post_tags")
private Set<Tag> tags = new HashSet<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CAS-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Calling `orderRepo.save(order)` throws `TransientObjectException: object references an unsaved transient instance`. What does it mean?',
    answerMarkdown: `### Missing \`CascadeType.PERSIST\` (or Unsaved Relation)

\`order\` points to a brand-new \`OrderItem\` (or \`Customer\`) that has **not been saved yet**, and there is no \`CascadeType.PERSIST\` on that field!

### Fix
- If \`order\` owns the child (\`Order -> OrderItem\`): add \`cascade = CascadeType.ALL\`.
- If the relation is independent (\`Order -> Customer\`): save/load \`Customer\` **first**!`,
    codeSnippet: `// For independent entity: load/save Customer first!
Customer customer = customerRepo.findById(req.customerId()).orElseThrow();
order.setCustomer(customer);
orderRepo.save(order);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CAS-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You call `orderRepo.save(order)` with `CascadeType.ALL`, and Hibernate saves the `Order` and all `OrderItem`s — **but every `order_items.order_id` column is `NULL`!** Why?',
    answerMarkdown: `### Forgot to Set the Back-Reference

Hibernate only reads the **owning side** (\`OrderItem.order\`) to populate the foreign key column. Adding to \`order.getItems()\` alone does not set \`item.setOrder(order)\`!`,
    codeSnippet: `// Helper method guarantees both sides stay in sync:
public void addItem(OrderItem item) {
    items.add(item);
    item.setOrder(this);
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CAS-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Deleting a single `Comment` unexpectedly deleted the entire `Article` and ALL other comments! What annotation bug did someone write?',
    answerMarkdown: `### Cascade Placed on \`@ManyToOne\`

Someone put \`cascade = CascadeType.ALL\` (or \`REMOVE\`) on \`Comment.article\` (\`@ManyToOne\`)! Remove cascade from \`@ManyToOne\` immediately.`,
    codeSnippet: `// Remove cascade from @ManyToOne!
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "article_id")
private Article article;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CAS-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Calling `orderRepo.deleteById(id)` on an order with 50,000 items takes 45 seconds and causes an HTTP timeout. How do you optimize it?',
    answerMarkdown: `### Replace Row-By-Row JPA Cascade With Bulk SQL Delete

\`CascadeType.REMOVE\` loads all 50,000 rows into Java and issues 50,000 \`DELETE\` statements. Replace with a single bulk \`DELETE FROM OrderItem\` (or DB-level \`ON DELETE CASCADE\`) + parent delete — runs in **milliseconds**!`,
    codeSnippet: `@Modifying
@Query("DELETE FROM OrderItem i WHERE i.order.id = :orderId")
void deleteItemsByOrderId(@Param("orderId") Long orderId);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CAS-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `CascadeType.MERGE` parent update overwrites a child\'s status that another thread just modified. How do you prevent unwanted cascade merges?',
    answerMarkdown: `### Narrow Your Cascade Scope + \`@Version\`

Only cascade \`MERGE\` when the child truly belongs to the parent's aggregate editing lifecycle — and add \`@Version\` optimistic locking on both entities to detect concurrent overwrites!`,
    codeSnippet: `// Don't blindly use CascadeType.ALL everywhere — pick the exact minimal types needed.`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Cascade Types', 'Scenario'],
  }),
];
