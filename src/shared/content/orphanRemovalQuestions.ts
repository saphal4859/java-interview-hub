import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-OR-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.orphan-removal';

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
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ORPHAN_REMOVAL_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-OR-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `orphanRemoval = true` in JPA/Hibernate?',
    answerMarkdown: `### Automatic Cleanup of Unlinked Children

A child becomes an **orphan** when it is **disconnected** from its parent:
- In \`@OneToMany\`: removed from the parent's list (\`order.getItems().remove(item)\` or \`clear()\`).
- In \`@OneToOne\`: parent's reference set to \`null\` (\`user.setProfile(null)\`) or replaced with a new object.

With **\`orphanRemoval = true\`**, Hibernate automatically executes a **\`DELETE\`** SQL for that orphan on flush/commit!`,
    codeSnippet: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrderItem> items = new ArrayList<>();

// Removes item from list -> Hibernate executes DELETE FROM order_items WHERE id = ?
order.getItems().remove(item);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Foundation'],
  }),
  q({
    questionId: 'JPA-OR-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the **exact difference** between `orphanRemoval = true` and `CascadeType.REMOVE`?',
    answerMarkdown: `### One of the Most Asked JPA Interview Questions!

| Action | \`CascadeType.REMOVE\` | \`orphanRemoval = true\` |
|---|---|---|
| **Parent deleted** (\`orderRepo.delete(order)\`) | Deletes children | **Deletes children** |
| **Child removed from parent's list** (\`order.getItems().remove(item)\`) | Child **STAYS in DB!** | **Deletes child from DB!** |
| **Parent's \`@OneToOne\` field set to \`null\`** | Child **STAYS in DB!** | **Deletes child from DB!** |
| **Available on \`@ManyToMany\`?** | Yes (dangerous!) | **No** (not supported) |`,
    codeSnippet: `// Removing one item while keeping the Order alive:
order.getItems().remove(0);
// CascadeType.REMOVE only  -> 0 DELETEs (row stays orphaned in DB!)
// orphanRemoval = true     -> DELETE FROM order_items WHERE id = ?`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Foundation'],
  }),
  q({
    questionId: 'JPA-OR-003',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JPA relationship annotations support the `orphanRemoval` attribute?',
    options: [
      { id: 'A', text: 'Only @OneToMany' },
      { id: 'B', text: '@OneToMany and @OneToOne' },
      { id: 'C', text: '@ManyToOne and @ManyToMany' },
      { id: 'D', text: 'All four relationship annotations' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Only Exclusive Ownership Relationships

\`orphanRemoval\` exists **only** on \`@OneToMany\` and \`@OneToOne\` — because only in those relationships does a single parent exclusively own its child!`,
    codeSnippet: `// Supported: @OneToMany(orphanRemoval = true) and @OneToOne(orphanRemoval = true)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'MCQ'],
  }),
  q({
    questionId: 'JPA-OR-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Does `orphanRemoval = true` require `CascadeType.REMOVE` to also be set?',
    answerMarkdown: `### No — \`orphanRemoval\` Includes Parent-Delete Cleanup

Deleting the parent also orphans its children, so \`orphanRemoval = true\` alone already deletes children when the parent is deleted! However, in practice you almost always pair it with \`CascadeType.ALL\` (for \`PERSIST\` and \`MERGE\` too).`,
    codeSnippet: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrderItem> items = new ArrayList<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Foundation'],
  }),
  q({
    questionId: 'JPA-OR-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you replace the **collection reference itself** (`order.setItems(newList)`) on an `orphanRemoval = true` field?',
    answerMarkdown: `### Classic Hibernate Crash!

Hibernate throws:
> \`HibernateException: A collection with cascade="all-delete-orphan" was no longer referenced by the owning entity instance\`

Why? Because Hibernate tracks orphans using its **own wrapper collection** (\`PersistentBag\`). Replacing the list reference destroys Hibernate's tracker!

### Fix
Never call \`setItems(newList)\` — mutate the **existing** list via \`clear()\` + \`addAll()\`!`,
    codeSnippet: `// BAD: throws HibernateException!
order.setItems(newItems);

// GOOD: mutate the existing Hibernate-managed collection
order.getItems().clear();
newItems.forEach(order::addItem);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Foundation'],
  }),
  q({
    questionId: 'JPA-OR-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When does Hibernate execute the `DELETE` SQL for an orphan?',
    answerMarkdown: `### On Flush / Commit

Removing an item from \`order.getItems()\` does **not** run \`DELETE\` on that line — it schedules the removal inside the Persistence Context and fires \`DELETE\` when the transaction **flushes or commits**.`,
    codeSnippet: `order.getItems().remove(item); // no SQL yet
// SQL DELETE runs at em.flush() or @Transactional commit!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `orphanRemoval = true` still require calling `order.getItems().remove(item)` (or setting `item.setOrder(null)` properly)?',
    answerMarkdown: `### Sync Both Sides

For a bidirectional \`@OneToMany\`, Hibernate watches the **parent's collection** to detect orphans. Just calling \`item.setOrder(null)\` without removing \`item\` from \`order.getItems()\` will **NOT** trigger orphan removal! Use a \`removeItem()\` helper.`,
    codeSnippet: `public void removeItem(OrderItem item) {
    this.items.remove(item); // triggers orphanRemoval!
    item.setOrder(null);     // keeps Java object graph consistent
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you accidentally "move" an orphan child from `orderA.getItems()` to `orderB.getItems()` with `orphanRemoval = true`?',
    answerMarkdown: `### Danger: The Child May Be Deleted Instead of Moved!

If you remove \`item\` from \`orderA.getItems()\` and add it to \`orderB.getItems()\`, Hibernate can still treat it as an orphan of \`orderA\` and **delete it** (or fail with \`ObjectDeletedException\`)!

Avoid \`orphanRemoval = true\` if children can legitimately be **re-parented / transferred** between parents.`,
    codeSnippet: `// If items can move between parents, DO NOT use orphanRemoval = true!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `orphanRemoval = true` behave on a `@OneToOne` relationship?',
    answerMarkdown: `### Nulling or Replacing Deletes the Old Child

When \`user.setProfile(null)\` (or \`user.setProfile(newProfile)\`) runs inside a transaction, Hibernate automatically deletes the **old \`UserProfile\`** row from the DB!`,
    codeSnippet: `@OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
private UserProfile profile;

// Deletes old profile row automatically on commit:
user.setProfile(null);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `orphanRemoval = true` require `equals()` / `hashCode()` to be implemented properly on child entities?',
    answerMarkdown: `### \`list.remove(child)\` Relies on \`equals()\`

If you remove a child passed from outside (or a detached copy), \`List.remove(child)\` / \`Set.remove(child)\` calls \`equals()\`. With default \`Object.equals()\`, it checks reference identity (\`==\`) — so the child may not be found or removed!`,
    codeSnippet: `// Prefer removing by ID or via iterator/removeIf when matching DTOs:
order.getItems().removeIf(item -> item.getId().equals(itemIdToRemove));`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between calling `items.clear()` with `orphanRemoval = true` on a `List` vs replacing with a `DELETE` query?',
    answerMarkdown: `### N DELETEs vs 1 DELETE

- \`order.getItems().clear()\` loads the entire list and issues **one \`DELETE\` per item** (slow for hundreds/thousands of items).
- A bulk JPQL \`DELETE FROM OrderItem i WHERE i.order.id = :id\` executes **1 SQL query** instantly (just remember to clear the persistence context if you keep using \`order\`).`,
    codeSnippet: `// 500 items -> clear() fires 500 DELETE statements
// Bulk JPQL -> fires 1 DELETE statement!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does `orphanRemoval = true` work if the parent entity is **Detached** when you call `order.getItems().remove(item)`?',
    answerMarkdown: `### No — Must Be Managed

Calling \`remove()\` on a detached parent only modifies a plain Java list. The orphan \`DELETE\` only triggers if the parent is **Managed** (inside \`@Transactional\`) or later passed to \`merge()\`.`,
    codeSnippet: `// Only works inside @Transactional on a MANAGED entity!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does `@PreRemove` run on children deleted via `orphanRemoval = true`?',
    answerMarkdown: `### Yes!

Because Hibernate removes orphans through its own entity lifecycle engine (not a blind DB \`ON DELETE CASCADE\`), \`@PreRemove\` and \`@PostRemove\` callbacks **do** fire for each deleted orphan!`,
    codeSnippet: `// Hibernate loads & deletes each orphan -> @PreRemove callbacks execute!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you use `orphanRemoval = true` with **soft deletes** (`@SQLDelete` / `@SQLRestriction`)?',
    answerMarkdown: `### Yes — Hibernate Uses Your \`@SQLDelete\` Statement!

If your child entity uses Hibernate's \`@SQLDelete(sql = "UPDATE order_items SET deleted = true WHERE id = ?")\`, orphan removal triggers that soft-delete \`UPDATE\` instead of a physical \`DELETE\`!`,
    codeSnippet: `@Entity
@SQLDelete(sql = "UPDATE order_items SET deleted = true WHERE id = ?")
@SQLRestriction("deleted = false")
class OrderItem { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal'],
  }),
  q({
    questionId: 'JPA-OR-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Updating an `Order` calls `order.setItems(updatedItems)` and crashes with `A collection with cascade="all-delete-orphan" was no longer referenced`. How do you fix it?',
    answerMarkdown: `### Never Replace a Hibernate-Managed Collection Reference

Hibernate wraps \`items\` in a \`PersistentBag\` to track orphans. Overwriting the field with a new \`ArrayList\` breaks tracking!

### Fix
Call \`order.getItems().clear()\` and add items using \`order::addItem\`.`,
    codeSnippet: `// FIX: keep the same List reference!
order.getItems().clear();
for (OrderItem item : updatedItems) {
    order.addItem(item); // adds to list AND sets item.setOrder(order)
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
  q({
    questionId: 'JPA-OR-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: On an `Order` with `orphanRemoval = true`, you `clear()` the list and immediately add an item with the **same UNIQUE `(order_id, sku)`** column — Postgres throws a `UniqueConstraintViolation`! Why?',
    answerMarkdown: `### Flush Order: INSERT Runs Before DELETE!

Even though you called \`clear()\` before \`add()\`, Hibernate executes \`INSERT\`s **before** \`DELETE\`s during flush — colliding with the old row!

### Fix
Either **update the existing item in place** (preferred!) or call \`em.flush()\` between \`clear()\` and adding the new item.`,
    codeSnippet: `// BEST: diff & update existing items in place instead of clear()+addAll()!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
  q({
    questionId: 'JPA-OR-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer removes a child with `order.getItems().remove(item)` inside `@Transactional` and wonders why the row is **still in the DB** even though `CascadeType.REMOVE` is configured.',
    answerMarkdown: `### Missing \`orphanRemoval = true\`

\`CascadeType.REMOVE\` only deletes children when the **parent \`Order\`** is deleted. Removing from the collection requires **\`orphanRemoval = true\`**.`,
    codeSnippet: `@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrderItem> items = new ArrayList<>();`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
  q({
    questionId: 'JPA-OR-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You move a `Task` from `sprint1.getTasks()` to `sprint2.getTasks()`, and with `orphanRemoval = true` the `Task` vanishes from the database! Why?',
    answerMarkdown: `### Orphan Removal Forbids Re-Parenting

Because \`Task\` was removed from \`sprint1.getTasks()\`, Hibernate assumed it was an orphan and deleted it!

### Fix
Remove \`orphanRemoval = true\` for movable entities — just update \`task.setSprint(sprint2)\`.`,
    codeSnippet: `// For movable entities: NO orphanRemoval! Just reassign the owning FK:
task.setSprint(sprint2);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
  q({
    questionId: 'JPA-OR-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You run a bulk JPQL `UPDATE OrderItem i SET i.order = NULL WHERE i.id = 5` — does `orphanRemoval = true` delete that row?',
    answerMarkdown: `### No!

Bulk JPQL bypasses Hibernate's Persistence Context completely — \`orphanRemoval\` never fires! The row stays in the DB with \`order_id = NULL\`.`,
    codeSnippet: `// Bulk JPQL never triggers orphanRemoval — write an explicit DELETE instead!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
  q({
    questionId: 'JPA-OR-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user edits their `Order` in React by submitting a partial list of items (removing 2 old items, keeping 1, adding 1 new). How do you sync `order.getItems()` cleanly with `orphanRemoval = true`?',
    answerMarkdown: `### Reconcile (Diff) In Place

1. Remove items whose IDs are **not** in the request (\`removeIf(...)\` -> triggers orphan DELETEs only for the 2 removed items!).
2. Update the kept item **in place** (no unnecessary DELETE+INSERT, preserves its ID & timestamps!).
3. Add the 1 new item using \`order.addItem(newItem)\` (triggers 1 INSERT).`,
    codeSnippet: `Set<Long> incomingIds = req.items().stream()
    .map(ItemReq::id).filter(Objects::nonNull).collect(Collectors.toSet());

// 1. Delete only removed items (orphanRemoval fires!)
order.getItems().removeIf(i -> !incomingIds.contains(i.getId()));
// 2. Update kept items in place & 3. add new items via order.addItem(...)`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Orphan Removal', 'Scenario'],
  }),
];
