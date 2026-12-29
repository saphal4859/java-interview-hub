import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-DC-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.dirty-checking';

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
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const DIRTY_CHECKING_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-DC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is **Dirty Checking** in Hibernate?',
    answerMarkdown: `### Automatic \`UPDATE\` Without Calling \`save()\`!

When Hibernate loads a **Managed** entity inside \`@Transactional\`, it takes a **hidden snapshot** of its initial field values.

At flush/commit time, Hibernate compares every Managed entity's **current** values against its **original snapshot**. If even **one** field changed ("dirty"), Hibernate **automatically generates and runs an \`UPDATE\` SQL** — even if you never called \`repository.save(entity)\`!`,
    codeSnippet: `@Transactional
public void renameUser(Long id, String newName) {
    User user = userRepo.findById(id).orElseThrow();
    user.setName(newName);
    // NO userRepo.save(user) needed!
    // Hibernate compares snapshot vs current -> auto-runs UPDATE on commit!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-DC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Hibernate detect whether an entity is "dirty" internally?',
    answerMarkdown: `### Snapshot Diffing

1. **On load**: Hibernate copies each property's original value into an \`Object[] loadedState\` array inside the \`EntityEntry\` (in the Persistence Context).
2. **On flush**: Hibernate compares \`currentState[i]\` with \`loadedState[i]\` using type-specific equality (e.g., \`equals()\`).
3. If any slot differs -> entity is marked **dirty** -> \`UPDATE\` is added to the Action Queue!`,
    codeSnippet: `loadedState  = ["Alice", "ACTIVE", 25]
currentState = ["Bob",   "ACTIVE", 25]
                  ^ differs! -> UPDATE users SET name = 'Bob', ... WHERE id = ?`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-DC-003',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside a `@Transactional` method, you load a `User`, change `user.setEmail("new@x.com")`, and never call `userRepo.save(user)`. What happens on commit?',
    options: [
      { id: 'A', text: 'Nothing — save() is mandatory to update the database' },
      { id: 'B', text: 'Hibernate throws DirtyEntityException' },
      { id: 'C', text: 'Hibernate automatically executes an UPDATE SQL statement' },
      { id: 'D', text: 'Only the L1 cache updates, not the database' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Dirty Checking Handles It Automatically

Because \`user\` is in the **Managed** state inside an active write transaction, Hibernate detects the changed email at flush/commit and fires the \`UPDATE\`.`,
    codeSnippet: `@Transactional
void updateEmail(Long id, String email) {
    User u = userRepo.findById(id).orElseThrow();
    u.setEmail(email); // auto-UPDATE on commit!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'MCQ'],
  }),
  q({
    questionId: 'JPA-DC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When does Hibernate **skip** dirty checking?',
    answerMarkdown: `### Three Common Cases Where Dirty Checking Does NOT Run

1. **No \`@Transactional\`** (or transaction is \`readOnly = true\`).
2. Entity is **Detached** (or loaded as a read-only DTO projection).
3. Entity is annotated with **\`@Immutable\`** (Hibernate annotation — skips snapshot creation completely!).`,
    codeSnippet: `@Transactional(readOnly = true) // NO dirty checking snapshots!
public List<UserDto> listAll() { ... }

@Entity
@Immutable // Never updated -> zero snapshot memory!
class AuditEvent { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-DC-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'If you change ONLY **1** column out of 20 on an entity, how many columns does Hibernate put in the `UPDATE` SQL by default?',
    answerMarkdown: `### ALL 20 Columns by Default!

By default, Hibernate pre-builds **one static \`UPDATE\` statement per entity** updating **every** column — so it can reuse the same JDBC \`PreparedStatement\` cache plan!

Adding **\`@DynamicUpdate\`** makes Hibernate update **only the changed columns** (useful for very wide tables or avoiding overwriting concurrent edits on unrelated columns, though slightly less prepared-statement reuse).`,
    codeSnippet: `@Entity
@DynamicUpdate // UPDATE users SET email = ? WHERE id = ? (only changed columns!)
class User { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Foundation'],
  }),
  q({
    questionId: 'JPA-DC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you change a field to `"B"` and then change it **back** to its original value `"A"` before commit?',
    answerMarkdown: `### No \`UPDATE\` Executed!

At flush time, Hibernate compares current (\`"A"\`) with the original snapshot (\`"A"\`). They match! So Hibernate treats the entity as **clean** and executes **ZERO \`UPDATE\` SQL**!`,
    codeSnippet: `User u = userRepo.findById(1L).orElseThrow(); // original: "Alice"
u.setName("Temp");
u.setName("Alice"); // back to original!
// On commit -> 0 UPDATE SQL executed!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **memory & CPU cost** of dirty checking when loading 100,000 entities?',
    answerMarkdown: `### Double Memory!

For every single Managed entity, Hibernate keeps:
1. The **Java entity object** itself.
2. A **copy of all its fields** in \`loadedState[]\`.

Loading 100,000 entities in a read transaction wastes **huge RAM** and slows down flush checks! Always use **\`@Transactional(readOnly = true)\`**, **DTO projections**, or periodic **\`em.clear()\`**!`,
    codeSnippet: `// HUGE win for read endpoints:
@Transactional(readOnly = true)
public List<OrderDto> exportOrders() { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Hibernate **Bytecode Enhancement** for dirty tracking?',
    answerMarkdown: `### Eliminating Snapshot Diffing

With the Hibernate bytecode enhancer Maven/Gradle plugin (\`enableDirtyTracking = true\`), Hibernate injects a tiny \`dirty\` flag directly into every setter **at build time**. At flush time, it skips scanning every single field of every single entity — making flushes dramatically faster on large Persistence Contexts!`,
    codeSnippet: `// Conceptual bytecode-enhanced setter:
public void setName(String name) {
    this.name = name;
    this.$$_hibernate_trackChange("name"); // O(1) dirty mark!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Does dirty checking run **before** a JPQL query executes inside the same transaction?',
    answerMarkdown: `### Yes — Under \`FlushModeType.AUTO\`

If you modify \`user.setStatus("BANNED")\` and then run \`userRepo.findByStatus("BANNED")\`, Hibernate **auto-flushes** the dirty \`UPDATE\` **first** so the query returns accurate results!`,
    codeSnippet: `user.setStatus("BANNED");
// Auto-flush sends UPDATE BEFORE this SELECT runs!
List<User> banned = userRepo.findByStatus("BANNED"); // includes user!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can dirty checking trigger **accidental `UPDATE`s** when you mutate a field purely for temporary display formatting?',
    answerMarkdown: `### YES — A Very Subtle Production Bug!

If you load a \`User\` inside \`@Transactional\` and do \`user.setEmail(maskEmail(user.getEmail()))\` right before returning JSON, **Hibernate WILL permanently save \`"a***@gmail.com"\` into the database on commit!**

### Fix
**Never** mutate managed entities for display formatting — always map to a **DTO** and format the DTO!`,
    codeSnippet: `// BUG: overwrites real email in DB with masked string!
user.setEmail(mask(user.getEmail()));

// GOOD: map to DTO first!
return new UserDto(user.getId(), mask(user.getEmail()));`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `@DynamicUpdate` interact with `@Version` optimistic locking?',
    answerMarkdown: `### Still Safe!

When \`@DynamicUpdate\` is combined with \`@Version\`, Hibernate updates **only the changed columns + \`version\`** and checks \`WHERE id = ? AND version = ?\`. Great for reducing row update size on wide tables while keeping full optimistic concurrency safety.`,
    codeSnippet: `UPDATE orders SET status = ?, version = ? WHERE id = ? AND version = ?`,
    codeLang: 'sql',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does mutating a JSON/Map column or `java.util.Date` inside an entity sometimes fail to trigger dirty checking?',
    answerMarkdown: `### Reference Equality vs Deep Equality

If you mutate a **nested object** in place (e.g., \`date.setTime(...)\` or mutating a \`Map\` without replacing it), the snapshot may hold the **exact same object reference** — so Hibernate thinks nothing changed!

**Fix:** Use **immutable types** (\`Instant\`, \`LocalDate\`, \`BigDecimal\`) or replace the \`Map\`/\`List\` reference with a fresh copy when updating.`,
    codeSnippet: `// BAD: mutating Date in place may NOT look dirty!
// GOOD: use immutable Instant/LocalDate
order.setShippedAt(Instant.now());`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `save()` behave differently when an entity is Managed vs Detached?',
    answerMarkdown: `### Redundant on Managed Entities

- **Managed entity**: Calling \`userRepo.save(user)\` simply runs \`em.merge(user)\` which checks L1 and is essentially a no-op — dirty checking was **already** going to update it at commit!
- **Detached entity**: \`save(user)\` is **required** to copy changes back into the Persistence Context.`,
    codeSnippet: `// Inside @Transactional, save() is optional for an already-loaded Managed entity`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `Hibernate.getSession().setDefaultReadOnly(true)` vs `@Transactional(readOnly = true)`?',
    answerMarkdown: `### Spring's \`@Transactional(readOnly = true)\` Is Preferred

Spring's \`@Transactional(readOnly = true)\` sets **both** Hibernate's flush mode to \`MANUAL\` (disabling dirty checking) **and** hints the JDBC connection as read-only (enabling replica routing in AWS RDS / Postgres).`,
    codeSnippet: `@Transactional(readOnly = true)
public ReportDto buildReport() { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking'],
  }),
  q({
    questionId: 'JPA-DC-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Production users report their **credit card numbers / emails are permanently replaced with `"****1234"`** in the database! No `save()` call exists anywhere in the code! How did this happen?',
    answerMarkdown: `### Classic Accidental Dirty Checking!

A developer loaded the entity inside a \`@Transactional\` method and called \`entity.setCardNumber(mask(card))\` right before returning it to the controller — dirty checking dutifully ran \`UPDATE\` and **permanently destroyed** the real data!

### Fix
Never mutate \`@Entity\` objects for presentation. Always map to immutable **DTO records**.`,
    codeSnippet: `// NEVER mutate a managed @Entity for masking/formatting!
return new CardDto(card.getId(), mask(card.getNumber()));`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-DC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You modified `user.setActive(true)` inside a method annotated with `@Transactional(readOnly = true)`, and no `UPDATE` ever ran — with no error thrown! Why?',
    answerMarkdown: `### \`readOnly = true\` Suppresses Flush & Dirty Checking

Hibernate sets \`FlushMode.MANUAL\` for read-only transactions, so it never takes dirty snapshots and never flushes changes on commit. Remove \`readOnly = true\` on write methods!`,
    codeSnippet: `@Transactional // write transaction!
public void activate(Long id) {
    User u = userRepo.findById(id).orElseThrow();
    u.setActive(true); // now properly flushed!
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-DC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A wide `User` table (40 columns) has a background job updating `lastLoginAt` and another endpoint updating `email` at the same time. The second transaction silently **overwrites** `lastLoginAt` with the old value! Why?',
    answerMarkdown: `### Static \`UPDATE\` Overwrites All 40 Columns

Default Hibernate \`UPDATE\` includes **all 40 columns** from each transaction's snapshot — even unchanged ones! So Transaction B wrote back the stale \`lastLoginAt\`!

### Fix
Add **\`@DynamicUpdate\`** (only changed columns updated) AND/OR **\`@Version\`** optimistic locking.`,
    codeSnippet: `@Entity
@DynamicUpdate
class User { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-DC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your read-only export endpoint runs `userRepo.findAll()` on 50,000 rows and triggers heavy GC pauses. Adding what single annotation cuts heap allocation dramatically?',
    answerMarkdown: `### \`@Transactional(readOnly = true)\`

Without it, Hibernate stores 50,000 **full snapshot arrays** in memory for dirty checking! Adding \`@Transactional(readOnly = true)\` (and even better, streaming a DTO projection) eliminates the snapshots completely.`,
    codeSnippet: `@Transactional(readOnly = true)
public List<UserExportDto> export() { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-DC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A `@Transactional` method loads an `Order`, calls `order.setStatus("SHIPPED")`, then throws a **checked exception** (`IOException`). Will the dirty `UPDATE` be rolled back or committed?',
    answerMarkdown: `### Committed by Default! (Huge Interview Trap!)

Spring's \`@Transactional\` **only rolls back on unchecked (\`RuntimeException\` / \`Error\`) exceptions** by default — **NOT** checked exceptions like \`IOException\`!

So the dirty \`UPDATE\` gets **committed**! Fix with \`@Transactional(rollbackFor = Exception.class)\`.`,
    codeSnippet: `@Transactional(rollbackFor = Exception.class)
public void shipOrder(Long id) throws IOException { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
  q({
    questionId: 'JPA-DC-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You see hundreds of mysterious `UPDATE` statements executing at the end of a supposedly "read-only" `GET` request. How do you find out which entity field looks dirty?',
    answerMarkdown: `### Diagnose Unexpected Dirty Writes

1. Enable \`org.hibernate.SQL: DEBUG\` and \`org.hibernate.orm.jdbc.bind: TRACE\` to see which entity/table is updating.
2. Check if any getter/setter or custom Hibernate \`UserType\` (e.g., JSON column converter) returns a slightly different value/object than loaded — causing false dirty flags!
3. Mark the service method **\`@Transactional(readOnly = true)\`**.`,
    codeSnippet: `# Custom converters / getters returning new mutable wrappers can trigger false dirty updates!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Dirty Checking', 'Scenario'],
  }),
];
