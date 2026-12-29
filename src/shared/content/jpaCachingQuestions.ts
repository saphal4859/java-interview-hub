import type { Question } from '../types.js';

const TS = '2026-12-30T00:25:00.000Z';
const BATCH = 'JPA-CACHE-20';
const CONCEPT = 'spring.spring-data-jpa-hibernate.first-level-and-second-level-cache';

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
    tags: ['JPA', 'Hibernate', 'Caching'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const JPA_CACHING_QUESTIONS: Question[] = [
  q({
    questionId: 'JPA-CACHE-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Hibernate **First-Level (L1)** and **Second-Level (L2)** cache?',
    answerMarkdown: `### Session Scope vs Application Scope

| Feature | First-Level (L1) | Second-Level (L2) |
|---|---|---|
| **Scope** | Single \`EntityManager\` / \`Session\` (one transaction) | Whole \`EntityManagerFactory\` (shared across **all** sessions/threads) |
| **Enabled by default?** | **YES** (cannot be disabled!) | **NO** (must configure Ehcache / Redis / Caffeine) |
| **Cleared when?** | Session/transaction closes or \`em.clear()\` | TTL/eviction policy or entity update |
| **Best for** | Avoiding duplicate PK reads inside one request | Read-heavy reference data (countries, categories, plans) |`,
    codeSnippet: `Request 1 (Session 1) --\\
                         --> L2 Cache (Shared: Ehcache / Redis) --> Database
Request 2 (Session 2) --/
// Each Session also has its OWN private L1 Cache!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CACHE-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Can you disable Hibernate\'s First-Level (L1) cache?',
    answerMarkdown: `### No — L1 IS the Persistence Context

You **cannot** disable the L1 cache because it powers identity guarantees, dirty checking, and write-behind.

You can only **evict** an entity from it (\`em.detach(e)\`) or **empty** it (\`em.clear()\`).`,
    codeSnippet: `em.detach(entity); // remove one entity from L1 cache
em.clear();        // empty entire L1 cache`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CACHE-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Which operations use the L1 cache, and which bypass it?',
    answerMarkdown: `### PK Lookup vs Query

- **Uses L1 cache:** \`findById(id)\`, \`em.find()\`, navigating already-loaded associations.
- **Bypasses L1 lookup (hits DB):** JPQL/HQL queries, Criteria queries, Native SQL queries — though returned rows are still checked against L1 to preserve Java object identity.`,
    codeSnippet: `repo.findById(1L);           // L1 hit on second call (0 SQL)
repo.findByEmail("a@x.com"); // ALWAYS sends SQL SELECT`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching', 'Foundation'],
  }),
  q({
    questionId: 'JPA-CACHE-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is stored inside Hibernate\'s Second-Level (L2) cache?',
    answerMarkdown: `### Disassembled State, NOT Live Java Objects

L2 cache stores **raw field data (dehydrated state arrays)** keyed by entity ID — **not** live entity instances!

Why? So two threads accessing the same cached ID each get their **own independent Java instance** in their own L1 cache, avoiding thread-safety bugs!`,
    codeSnippet: `// L2 stores:  (Country, "IN") -> ["IN", "India", "INR"]
// Thread 1 hydrates its OWN Country Java object
// Thread 2 hydrates its OWN Country Java object`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which cache is enabled automatically in Hibernate without any extra configuration?',
    options: [
      { id: 'A', text: 'Second-Level (L2) cache' },
      { id: 'B', text: 'Query cache' },
      { id: 'C', text: 'First-Level (L1) cache' },
      { id: 'D', text: 'Distributed Redis cache' },
    ],
    correctAnswers: ['C'],
    answerMarkdown: `### Only L1 Is On by Default

L1 cache is built right into every Persistence Context. L2 cache and Query cache must both be explicitly enabled and configured.`,
    codeSnippet: `// L1: ON by default (per Session)
// L2: OFF by default (enable with hibernate.cache.use_second_level_cache=true)
// Query cache: OFF by default (enable with hibernate.cache.use_query_cache=true)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'MCQ'],
  }),
  q({
    questionId: 'JPA-CACHE-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you enable Hibernate Second-Level (L2) cache in Spring Boot (e.g., with Ehcache/JCache)?',
    answerMarkdown: `### Three Steps

1. Add a cache provider dependency (\`hibernate-jcache\` + \`ehcache\`, or Redisson for Redis).
2. Enable L2 in \`application.yml\`.
3. Mark specific **read-heavy** entities with \`@Cacheable\` + \`@Cache(usage = CacheConcurrencyStrategy.READ_ONLY / READ_WRITE)\`.`,
    codeSnippet: `spring:
  jpa:
    properties:
      hibernate:
        cache:
          use_second_level_cache: true
          region:
            factory_class: org.hibernate.cache.jcache.internal.JCacheRegionFactory`,
    codeLang: 'yaml',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the four L2 `CacheConcurrencyStrategy` options in Hibernate?',
    answerMarkdown: `### Picking the Right Concurrency Strategy

1. **\`READ_ONLY\`**: Fastest. For data that **never changes** (countries, currencies). Throws an error if updated.
2. **\`NONSTRICT_READ_WRITE\`**: Occasional updates where brief staleness is OK (no locks).
3. **\`READ_WRITE\`**: Uses soft locks to guarantee strong consistency for read-heavy entities with occasional writes.
4. **\`TRANSACTIONAL\`**: Full JTA/XA transactional cache (rare, heavier).`,
    codeSnippet: `@Entity
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_ONLY)
class Country {
    @Id private String code;
    private String name;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is Hibernate\'s **Query Cache**, and why should you enable it cautiously?',
    answerMarkdown: `### Caching Query Result **IDs**, Not Objects

The Query Cache maps \`(JPQL + params) -> [id1, id2, id3]\`.

**Two big caveats:**
1. Without L2 cache enabled for the entity, Hibernate still runs **one \`SELECT\` per ID** (turning 1 query into N queries!).
2. **Any** \`INSERT/UPDATE/DELETE\` on that table invalidates **every** cached query touching that table — causing thrashing on write-heavy tables!`,
    codeSnippet: `@QueryHints(@QueryHint(name = "org.hibernate.cacheable", value = "true"))
List<Country> findByRegion(String region);`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'When should you prefer Spring\'s `@Cacheable` (Redis/Caffeine) over Hibernate\'s L2 cache?',
    answerMarkdown: `### Modern Microservices Rule of Thumb

- **Hibernate L2 cache**: Great when multiple queries load the same entities by ID inside one monolith. Harder to reason about in distributed clusters and sensitive to bulk SQL/native updates.
- **Spring \`@Cacheable\` (Redis/Caffeine)**: Caches **final DTOs / API responses** cleanly, works smoothly across microservices, explicit keys & TTLs, easy to inspect and debug.

Most modern Spring Boot teams prefer **Spring \`@Cacheable\` + Redis** over Hibernate L2.`,
    codeSnippet: `@Cacheable(value = "countries", key = "#region")
public List<CountryDto> getCountries(String region) {
    return countryRepo.findByRegion(region).stream().map(CountryDto::from).toList();
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can Hibernate cache entity **collections** (`@OneToMany`) in the L2 cache?',
    answerMarkdown: `### Yes — Opt-In Separately

Annotating only the parent entity does **not** cache its \`@OneToMany\` list! You must also annotate the collection field with \`@Cache\`, **and** the child entity itself must be cached too (otherwise L2 only stores child IDs and fires N SELECTs!).`,
    codeSnippet: `@Entity
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Department {
    @OneToMany(mappedBy = "department")
    @Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
    private List<Role> roles;
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do Hibernate L2 cache **hit/miss** statistics work for debugging?',
    answerMarkdown: `### Measure, Don't Guess!

Enable \`hibernate.generate_statistics=true\` in dev/staging to inspect L2 cache hit/miss/put counts per region. If your **miss ratio is high**, the cache is actually **slowing** the app down.`,
    codeSnippet: `spring:
  jpa:
    properties:
      hibernate:
        generate_statistics: true`,
    codeLang: 'yaml',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens to Hibernate L2 cache if you update rows using a **Native SQL query** or **external script**?',
    answerMarkdown: `### Silent Stale Data!

Hibernate cannot know which entity IDs an arbitrary native SQL statement or DBA script modified. If you don't manually evict the cache (or clear the region), L2 cache keeps serving **stale data** until TTL expires!`,
    codeSnippet: `// Evict one entity or entire region after native update
entityManagerFactory.getCache().evict(Country.class, "IN");
entityManagerFactory.getCache().evict(Country.class); // whole region`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why does `READ_ONLY` L2 cache throw an exception on update, yet work for `INSERT` and `DELETE`?',
    answerMarkdown: `### Immutable Reference Entities

\`READ_ONLY\` skips all locking overhead because Hibernate assumes an existing row's fields **never change**. New rows can be inserted and old rows deleted safely, **but modifying an existing row throws \`UnsupportedOperationException\`**.`,
    codeSnippet: `// READ_ONLY: safe for INSERT & DELETE, throws on UPDATE of existing row!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **cache stampede** (thundering herd), and how do you mitigate it on L2/Redis caches?',
    answerMarkdown: `### When a Hot Key Expires

If a popular key expires and 500 concurrent requests miss at the exact same millisecond, all 500 slam the database at once!

**Mitigations:**
- \`@Cacheable(sync = true)\` in Spring (only 1 thread computes, others wait).
- Slightly randomized TTLs (jitter) so keys don't expire together.
- Soft-TTL / background refresh.`,
    codeSnippet: `@Cacheable(value = "config", key = "#id", sync = true)
public ConfigDto getConfig(String id) { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching'],
  }),
  q({
    questionId: 'JPA-CACHE-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You deployed 3 Kubernetes pods of your Spring Boot app with local Ehcache as Hibernate L2 cache. Pod 1 updates a product price, but Pods 2 and 3 keep showing the old price! Why, and how do you fix it?',
    answerMarkdown: `### Local In-Memory Cache Does Not Share Across Pods

Each pod has its **own JVM heap**. Pod 1 updated its own Ehcache and the DB, leaving Pods 2 and 3 with stale L2 entries!

### Fix
Use a **distributed L2 cache** (e.g., **Redis via Redisson**, Hazelcast, or Infinispan) OR switch to **Spring \`@Cacheable\` with Redis**.`,
    codeSnippet: `Pod 1 -> Local Ehcache (PRICE=99)   [STALE on Pod 2 & 3!]
Fix: All pods -> Shared Redis Cache (PRICE=99)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CACHE-016',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You enabled Hibernate **Query Cache** on a high-write `orders` table expecting faster reads, and overall DB load got **WORSE**. Why?',
    answerMarkdown: `### Constant Region Invalidation

Every \`INSERT\`/\`UPDATE\` into \`orders\` updates the **UpdateTimestampsCache**, instantly invalidating **every** cached query touching \`orders\`. You pay the overhead of cache writes + timestamp checks with near-0% hit rate!

Only cache **rarely modified** tables (reference/catalog data).`,
    codeSnippet: `// Rule: NEVER enable Query Cache on high-write tables like orders/events/logs!`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CACHE-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A developer calls `findById(5L)` in `@Transactional` method A, and then another request calls `findById(5L)` in method B. Method B still executes a SQL `SELECT`. Why didn\'t caching help?',
    answerMarkdown: `### L1 Only Lives for One Session

The **L1 cache** is cleared the moment method A's transaction commits. Separate HTTP requests have **separate L1 caches**. Only **L2 cache** (which is off by default) shares data across requests.`,
    codeSnippet: `// Request 1 -> L1 Cache #1 (destroyed on return)
// Request 2 -> L1 Cache #2 (starts empty -> hits DB!)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CACHE-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You enabled L2 cache + Query Cache for `Product`, forgot to annotate `Product` with `@Cache`, and now your cached query runs **101 queries instead of 1**. Why?',
    answerMarkdown: `### Cached IDs Without Cached Entities

Query Cache stores **only IDs** (\`[1, 2, ..., 100]\`). On a cache hit, Hibernate loops through those 100 IDs and looks each up in L2 cache. Because \`Product\` isn't in L2, it fires **100 individual \`SELECT ... WHERE id = ?\` queries**!

### Fix
Always annotate the entity with \`@Cacheable\` + \`@Cache\` whenever using Query Cache.`,
    codeSnippet: `@Entity
@Cacheable
@Cache(usage = CacheConcurrencyStrategy.READ_WRITE)
class Product { ... }`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CACHE-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A nightly DBA script updates currency exchange rates directly in Postgres, and your Spring Boot app keeps using yesterday\'s rates. How do you handle this cleanly?',
    answerMarkdown: `### External DB Writes Bypass Hibernate

Expose an internal admin/webhook endpoint that calls \`entityManagerFactory.getCache().evict(CurrencyRate.class)\`, **and/or** configure a reasonable TTL on your L2/Redis cache region.`,
    codeSnippet: `@PostMapping("/internal/cache/evict/rates")
public void evictRates() {
    emf.getCache().evict(CurrencyRate.class);
}`,
    codeLang: 'java',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
  q({
    questionId: 'JPA-CACHE-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: After enabling L2 cache on a `User` entity with 1M rows, JVM heap usage spiked sharply. What went wrong and how do you fix it?',
    answerMarkdown: `### Unbounded Cache + High-Cardinality Table

L2 caching a huge table (\`1M\` users) without a **max-entries** limit or **TTL** fills the JVM heap quickly! Only cache **small, frequently read, low-churn** datasets — and always cap region size + TTL in Ehcache/Caffeine.`,
    codeSnippet: `# Good L2 candidates: countries (250 rows), plans (10 rows), app_settings (50 rows)
# Bad L2 candidates:  users (1M+), orders (10M+), audit_logs (100M+)`,
    codeLang: 'text',
    tags: ['JPA', 'Hibernate', 'Caching', 'Scenario'],
  }),
];
