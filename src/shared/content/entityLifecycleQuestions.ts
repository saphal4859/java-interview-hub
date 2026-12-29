import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-EL-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.entity-lifecycle';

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
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const ENTITY_LIFECYCLE_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-EL-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the four states of a JPA/Hibernate entity lifecycle?',
    answerMarkdown: `### Foundation: Every Entity Lives in One of Four States

1. **Transient (New)**: Just created with \`new User()\`. Hibernate knows nothing about it; no DB row, not in Persistence Context.
2. **Managed (Persistent)**: Tracked inside the current Persistence Context (e.g., after \`persist()\`, \`find()\`, or \`save()\`). Any setter change is **automatically saved** via dirty checking!
3. **Detached**: Used to be Managed, but its session/transaction closed (or \`detach()\`/\`clear()\` was called). Has a DB row, **but changes are NOT tracked**.
4. **Removed**: Scheduled for deletion via \`remove()\`. The \`DELETE\` SQL runs when flushed/committed.`,
    codeSnippet: `User u = new User("Alice");  // 1. TRANSIENT (just a plain Java object)

em.persist(u);               // 2. MANAGED (tracked by Hibernate)
u.setName("Alice Updated");  // auto-UPDATE on commit!

em.detach(u);                // 3. DETACHED (no longer tracked)
u.setName("Ignored");        // NOT saved to DB!

User managed = em.merge(u);  // back to MANAGED (returns NEW managed copy)
em.remove(managed);          // 4. REMOVED (DELETE runs on commit)`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Foundation'],
  }),
  q({
    questionId: 'JPA-EL-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `EntityManager.persist()` and `EntityManager.merge()`?',
    answerMarkdown: `### New Row vs Detached Copy

- **\`persist(entity)\`**: Used for **Transient (new)** entities. Makes **that exact Java instance** Managed. Returns \`void\`. Throws an error if passed a detached entity!
- **\`merge(entity)\`**: Used for **Detached** (or new) entities. Copies its state onto a **managed instance** (fetching from DB if needed) and **returns the managed copy**. The original object you passed in **stays detached**!`,
    codeSnippet: `// persist(): mutates original instance into Managed
User u1 = new User("Alice");
em.persist(u1);
u1.setEmail("a@x.com"); // TRACKED!

// merge(): original stays DETACHED! Must use the RETURNED instance!
User detached = getDetachedUser();
User managed = em.merge(detached);
detached.setEmail("lost@x.com");   // NOT tracked!
managed.setEmail("saved@x.com");   // TRACKED!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Foundation'],
  }),
  q({
    questionId: 'JPA-EL-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Data JPA `repository.save(entity)` decide whether to call `persist()` or `merge()`?',
    answerMarkdown: `### Inside \`SimpleJpaRepository.save()\`

Spring checks \`entityInformation.isNew(entity)\`:
- If \`@Id\` is **\`null\`** (or \`0\` for primitive \`long\`) -> **NEW** -> calls **\`em.persist(entity)\`** (\`INSERT\`).
- If \`@Id\` is **non-null** -> **NOT NEW** -> calls **\`em.merge(entity)\`** (extra \`SELECT\` first, then \`INSERT\` or \`UPDATE\`!).

**Interview trap:** If you manually assign a UUID/String ID before calling \`save()\`, Spring thinks it already exists and runs an unnecessary \`SELECT\` + \`merge()\`!`,
    codeSnippet: `// Conceptual implementation inside SimpleJpaRepository
public <S extends T> S save(S entity) {
    if (entityInformation.isNew(entity)) {
        em.persist(entity); // 1 SQL: INSERT
        return entity;
    } else {
        return em.merge(entity); // 2 SQLs: SELECT then UPDATE/INSERT!
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'When does Hibernate actually execute the `INSERT` SQL after calling `persist()`?',
    answerMarkdown: `### It Depends on \`@GeneratedValue(strategy = ...)\`

- **\`GenerationType.IDENTITY\`** (MySQL/Postgres auto-increment): Hibernate **must run \`INSERT\` immediately** on \`persist()\` because it needs the database-generated ID right away to place the entity in the Persistence Context map! (This also disables JDBC batch inserts!)
- **\`GenerationType.SEQUENCE\`** (Postgres/Oracle): Hibernate grabs the ID from the DB sequence first, keeps the entity in memory, and **delays \`INSERT\` until flush/commit** — great for **batch inserts**!`,
    codeSnippet: `// IDENTITY -> INSERT runs IMMEDIATELY (breaks batching)
@Id @GeneratedValue(strategy = GenerationType.IDENTITY)
private Long id;

// SEQUENCE -> fetches next ID, batches INSERTs at commit (FAST!)
@Id @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "ord_seq")
@SequenceGenerator(name = "ord_seq", sequenceName = "ord_seq", allocationSize = 50)
private Long id;`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'When you call `User saved = em.merge(detachedUser);`, which object becomes Managed?',
    options: [
      { id: 'A', text: 'Only detachedUser becomes Managed' },
      { id: 'B', text: 'Only the returned object (saved) is Managed; detachedUser stays Detached' },
      { id: 'C', text: 'Both detachedUser and saved are Managed' },
      { id: 'D', text: 'Neither — you must also call persist(saved)' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Classic JPA Interview Gotcha

\`merge()\` **copies** state from the detached object into a managed instance and **returns** that managed instance. Any further edits made to \`detachedUser\` are **silently ignored**!`,
    codeSnippet: `User saved = em.merge(detachedUser);
detachedUser.setName("Ignored"); // STILL detached!
saved.setName("Persisted");      // MANAGED -> saved on commit!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'MCQ'],
  }),
  q({
    questionId: 'JPA-EL-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `em.flush()` and `transaction.commit()`?',
    answerMarkdown: `### Syncing SQL vs Making It Permanent

- **\`flush()\`**: Synchronizes in-memory changes with the database by sending \`INSERT/UPDATE/DELETE\` SQL statements. **The transaction is still open** — changes can still be rolled back!
- **\`commit()\`**: Automatically triggers a \`flush()\` first, **then permanently commits** the database transaction so other users can see the changes.`,
    codeSnippet: `em.persist(user);
em.flush();       // SQL INSERT sent to DB, visible ONLY to this transaction!
// If an exception happens here -> ROLLBACK undoes the INSERT!
tx.commit();      // NOW permanent and visible to other transactions`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `em.detach(entity)`, `em.clear()`, and `em.close()`?',
    answerMarkdown: `### Three Ways Entities Become Detached

- **\`detach(entity)\`**: Detaches **only one** specific entity from the Persistence Context.
- **\`clear()\`**: Detaches **every** entity currently in the Persistence Context (clears the first-level cache — great inside large batch loops to prevent \`OutOfMemoryError\`!).
- **\`close()\`**: Closes the \`EntityManager\` completely (usually done automatically when the transaction/request ends).`,
    codeSnippet: `// Batch insert of 100,000 rows without blowing up heap memory
for (int i = 0; i < 100_000; i++) {
    em.persist(new LogEntry("msg " + i));
    if (i % 50 == 0) {
        em.flush(); // send batch to DB
        em.clear(); // detach all 50 so GC can free RAM!
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does `em.refresh(entity)` do, and when is it useful?',
    answerMarkdown: `### Re-Reading Truth from the Database

\`refresh(entity)\` executes a \`SELECT\` and **overwrites** the entity's in-memory fields with the latest values from the database (discarding unsaved Java changes).

Useful when a **database trigger**, **stored procedure**, or another native query updated columns behind Hibernate's back.`,
    codeSnippet: `// Suppose a DB trigger updated order.total_tax
em.flush();
em.refresh(order); // runs SELECT and reloads trigger-computed values!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are JPA entity lifecycle callback annotations (`@PrePersist`, `@PostPersist`, `@PreUpdate`, `@PostLoad`, etc.)?',
    answerMarkdown: `### Hooking Into Entity Events

JPA lets you run logic right before/after lifecycle transitions:
- \`@PrePersist\` / \`@PostPersist\` — before/after \`INSERT\`.
- \`@PreUpdate\` / \`@PostUpdate\` — before/after \`UPDATE\`.
- \`@PreRemove\` / \`@PostRemove\` — before/after \`DELETE\`.
- \`@PostLoad\` — right after loading from DB.

**Warning:** Do **not** call Spring repositories or trigger slow I/O inside callbacks! Best for lightweight fields like \`createdAt\`, \`updatedAt\`, or normalizing email.`,
    codeSnippet: `@Entity
class Order {
    private Instant createdAt;
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `findById()` (`em.find()`) and `getReferenceById()` (`em.getReference()`)?',
    answerMarkdown: `### Eager Hit vs Lazy Proxy

- **\`findById(id)\`**: Runs \`SELECT\` **immediately**. Returns real entity (or empty \`Optional\`).
- **\`getReferenceById(id)\`**: Returns a **lazy proxy with only the ID** — **ZERO SQL executed** unless you read another field (like \`getName()\`)! Throws \`EntityNotFoundException\` later if the row doesn't exist.

**Pro tip:** Use \`getReferenceById()\` just to set a foreign key without wasting a \`SELECT\`!`,
    codeSnippet: `// Wasteful: runs SELECT * FROM users WHERE id = 42 just to assign FK
User user = userRepo.findById(42L).orElseThrow();
order.setUser(user);

// Efficient: ZERO SELECT! Just creates proxy holding id=42 for user_id FK!
User userRef = userRepo.getReferenceById(42L);
order.setUser(userRef);
orderRepo.save(order);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if you call `em.remove()` on a Detached entity?',
    answerMarkdown: `### IllegalArgumentException

You can **only** remove a **Managed** entity. Passing a Detached entity throws \`IllegalArgumentException: Removing a detached instance\`.

Either load it with \`find()\`, or \`merge()\` it first and remove the returned managed copy.`,
    codeSnippet: `// WRONG: throws IllegalArgumentException
em.remove(detachedUser);

// RIGHT: merge (or find) first
User managed = em.merge(detachedUser);
em.remove(managed);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you call `em.persist()` on a `Removed` entity to "un-delete" it?',
    answerMarkdown: `### Yes — Before Commit!

Calling \`persist()\` on an entity that is in the \`Removed\` state (before the transaction commits) transitions it **back to \`Managed\`**, cancelling the scheduled \`DELETE\`!`,
    codeSnippet: `User u = em.find(User.class, 1L);
em.remove(u);   // state: REMOVED (DELETE scheduled)
em.persist(u);  // state: MANAGED again (DELETE cancelled!)`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must every JPA `@Entity` have a `no-arg` constructor (`public` or `protected`)?',
    answerMarkdown: `### Reflection & Proxies

When Hibernate loads a row from the database (or builds a lazy proxy subclass), it instantiates the object using **Java reflection** (\`constructor.newInstance()\`) and then populates its fields.

It needs a \`no-arg\` constructor (\`protected\` is ideal to prevent accidental empty construction in business code).`,
    codeSnippet: `@Entity
class Product {
    @Id @GeneratedValue
    private Long id;
    private String name;

    protected Product() {} // Required by JPA specification!

    public Product(String name) {
        this.name = name;
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why should JPA `@Entity` classes NOT be `final`?',
    answerMarkdown: `### Bytecode Subclass Proxies

To support **lazy loading** (\`getReferenceById()\`, \`FetchType.LAZY\` on \`@ManyToOne\`/\`@OneToOne\`), Hibernate generates a **runtime subclass proxy** extending your entity class.

If the class (or its getters) is marked \`final\`, Hibernate **cannot subclass it** and silently falls back to eager loading!`,
    codeSnippet: `// BAD: breaks Hibernate lazy proxy subclassing
public final class Customer { ... }

// GOOD: non-final class with protected no-arg constructor
public class Customer { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle'],
  }),
  q({
    questionId: 'JPA-EL-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You assign a custom UUID `id` inside your entity constructor and call `userRepo.save(user)`. Hibernate logs show an unexpected `SELECT` query before every `INSERT`! Why, and how do you eliminate it?',
    answerMarkdown: `### Pre-Assigned ID Tricks \`isNew()\`

Because \`id != null\`, Spring Data JPA assumes the entity **already exists** and calls \`em.merge()\` instead of \`em.persist()\` — forcing a wasteful \`SELECT\` before every \`INSERT\`!

### Fix
Implement **\`Persistable<UUID>\`** with a \`@Transient boolean isNew = true;\` flag flipped to \`false\` in \`@PostLoad\` / \`@PostPersist\`.`,
    codeSnippet: `@Entity
class Invoice implements Persistable<UUID> {
    @Id private UUID id = UUID.randomUUID();
    @Transient private boolean isNew = true;

    @Override public UUID getId() { return id; }
    @Override public boolean isNew() { return isNew; }

    @PostPersist @PostLoad
    void markNotNew() { this.isNew = false; }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
  q({
    questionId: 'JPA-EL-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: In a `@Transactional` method, you call `User u = userRepo.save(detachedUser);`, then call `detachedUser.setStatus("ACTIVE");`. The status change is NOT in the database after commit. Why?',
    answerMarkdown: `### Ignoring \`save()\`'s Return Value

Because \`detachedUser\` had a non-null ID, \`save()\` called \`em.merge(detachedUser)\`. The **original** \`detachedUser\` remains **detached**; only the **returned \`u\`** is Managed!`,
    codeSnippet: `// BUG: edits the detached instance!
User u = userRepo.save(detachedUser);
detachedUser.setStatus("ACTIVE"); // LOST!

// FIX: always edit the returned managed instance
u.setStatus("ACTIVE"); // SAVED via dirty checking!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
  q({
    questionId: 'JPA-EL-017',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Batch job calls `repo.save(entity)` in a loop for 500,000 rows and crashes with `OutOfMemoryError: Java heap space`. What lifecycle mistake caused this?',
    answerMarkdown: `### Unbounded Persistence Context

Every entity passed to \`save()\` / \`persist()\` stays pinned in the **first-level cache** until the transaction ends — Garbage Collection **cannot** free them!

### Fix
Process in small chunks (e.g., 50–1000 rows), or call \`em.flush()\` + \`em.clear()\` periodically to detach processed entities.`,
    codeSnippet: `for (int i = 0; i < items.size(); i++) {
    em.persist(items.get(i));
    if (i > 0 && i % 100 == 0) {
        em.flush();
        em.clear(); // releases references so GC frees memory!
    }
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
  q({
    questionId: 'JPA-EL-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You execute a JPQL bulk `@Modifying` `UPDATE` query, then call `userRepo.findById(id)` in the same transaction, and it returns the **OLD** value! Why?',
    answerMarkdown: `### Bulk JPQL Bypasses the Persistence Context

\`@Modifying\` JPQL \`UPDATE\`/\`DELETE\` goes **straight to the database** — Hibernate does **not** update or evict entities already sitting in the first-level cache!

### Fix
Add **\`clearAutomatically = true\`** (and \`flushAutomatically = true\`) on \`@Modifying\`.`,
    codeSnippet: `@Modifying(flushAutomatically = true, clearAutomatically = true)
@Query("UPDATE User u SET u.active = false WHERE u.lastLogin < :cutoff")
int deactivateInactive(@Param("cutoff") Instant cutoff);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
  q({
    questionId: 'JPA-EL-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You load a `User` in a controller, serialize it directly as JSON, and return it. Later another developer calls `user.setEmail(...)` outside `@Transactional`. Does Hibernate update the DB?',
    answerMarkdown: `### Detached Entity Outside Transaction

Once the \`@Transactional\` method finishes, the \`EntityManager\` closes (or with OSIV disabled, the session ends), making \`user\` **Detached**. Calling setters on a detached object only modifies plain Java memory — **no SQL is ever generated**.`,
    codeSnippet: `// Outside @Transactional -> user is DETACHED
user.setEmail("new@example.com"); // Only changes Java heap, NOT DB!`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
  q({
    questionId: 'JPA-EL-020',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Inside one `@Transactional` method you delete a row (`repo.deleteById(id)`) and immediately insert a new row with the same UNIQUE email column, and Postgres throws `UniqueConstraintViolation`! Why?',
    answerMarkdown: `### Hibernate Action Queue Execution Order

Hibernate batches SQL in a fixed order at flush time: **1. INSERTs -> 2. UPDATEs -> 3. DELETEs**!

So even though your Java code called \`delete()\` first, Hibernate runs the \`INSERT\` **before** the \`DELETE\`, colliding with the unique constraint!

### Fix
Call **\`repo.flush()\`** (or \`em.flush()\`) immediately after \`delete()\` so the \`DELETE\` executes first.`,
    codeSnippet: `userRepo.deleteById(oldId);
userRepo.flush(); // FORCE DELETE to DB BEFORE inserting duplicate unique email!
userRepo.save(new User(sameEmail));`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Entity Lifecycle', 'Scenario'],
  }),
];
