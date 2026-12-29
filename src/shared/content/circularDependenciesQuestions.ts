import type { Question } from '../types.js';

const TS = '2026-12-29T23:52:00.000Z';
const BATCH = 'SB-CD-15';
const CONCEPT = 'spring.spring-core.circular-dependencies';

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
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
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
    groupName: 'Spring Core',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Core', 'Circular Dependencies', '3-Level Cache'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CIRCULAR_DEPENDENCIES_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CD-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a circular dependency in Spring, and what exception does it throw?',
    hint: 'Bean A depends on Bean B, and Bean B depends back on Bean A (directly or `A → B → C → A`) — throwing **`BeanCurrentlyInCreationException`**!',
    mentalModel:
      'Think of a **deadlock during object creation**: Spring starts creating `A`, sees it needs `B`, pauses `A` to create `B`, sees `B` needs `A` — which is *still half-created*! Spring catches the cycle immediately and throws **`BeanCurrentlyInCreationException`**.',
    answerMarkdown: [
      '- **Circular dependency:** Two or more beans depend on each other directly (`A ↔ B`) or indirectly (`A → B → C → A`).',
      '- **Exception thrown:** **`BeanCurrentlyInCreationException`**.',
      '- **Spring Boot 2.6+ default:** Circular references are **prohibited by default** (`spring.main.allow-circular-references=false`) to encourage cleaner architecture.',
    ].join('\n'),
    codeSnippet: `@Service class OrderService   { OrderService(PaymentService p) {} }
@Service class PaymentService { PaymentService(OrderService o) {} }

// Startup fails immediately with:
//   BeanCurrentlyInCreationException: Error creating bean with name 'orderService':
//   Requested bean is currently in creation: Is there an unresolvable circular reference?`,
    rubric: [
      'Defines direct and indirect cycles',
      'Names BeanCurrentlyInCreationException',
      'Mentions Spring Boot 2.6+ default prohibiting circular refs',
    ],
  }),
  q({
    questionId: 'SB-CD-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why can’t Spring solve constructor-injection circular dependencies automatically?',
    hint: 'To invoke `new A(b)`, **`B` must already exist** — to invoke `new B(a)`, **`A` must already exist**! Neither object can even be allocated before the other finishes constructing!',
    mentalModel:
      'With **setter/field injection**, Spring can split creation into **2 phases**: (1) call the no-arg constructor to allocate raw `A` and raw `B` first, then (2) inject references afterward! With **constructor injection**, allocation and injection happen in **1 single atomic step** — so neither object exists yet to expose early!',
    answerMarkdown: [
      '- Constructor injection requires every dependency **before** `new A(...)` can execute.',
      '- Neither `A` nor `B` can produce an early reference to break the deadlock.',
      '- *(Fix without changing to setter injection: refactor, use events, or add **`@Lazy`** on one constructor parameter.)*',
    ].join('\n'),
    codeSnippet: `// Spring cannot run step 1 before step 2, OR step 2 before step 1:
//   Step 1: new A( ??? ) -> needs B instance first!
//   Step 2: new B( ??? ) -> needs A instance first!
// Deadlock -> BeanCurrentlyInCreationException!`,
    rubric: [
      'Explains constructor requires dependencies prior to object allocation',
    ],
  }),
  q({
    questionId: 'SB-CD-003',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring’s 3-level cache resolve singleton setter/field circular dependencies internally (when enabled)?',
    hint: 'Senior interview classic! **`singletonObjects` (L1: finished beans)**, **`earlySingletonObjects` (L2: early raw/proxied refs)**, and **`singletonFactories` (L3: `ObjectFactory` lambdas to lazily create early AOP proxies!)**!',
    mentalModel:
      'Memorize `DefaultSingletonBeanRegistry`’s **3 maps** (trace `A` setter-injecting `B`, `B` setter-injecting `A`):\n1. **`singletonObjects` (Level 1):** Fully initialized, ready-to-use singleton beans.\n2. **`earlySingletonObjects` (Level 2):** Early (instantiated, not yet fully populated) singleton references — *already proxied if needed* — preventing creating the proxy twice!\n3. **`singletonFactories` (Level 3):** Lambdas (`ObjectFactory`) registered right after `new A()` runs! When `B` asks for `A`, Spring invokes L3’s factory to get the early reference (creating an **AOP proxy early** if `A` is `@Transactional`!), moves it into **L2**, and hands it to `B`!\n\nOnce `B` finishes, `A` finishes DI, gets promoted to **L1**, and L2/L3 are cleared!',
    answerMarkdown: [
      '- **Level 1 — `singletonObjects`:** Fully initialized singleton beans.',
      '- **Level 2 — `earlySingletonObjects`:** Early singleton references (guarantees same proxy reference if multiple beans refer to `A` mid-cycle).',
      '- **Level 3 — `singletonFactories`:** `ObjectFactory<?>` lambdas created right after instantiation — produces early **AOP proxy** *only if* a cycle actually occurs!',
      '- **Why 3 levels instead of 2?** Without L3, Spring would have to eagerly create AOP proxies for *every* bean right after construction instead of keeping proxy creation in `postProcessAfterInitialization()`!',
    ].join('\n'),
    codeSnippet: `// Trace of A <-> B (setter/field injection, allow-circular-references=true):
// 1. new A() runs -> register lambda () -> getEarlyBeanReference(A) in L3 (singletonFactories)
// 2. A populates field B -> asks container for B
// 3. new B() runs -> register lambda for B in L3
// 4. B populates field A -> checks L1 (miss) -> L2 (miss) -> hits L3 for A!
//    -> invokes lambda (creates early proxy if @Transactional!), stores in L2, removes from L3
// 5. B finishes init -> promoted to L1!
// 6. A receives B, finishes init -> promoted to L1, clears L2/L3!`,
    rubric: [
      'Names all 3 maps (singletonObjects, earlySingletonObjects, singletonFactories)',
      'Explains why L3 exists (deferred AOP proxy creation only when cycle happens)',
    ],
  }),
  q({
    questionId: 'SB-CD-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can Spring’s 3-level cache resolve circular dependencies for prototype-scoped beans?',
    hint: '**NO!** Prototypes are **never cached** in `singletonObjects` / L2 / L3 — so even setter-injected prototype cycles (`A ↔ B`) **always throw `BeanCurrentlyInCreationException`**!',
    mentalModel:
      'The 3-level cache only exists for **singleton** beans! Because Spring refuses to cache `prototype` instances, every lookup starts a brand-new `createBean()` loop — leading to infinite recursion caught as `BeanCurrentlyInCreationException`!',
    answerMarkdown: [
      '- **No.** Prototype beans are **not cached** by Spring, so the 3-level cache never applies.',
      '- Both constructor **and** setter/field circular dependencies fail with `BeanCurrentlyInCreationException`.',
    ].join('\n'),
    codeSnippet: `@Scope("prototype") @Component class ProtoA { @Autowired ProtoB b; }
@Scope("prototype") @Component class ProtoB { @Autowired ProtoA a; }
// Even with setter/field injection -> BeanCurrentlyInCreationException!`,
    rubric: [
      'States prototype beans are not cached so 3-level cache cannot resolve cycles',
    ],
  }),
  q({
    questionId: 'SB-CD-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why did Spring Boot 2.6 disable circular references by default?',
    hint: 'Circular dependencies are an **architectural code smell** (tight coupling, fragile initialization order, harder testing) — failing fast forces teams to build **clean DAG (acyclic) designs**!',
    mentalModel:
      'Allowing cycles silently hid tangled god-services and unpredictable `@PostConstruct` / proxy ordering bugs. Flipping `spring.main.allow-circular-references=false` catches them immediately on day 1!',
    answerMarkdown: [
      '- Treats circular dependencies as a **design smell** (tight coupling, spaghetti boundaries).',
      '- Prevents subtle initialization-order and early-proxy bugs.',
      '- Can be temporarily re-enabled via `spring.main.allow-circular-references=true` only while migrating legacy code.',
    ].join('\n'),
    codeSnippet: `# Only as a TEMPORARY migration bridge for legacy apps:
spring.main.allow-circular-references=true`,
    rubric: [
      'Explains design-smell / clean-DAG rationale and property name',
    ],
  }),
  q({
    questionId: 'SB-CD-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 5 best ways to break a circular dependency in Spring (ordered from best to last resort)?',
    hint: '**1. Extract shared logic (`ServiceC`) → 2. Spring Events (`ApplicationEventPublisher`) → 3. Move logic to Orchestrator/Facade → 4. `@Lazy` proxy on one side → 5. `ObjectProvider<T>`** *(avoid `allow-circular-references=true`!)*',
    mentalModel:
      'Always present the **design-first ladder** in interviews:\n1. **Extract `ServiceC`** (cleanest! `A → C` and `B → C`).\n2. **Publish `ApplicationEvent`** (decouples `B` from calling `A` back!).\n3. **Introduce a higher-level Orchestrator/Facade** (`Workflow → A`, `Workflow → B`).\n4. **`@Lazy` on one constructor param** (breaks cycle via lazy proxy).\n5. **`ObjectProvider<T>`** (lazy lookup inside the method when needed).',
    answerMarkdown: [
      '- **1. *(Best)* Extract shared logic** into a third bean (`A → C`, `B → C`).',
      '- **2. Use `ApplicationEventPublisher`** / `@EventListener` to remove the reverse dependency.',
      '- **3. Introduce a Facade/Orchestrator** that coordinates both `A` and `B`.',
      '- **4. `@Lazy`** on one constructor parameter (injects proxy immediately).',
      '- **5. `ObjectProvider<T>`** (resolves lazily on method call).',
    ].join('\n'),
    codeSnippet: `// Option 1 (BEST): Extract shared logic into PricingService (clean DAG!)
@Service class PricingService {}
@Service class OrderService   { OrderService(PricingService p) {} }
@Service class CartService    { CartService(PricingService p) {} }

// Option 4 (Quick fix): @Lazy on one side breaks constructor cycle
@Service class OrderServiceLazy {
    private final PaymentService payment;
    OrderServiceLazy(@Lazy PaymentService payment) { this.payment = payment; }
}`,
    rubric: [
      'Prioritizes architectural refactoring/events over @Lazy/ObjectProvider',
    ],
  }),
  q({
    questionId: 'SB-CD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does @Lazy break a circular constructor dependency internally?',
    hint: 'Instead of requiring the **real `PaymentService` instance** during `OrderService` construction, Spring injects a **lightweight dynamic proxy** immediately — resolving the real bean **only on its first method call**!',
    mentalModel:
      'Think of `@Lazy` as handing `OrderService` a **placeholder claim ticket** instead of the finished `PaymentService`. `OrderService` finishes constructing right away → `PaymentService` now gets the real `OrderService` → later when a request calls `payment.charge()`, the claim ticket transparently delegates to the real, fully constructed `PaymentService`!',
    answerMarkdown: [
      '- Spring injects a **lazy-resolution proxy** into the constructor parameter instead of instantiating the real dependency.',
      '- Both beans finish construction cleanly; the real target is resolved on first method invocation.',
    ].join('\n'),
    codeSnippet: `@Service
class ServiceA {
    private final ServiceB b;
    // Injects proxy now (no cycle!) -> real ServiceB fetched on first b.doWork() call!
    ServiceA(@Lazy ServiceB b) { this.b = b; }
}

@Service
class ServiceB {
    private final ServiceA a;
    ServiceB(ServiceA a) { this.a = a; } // Receives real ServiceA!
}`,
    rubric: [
      'Explains proxy claim-ticket injection breaking construction deadlock',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-CD-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: OrderService calls PaymentService.charge(), and PaymentService calls OrderService.markPaid(). How would you cleanly remove this cycle using Spring Events?',
    hint: 'Keep `OrderService → PaymentService`, and replace the reverse call with **`publisher.publishEvent(new PaymentSucceededEvent(orderId))`** listened to by an **`@EventListener` in `OrderService`**!',
    mentalModel:
      'One-way arrow: `OrderService` knows about `PaymentService`, while `PaymentService` simply broadcasts *“Payment succeeded!”* to anyone interested — zero circular reference and way cleaner domain design!',
    answerMarkdown: [
      '- `OrderService` calls `PaymentService.charge(orderId)`.',
      '- `PaymentService` publishes **`PaymentSucceededEvent`** via `ApplicationEventPublisher` (drops dependency on `OrderService`!).',
      '- `OrderService` (or a dedicated listener) handles `@EventListener PaymentSucceededEvent`.',
    ].join('\n'),
    codeSnippet: `record PaymentSucceededEvent(Long orderId) {}

@Service
class PaymentService {
    private final ApplicationEventPublisher publisher;
    PaymentService(ApplicationEventPublisher publisher) { this.publisher = publisher; }

    void charge(Long orderId) {
        // charge gateway...
        publisher.publishEvent(new PaymentSucceededEvent(orderId)); // No OrderService dependency!
    }
}

@Component
class OrderPaymentListener {
    private final OrderRepository repo;
    OrderPaymentListener(OrderRepository repo) { this.repo = repo; }

    @EventListener
    void onPaid(PaymentSucceededEvent evt) { repo.markPaid(evt.orderId()); }
}`,
    rubric: [
      'Replaces reverse dependency with ApplicationEventPublisher + @EventListener',
    ],
  }),
  q({
    questionId: 'SB-CD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You upgraded from Spring Boot 2.5 to Spring Boot 3.2, and a legacy app that used to start fine now crashes with BeanCurrentlyInCreationException! Why?',
    hint: 'Spring Boot **2.6 changed the default** of **`spring.main.allow-circular-references`** from `true` → **`false`**!',
    mentalModel:
      'Your legacy app always had a setter/field cycle — Spring Boot 2.5 just quietly masked it using the 3-level cache. **Best action:** refactor the cycle out (don’t leave the flag turned on permanently!).',
    answerMarkdown: [
      '- **Cause:** Spring Boot 2.6+ flipped `spring.main.allow-circular-references` to **`false`** by default.',
      '- **Short-term unblock:** Set `spring.main.allow-circular-references=true`.',
      '- **Long-term fix:** Refactor the cycle (extract shared service / events) and remove the flag.',
    ].join('\n'),
    codeSnippet: `# Step 1: Unblock migration temporarily if needed:
spring.main.allow-circular-references=true
# Step 2: Refactor reported cycle -> delete this property!`,
    rubric: [
      'Identifies Spring Boot 2.6 default change to allow-circular-references=false',
    ],
  }),
  q({
    questionId: 'SB-CD-010',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You enabled allow-circular-references=true on a legacy @Async bean involved in a cycle, and Spring threw BeanCurrentlyInCreationException anyway ("injected raw version of bean")! Why?',
    hint: '**`@Async` creates its proxy inside a *different* `BeanPostProcessor` (`AsyncAnnotationBeanPostProcessor`)** that does **NOT** implement `SmartInstantiationAwareBeanPostProcessor.getEarlyBeanReference()` — so the L3 cache handed out the **raw un-proxied bean**, and then the final bean wrapped in an `@Async` proxy didn’t match!',
    mentalModel:
      'Famous real-world Spring trap! Standard `@Transactional` uses `AbstractAutoProxyCreator` (which supports early proxy creation via L3 `singletonFactories`), **but `@Async` does NOT!** So Spring detects that Bean B received the **raw object** while Bean A ended up being a **proxy** — and crashes loudly rather than letting half the app bypass `@Async`!',
    answerMarkdown: [
      '- **Cause:** `AsyncAnnotationBeanPostProcessor` does not participate in early L3 proxy creation — causing a **raw vs proxy mismatch**.',
      '- **Fix:** Break the cycle cleanly (extract service / events) or put **`@Lazy`** on the `@Async` bean injection point.',
    ].join('\n'),
    codeSnippet: `// Error message you'll see in production logs:
// "Bean with name 'emailService' has been injected into other beans in its raw version
//  as part of a circular reference, but has eventually been wrapped."
// Fix: put @Lazy on the injection site OR refactor the cycle cleanly!`,
    rubric: [
      'Explains raw-vs-proxy mismatch with @Async / AsyncAnnotationBeanPostProcessor',
    ],
  }),
  q({
    questionId: 'SB-CD-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A circular dependency exists between 3 beans: A → B → C → A. Where should you break it?',
    hint: 'Find the **smallest shared responsibility** (or the **reverse notification edge**) and extract a **clean shared bean `D`** or publish an **`ApplicationEvent`** so the graph becomes a **DAG**!',
    mentalModel:
      'You never need to rewrite all 3 classes — breaking **just ONE edge** turns a cycle into an acyclic graph! Look for the edge that feels “backwards” (like a lower-level service calling back up into an orchestrator) and invert it with an event or extract the shared helper.',
    answerMarkdown: [
      '- Break the single “backwards” edge (usually a lower-level service calling back up to a caller) using an **`ApplicationEvent`** or extracting a **shared bean `D`**.',
    ].join('\n'),
    codeSnippet: `// Before: A -> B -> C -> A  (cycle!)
// After:  A -> B -> C, and C publishes event listened by A  (acyclic DAG!)`,
    rubric: [
      'Explains breaking a single edge (backwards edge) turns cycle into DAG',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-CD-012',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which cache inside Spring’s DefaultSingletonBeanRegistry allows lazy early creation of an AOP proxy ONLY when a circular dependency occurs?',
    hint: 'Level 3 cache!',
    mentalModel:
      'Level 3 (**`singletonFactories`**) stores `ObjectFactory<?>` lambdas that call `getEarlyBeanReference()` only if another bean requests the in-creation bean early!',
    answerMarkdown: '**`singletonFactories`** (Level 3 cache).',
    codeSnippet: `// L1: singletonObjects      (fully initialized singletons)
// L2: earlySingletonObjects (early raw/proxied references)
// L3: singletonFactories    (ObjectFactory lambdas for early AOP proxies!)`,
    options: [
      { id: 'A', text: 'singletonObjects (L1)' },
      { id: 'B', text: 'earlySingletonObjects (L2)' },
      { id: 'C', text: 'singletonFactories (L3)' },
      { id: 'D', text: 'prototypeCache (L4)' },
    ],
    correctAnswers: ['C'],
    rubric: ['Identifies singletonFactories as L3 cache'],
    tags: ['Spring Core', '3-Level Cache', 'MCQ'],
  }),
  q({
    questionId: 'SB-CD-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which exception does Spring throw when it detects an unresolvable circular dependency?',
    hint: 'Bean currently in...?',
    mentalModel: 'Spring throws **`BeanCurrentlyInCreationException`**.',
    answerMarkdown: '**`BeanCurrentlyInCreationException`**.',
    codeSnippet: `// Thrown whenever A -> B -> A cannot be resolved at startup!`,
    options: [
      { id: 'A', text: 'StackOverflowError' },
      { id: 'B', text: 'BeanCurrentlyInCreationException' },
      { id: 'C', text: 'NoUniqueBeanDefinitionException' },
      { id: 'D', text: 'IllegalMonitorStateException' },
    ],
    correctAnswers: ['B'],
    rubric: ['Names BeanCurrentlyInCreationException'],
    tags: ['Spring Core', 'Circular Dependencies', 'MCQ'],
  }),
  q({
    questionId: 'SB-CD-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which scope’s circular dependency can NEVER be resolved by Spring’s 3-level cache, even with setter injection?',
    hint: 'Not cached by Spring!',
    mentalModel: '**`prototype`** beans are never stored in the 3-level cache, so circular prototype dependencies always fail.',
    answerMarkdown: '**`prototype`** scope.',
    codeSnippet: `// Prototype beans are NEVER cached -> cycle always throws BeanCurrentlyInCreationException!`,
    options: [
      { id: 'A', text: 'singleton' },
      { id: 'B', text: 'prototype' },
      { id: 'C', text: 'Both singleton and prototype' },
      { id: 'D', text: 'Neither' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows prototype cycles cannot be resolved by 3-level cache'],
    tags: ['Spring Core', 'Prototype', 'MCQ'],
  }),
  q({
    questionId: 'SB-CD-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the BEST long-term fix for a circular dependency between OrderService and PaymentService?',
    hint: 'Fix the design, don’t just hide the symptom!',
    mentalModel: 'Best long-term fix is **refactoring** (extracting shared logic into a third service or decoupling with `ApplicationEvent`s).',
    answerMarkdown: '**Refactor** by extracting shared logic into a third service or using Spring events (`ApplicationEventPublisher`).',
    codeSnippet: `// Best: refactor (DAG) or events
// Temporary workaround only: @Lazy on one constructor parameter`,
    options: [
      { id: 'A', text: 'Set spring.main.allow-circular-references=true permanently' },
      { id: 'B', text: 'Switch all services to field injection' },
      { id: 'C', text: 'Refactor by extracting shared logic into a third service or using events' },
      { id: 'D', text: 'Mark both classes @Primary' },
    ],
    correctAnswers: ['C'],
    rubric: ['Prioritizes refactoring/events over hiding the cycle'],
    tags: ['Spring Core', 'Circular Dependencies', 'MCQ'],
  }),
];
