import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-REL-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.entity-relationships';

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
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ENTITY_RELATIONSHIPS_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-REL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the four JPA entity relationship types?',
    answerMarkdown: `### Cardinality Mapping

1. **\`@OneToOne\`**: One User <-> One Profile.
2. **\`@OneToMany\`**: One Order -> Many OrderItems.
3. **\`@ManyToOne\`**: Many OrderItems -> One Order.
4. **\`@ManyToMany\`**: Many Students <-> Many Courses (via a join table).`,
    codeSnippet: `@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "order_id", nullable = false)
private Order order;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Foundation'],
  }),
  q({
    questionId: 'JPA-REL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **owning side** vs **inverse (`mappedBy`) side** in a bidirectional JPA relationship?',
    answerMarkdown: `### The Owning Side Controls the Foreign Key!

- **Owning side**: The entity whose database table contains the **foreign key column** (\`@JoinColumn\`) or defines \`@JoinTable\`. **Only changes on the owning side are saved to the DB!**
- **Inverse side**: Uses **\`mappedBy = "fieldName"\`**. It is **read-only** from Hibernate's perspective (just a Java mirror for navigation).`,
    codeSnippet: `// OWNING side (has order_id FK column in order_items table)
@Entity
class OrderItem {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;
}

// INVERSE side (read-only mirror)
@Entity
class Order {
    @OneToMany(mappedBy = "order")
    private List<OrderItem> items = new ArrayList<>();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Foundation'],
  }),
  q({
    questionId: 'JPA-REL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you forget `mappedBy` on a bidirectional `@OneToMany`?',
    answerMarkdown: `### Accidental Extra Join Table!

Without \`mappedBy\`, Hibernate thinks the two sides are **two separate unidirectional relationships** — and silently creates an **extra unwanted join table** (\`orders_items\`) in addition to the \`order_id\` FK column!`,
    codeSnippet: `// BAD: creates redundant orders_items join table!
@OneToMany
private List<OrderItem> items;

// GOOD: points to owning field OrderItem.order
@OneToMany(mappedBy = "order")
private List<OrderItem> items;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Foundation'],
  }),
  q({
    questionId: 'JPA-REL-004',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In a bidirectional `@OneToMany` / `@ManyToOne` relationship between `Order` and `OrderItem`, which side is the **owning side**?',
    options: [
      { id: 'A', text: 'The @OneToMany side (Order)' },
      { id: 'B', text: 'The @ManyToOne side (OrderItem) — it holds the foreign key column' },
      { id: 'C', text: 'Whichever class is saved first' },
      { id: 'D', text: 'Both sides own the foreign key equally' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Always the \`@ManyToOne\` Side

In relational databases, the "many" table (\`order_items\`) always holds the foreign key (\`order_id\`). Therefore, \`@ManyToOne\` is always the owning side!`,
    codeSnippet: `// Owning side: OrderItem.order (@ManyToOne)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'MCQ'],
  }),
  q({
    questionId: 'JPA-REL-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why is **unidirectional `@OneToMany`** (without `@ManyToOne` on the child) usually discouraged?',
    answerMarkdown: `### Extra Join Table or Extra \`UPDATE\`s

- Without \`@JoinColumn\`: Hibernate creates an **extra join table** (\`order_items_map\`).
- With \`@JoinColumn\`: Hibernate first \`INSERT\`s the child with \`order_id = NULL\`, then runs a **second \`UPDATE\`** query per child to set \`order_id\`!

Prefer a **bidirectional** \`@OneToMany\`/\`@ManyToOne\` (or just a **unidirectional \`@ManyToOne\`** on the child + repository query!).`,
    codeSnippet: `// Often cleanest: unidirectional @ManyToOne ONLY on child!
@Entity
class OrderItem {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
}
// Query children cleanly via: itemRepo.findByOrderId(orderId);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Foundation'],
  }),
  q({
    questionId: 'JPA-REL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why should you use `Set` instead of `List` for **`@ManyToMany`** relationships?',
    answerMarkdown: `### Massive Delete Performance Difference!

With a **\`List\`** (\`Bag\`) in \`@ManyToMany\`, removing **1** tag from a post with 5 tags causes Hibernate to:
1. **\`DELETE\` ALL 5 rows** from \`post_tags\`!
2. **Re-\`INSERT\` the remaining 4 rows**!

With a **\`Set\`**, Hibernate runs just **1 single \`DELETE\`** for the removed row!`,
    codeSnippet: `// BAD: List deletes ALL join rows and re-inserts!
@ManyToMany
private List<Tag> tags = new ArrayList<>();

// GOOD: Set executes 1 single DELETE for the removed tag!
@ManyToMany
private Set<Tag> tags = new HashSet<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you replace `@ManyToMany` with an explicit **join entity** (`@OneToMany` + `@ManyToOne`)?',
    answerMarkdown: `### As Soon as the Link Has Extra Data

The moment your join table needs **any extra column** (e.g., \`enrolledAt\`, \`grade\`, \`role\`, \`quantity\`), replace \`@ManyToMany\` with an explicit entity like \`Enrollment\`! It's also far easier to query, paginate, and index.`,
    codeSnippet: `@Entity
class Enrollment {
    @Id @GeneratedValue
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY) private Student student;
    @ManyToOne(fetch = FetchType.LAZY) private Course course;
    private Instant enrolledAt;
    private String grade;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `@MapsId` in a `@OneToOne` relationship, and why is it a best practice?',
    answerMarkdown: `### Shared Primary Key (Smaller, Faster, Truly Lazy)

With \`@MapsId\`, the child table's **primary key IS the foreign key** (\`user_profile.user_id\` = PK & FK to \`users.id\`).

- Eliminates an extra redundant \`id\` column and index.
- Lookup by user ID is a direct primary key lookup!`,
    codeSnippet: `@Entity
class UserProfile {
    @Id
    private Long id; // SAME value as user.id!

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you safely implement `equals()` and `hashCode()` on JPA `@Entity` classes?',
    answerMarkdown: `### Never Use \`@GeneratedValue\` ID Inside \`hashCode()\` Directly (Without Care)!

If \`hashCode()\` uses \`id\`, and \`id\` changes from \`null\` -> \`42\` after \`persist()\`, an entity placed inside a **\`HashSet\`** becomes **lost inside the set**!

**Standard Hibernate-safe pattern:**
- Use a **constant** \`getClass().hashCode()\` for \`hashCode()\` (or a natural **business key** like \`isbn\` / \`email\`!).
- In \`equals()\`, check \`id != null && Objects.equals(id, other.id)\` (with proxy-safe \`Hibernate.getClass\` check).`,
    codeSnippet: `@Override
public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Order other)) return false;
    return id != null && id.equals(other.getId());
}

@Override
public int hashCode() {
    return getClass().hashCode(); // stays constant before & after persist!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What causes infinite JSON recursion (`StackOverflowError`) in bidirectional relationships, and how do you fix it?',
    answerMarkdown: `### \`Order -> items -> order -> items -> ...\`

When Jackson serializes a bidirectional entity directly, it loops forever between parent and child until the stack overflows!

### Fixes
1. **BEST:** Return **DTO records** (never return entities from controllers!).
2. Quick annotation fix: \`@JsonManagedReference\` / \`@JsonBackReference\` or \`@JsonIgnore\`.`,
    codeSnippet: `// BEST FIX: flat DTOs break cycles completely!
public record OrderDto(Long id, List<OrderItemDto> items) {}
public record OrderItemDto(Long id, String sku, int qty) {}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you write **bidirectional sync helper methods** (`add`/`remove`)?',
    answerMarkdown: `### Keep Both Sides Consistent in Memory

In Java, Hibernate doesn't automatically update the other side of a bidirectional link in memory! Always provide \`addChild()\` and \`removeChild()\` methods on the parent.`,
    codeSnippet: `public void addItem(OrderItem item) {
    items.add(item);
    item.setOrder(this);
}

public void removeItem(OrderItem item) {
    items.remove(item);
    item.setOrder(null);
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `@Embeddable` / `@Embedded` vs `@OneToOne`?',
    answerMarkdown: `### Same Table vs Separate Table

- **\`@Embeddable\` / \`@Embedded\`** (e.g., \`Address\` inside \`User\`): Columns live right inside the **\`users\` table** — **zero JOINs**!
- **\`@OneToOne\`**: Separate table with a foreign key — useful only when the secondary data is large/optional or independently queried.`,
    codeSnippet: `@Embeddable
class Address {
    private String street;
    private String city;
    private String zip;
}

@Entity
class User {
    @Embedded
    private Address address; // stored as columns in users table!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `@ElementCollection` vs `@OneToMany`?',
    answerMarkdown: `### Value Types vs Full Entities

- **\`@ElementCollection\`**: Stores simple values (\`List<String>\`, \`Set<Role>\`) or \`@Embeddable\` objects in a child table. No independent entity ID or repository.
- **\`@OneToMany\`**: Stores full **\`@Entity\`** objects with their own primary key, lifecycle, and repository.`,
    codeSnippet: `@ElementCollection
@Enumerated(EnumType.STRING)
private Set<Role> roles = new HashSet<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `@JoinColumn(nullable = false)` and `optional = false` on `@ManyToOne`?',
    answerMarkdown: `### DB Schema vs SQL Join Optimization

- **\`@JoinColumn(nullable = false)\`**: Generates a **\`NOT NULL\`** constraint on the foreign key column in the DB schema.
- **\`@ManyToOne(optional = false)\`**: Tells Hibernate the parent is guaranteed to exist — allowing Hibernate to generate faster **\`INNER JOIN\`** instead of \`LEFT OUTER JOIN\`! Always set both when a parent is mandatory!`,
    codeSnippet: `@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "order_id", nullable = false)
private Order order;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships'],
  }),
  q({
    questionId: 'JPA-REL-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You added a new `OrderItem` to `order.getItems()` and saved `order`, but the DB still has `order_id = NULL` (or no link). Why?',
    answerMarkdown: `### Only Updated the Inverse (\`mappedBy\`) Side

\`Order.items\` is the \`mappedBy\` (read-only) side — Hibernate only checks \`OrderItem.order\` (the owning side) when writing the foreign key! Call \`item.setOrder(order)\` via a helper \`order.addItem(item)\`.`,
    codeSnippet: `order.addItem(item); // sets BOTH items.add(item) AND item.setOrder(order)!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
  q({
    questionId: 'JPA-REL-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Removing 1 `Tag` from a `Post` with 10 tags executes **1 DELETE (deleting all 10!) followed by 9 INSERTs**! Why?',
    answerMarkdown: `### Using \`List\` Instead of \`Set\` on \`@ManyToMany\`

A \`List\` without \`@OrderColumn\` is a Hibernate **Bag** — Hibernate can't delete a single row reliably, so it wipes the whole post's rows and re-inserts the remaining 9! Switch \`List<Tag>\` to **\`Set<Tag>\`**.`,
    codeSnippet: `@ManyToMany
private Set<Tag> tags = new HashSet<>(); // now runs just 1 DELETE!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
  q({
    questionId: 'JPA-REL-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer puts an unsaved `User` into a `HashSet`, calls `userRepo.save(user)`, and then `set.contains(user)` returns **`false`**! Why?',
    answerMarkdown: `### Mutating \`hashCode()\` After Persist

\`hashCode()\` used the \`@GeneratedValue id\`, which changed from \`null\` to \`1\` after \`save()\`, placing the object in the wrong hash bucket! Return a constant \`getClass().hashCode()\` (or an immutable business key).`,
    codeSnippet: `@Override
public int hashCode() {
    return getClass().hashCode();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
  q({
    questionId: 'JPA-REL-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Returning `Order` directly from a `@RestController` crashes with `HttpMessageNotWritableException: StackOverflowError`. How do you fix it cleanly?',
    answerMarkdown: `### Infinite Bidirectional Cycle in Jackson

\`Order -> items -> order -> items...\` overflows the call stack! Always map entities to **DTO records** inside the service layer and return DTOs from controllers.`,
    codeSnippet: `return OrderDto.from(order); // no cycle, no lazy proxy leak!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
  q({
    questionId: 'JPA-REL-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your DBA notices an unexpected table called `orders_items` even though `order_items` already has an `order_id` column! What caused it?',
    answerMarkdown: `### Missing \`mappedBy\` on \`@OneToMany\`

Without \`mappedBy = "order"\`, Hibernate created a redundant join table for the \`@OneToMany\` side! Add \`mappedBy = "order"\` and drop the extra table.`,
    codeSnippet: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
private List<OrderItem> items = new ArrayList<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
  q({
    questionId: 'JPA-REL-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `Student <-> Course` `@ManyToMany` now needs to track `enrolledAt` date and `finalGrade`. How do you refactor the model?',
    answerMarkdown: `### Promote the Join Table to an Entity

Replace \`@ManyToMany\` with an **\`Enrollment\`** entity holding \`@ManyToOne Student\`, \`@ManyToOne Course\`, \`enrolledAt\`, and \`finalGrade\`, plus a unique constraint on \`(student_id, course_id)\`!`,
    codeSnippet: `@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "course_id"}))
class Enrollment {
    @Id @GeneratedValue private Long id;
    @ManyToOne(fetch = FetchType.LAZY) private Student student;
    @ManyToOne(fetch = FetchType.LAZY) private Course course;
    private Instant enrolledAt;
    private String finalGrade;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Relationships', 'Scenario'],
  }),
];
