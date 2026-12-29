import type { Question } from '../types.js';

const TS = '2026-12-29T23:51:00.000Z';
const BATCH = 'SB-CB-16';
const CONCEPT = 'spring.spring-core.configuration-and-bean';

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
    tags: ['Spring Core', '@Configuration', '@Bean', 'CGLIB'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CONFIGURATION_BEAN_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-CB-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are @Configuration and @Bean in Spring, and when do you use them?',
    hint: '**`@Configuration`** marks a class as a **source of bean definitions**. **`@Bean`** marks a **factory method** whose return value is registered as a Spring-managed Bean — ideal for **third-party classes** or **custom construction logic**!',
    mentalModel:
      'Think of `@Configuration` as a **Java blueprint file** replacing old XML `<beans>` config, and each `@Bean` method as a `<bean>` tag! Spring calls each `@Bean` method once (for singletons), registers the returned object in `ApplicationContext`, and lets any class inject it via constructor injection!',
    answerMarkdown: [
      '- **`@Configuration`:** Declares a Java-based configuration class (meta-annotated with `@Component`).',
      '- **`@Bean`:** Marks a method whose **return value** is managed as a Spring Bean (default bean name = **method name**, default scope = **singleton**).',
      '- **Best used for:** Third-party library classes (`ObjectMapper`, `RestClient`, `S3Client`), conditional beans, or registering multiple configured instances of the same type.',
    ].join('\n'),
    codeSnippet: `@Configuration
class HttpConfig {
    @Bean // Bean name defaults to method name: "objectMapper"
    ObjectMapper objectMapper() {
        return new ObjectMapper().findAndRegisterModules();
    }

    @Bean // Parameters are auto-injected by Spring!
    ApiClient apiClient(ObjectMapper objectMapper) {
        return new ApiClient("https://api.example.com", objectMapper);
    }
}`,
    rubric: [
      'Explains @Configuration class + @Bean factory method',
      'Notes default bean name = method name and third-party class use case',
    ],
  }),
  q({
    questionId: 'SB-CB-002',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'What is the BIG internal difference between proxyBeanMethods = true (Full Mode) and proxyBeanMethods = false (Lite Mode)?',
    hint: '**Huge senior interview question!** With **`proxyBeanMethods = true` (default)**, Spring wraps the `@Configuration` class in a **CGLIB subclass proxy** so calling `beanA()` from `beanB()` returns the **SAME singleton bean!** With **`false` (Lite Mode)**, **no CGLIB proxy is created** — calling `beanA()` directly creates a **brand-new duplicate object!**',
    mentalModel:
      'Trace `serviceA()` calling `repo()` twice inside the same `@Configuration` class:\n- **`@Configuration` (`proxyBeanMethods = true`, Full Mode):** Spring generates a **CGLIB proxy** around `AppConfig`. When `serviceA()` calls `repo()`, the proxy **intercepts the call**, checks `singletonObjects`, and returns the **exact SAME singleton `repo` bean!**\n- **`@Configuration(proxyBeanMethods = false)` (Lite Mode — or `@Bean` inside `@Component`!):** **No CGLIB proxy!** Calling `repo()` directly runs the raw Java method and allocates a **NEW un-managed object** every time! *(Bonus: Lite Mode has faster startup & lower memory — Spring Boot auto-configs use `proxyBeanMethods = false` everywhere and pass dependencies as **method parameters** instead of calling `repo()` directly!)*',
    answerMarkdown: [
      '| Mode | Annotation | CGLIB Proxy? | Calling `beanA()` inside `beanB()` | Startup Cost |',
      '| --- | --- | --- | --- | --- |',
      '| **Full Mode** | `@Configuration` (`proxyBeanMethods = true`, default) | **Yes** | Intercepted → returns **same singleton bean** | Slightly slower |',
      '| **Lite Mode** | `@Configuration(proxyBeanMethods = false)` or `@Component` | **No** | Plain Java call → creates **new duplicate instance!** | **Faster** |',
    ].join('\n'),
    codeSnippet: `@Configuration(proxyBeanMethods = true) // Full Mode (default)
class FullConfig {
    @Bean Repo repo() { return new Repo(); }

    @Bean ServiceA serviceA() { return new ServiceA(repo()); } // Intercepted! SAME Repo singleton!
    @Bean ServiceB serviceB() { return new ServiceB(repo()); } // Intercepted! SAME Repo singleton!
}

@Configuration(proxyBeanMethods = false) // Lite Mode (faster startup — recommended!)
class LiteConfig {
    @Bean Repo repo() { return new Repo(); }

    // BEST PRACTICE: take Repo as a METHOD PARAMETER (never call repo() directly!)
    @Bean ServiceA serviceA(Repo repo) { return new ServiceA(repo); } // SAME singleton!
    @Bean ServiceB serviceB(Repo repo) { return new ServiceB(repo); } // SAME singleton!
}`,
    rubric: [
      'Explains CGLIB proxy interception in Full Mode vs plain Java call in Lite Mode',
      'Notes method-parameter injection best practice in Lite Mode',
    ],
  }),
  q({
    questionId: 'SB-CB-003',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Why must a @Configuration class (and its @Bean methods) NOT be declared `final` when proxyBeanMethods = true?',
    hint: '**Because CGLIB creates a *runtime subclass*** of your `@Configuration` class and overrides `@Bean` methods! In Java, **`final` classes cannot be subclassed** and **`final` methods cannot be overridden**!',
    mentalModel:
      'If you write `final class AppConfig` with default `proxyBeanMethods = true`, Spring crashes at startup with `BeanDefinitionParsingException` (*“A @Configuration class may not be final”*). Fix: remove `final` (or set `proxyBeanMethods = false` if you don’t call `@Bean` methods directly!).',
    answerMarkdown: [
      '- Full Mode (`proxyBeanMethods = true`) relies on **CGLIB subclass proxying**.',
      '- `final` classes cannot be subclassed and `final`/`private` methods cannot be overridden — causing startup failure.',
    ].join('\n'),
    codeSnippet: `// BROKEN with default proxyBeanMethods = true:
// @Configuration final class BadConfig { @Bean Repo repo() { return new Repo(); } }

// FIXED Option 1: remove final
@Configuration class GoodConfig { @Bean Repo repo() { return new Repo(); } }

// FIXED Option 2: disable CGLIB proxy (Lite Mode)
@Configuration(proxyBeanMethods = false) final class LiteFinalConfig {
    @Bean Repo repo() { return new Repo(); }
}`,
    rubric: [
      'Connects final restriction to CGLIB subclass overriding',
    ],
  }),
  q({
    questionId: 'SB-CB-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring determine the bean name for a @Bean method, and how can you give it multiple aliases?',
    hint: 'Default name = the **exact method name**! Override (or add aliases!) with **`@Bean("primaryName")`** or **`@Bean({"name1", "name2"})`**!',
    mentalModel:
      'Unlike `@Component` (which uses class name), `@Bean` uses the **method name** as its bean ID (`@Bean DataSource readDb()` → `"readDb"`). Pass an array `@Bean({"readDb", "analyticsDb"})` if you want multiple lookup names pointing to the exact same bean!',
    answerMarkdown: [
      '- **Default:** Exact **method name**.',
      '- **Custom name / aliases:** `@Bean("myName")` or `@Bean({"primaryAlias", "secondaryAlias"})`.',
    ].join('\n'),
    codeSnippet: `@Configuration
class DataSourceConfig {
    @Bean({"writerDb", "primaryDb"}) // First is bean name, rest are aliases!
    DataSource createWriter() {
        return DataSourceBuilder.create().build();
    }
}`,
    rubric: [
      'States method name default and alias array syntax',
    ],
  }),
  q({
    questionId: 'SB-CB-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between putting @Bean inside @Configuration vs inside a plain @Component?',
    hint: '`@Configuration` runs in **Full Mode (`proxyBeanMethods = true`)** by default (CGLIB-proxied inter-bean calls). A plain `@Component` runs **`@Bean` in Lite Mode** (**NO CGLIB proxy** — calling another `@Bean` method directly creates duplicates!).',
    mentalModel:
      'Spring *allows* `@Bean` inside `@Component`, **but without CGLIB interception**, calling `helperBean()` from inside another `@Bean` method creates a brand-new unmanaged object! Always prefer **`@Configuration`** for declaring beans (and pass dependencies as **method parameters**).',
    answerMarkdown: [
      '- **`@Configuration` (Full Mode):** Inter-bean method calls are CGLIB-intercepted → returns singleton.',
      '- **`@Component` (Lite Mode):** **No CGLIB proxy** → calling another `@Bean` method directly invokes plain Java (`new` object every time).',
    ].join('\n'),
    codeSnippet: `@Component // LITE MODE!
class LiteComponent {
    @Bean Repo repo() { return new Repo(); }
    @Bean ServiceA a() { return new ServiceA(repo()); } // NEW Repo #1! (BUG!)
    @Bean ServiceB b() { return new ServiceB(repo()); } // NEW Repo #2! (BUG!)
}`,
    rubric: [
      'Contrasts Full Mode CGLIB proxy vs Lite Mode plain Java call',
    ],
  }),
  q({
    questionId: 'SB-CB-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you combine @Bean with @Scope, @Lazy, @Primary, @Profile, and initMethod/destroyMethod?',
    hint: 'All Spring bean metadata annotations stack cleanly right on the **`@Bean` method**!',
    mentalModel:
      '`@Bean` methods support the entire Spring bean annotation toolbox — giving you full lifecycle, scope, profile, and fallback control directly on the factory method.',
    answerMarkdown: [
      '- `@Scope("prototype")` / `@RequestScope`',
      '- `@Lazy`, `@Primary`, `@Qualifier`, `@Profile("prod")`',
      '- `@Bean(initMethod = "start", destroyMethod = "close")`',
    ].join('\n'),
    codeSnippet: `@Configuration
class MessagingConfig {
    @Bean(initMethod = "connect", destroyMethod = "disconnect")
    @Profile("prod")
    @Primary
    BrokerClient brokerClient(@Value("\${broker.url}") String url) {
        return new BrokerClient(url);
    }
}`,
    rubric: [
      'Demonstrates stacking @Bean attributes and Spring metadata annotations',
    ],
  }),
  q({
    questionId: 'SB-CB-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of @Import in Spring @Configuration classes?',
    hint: 'Allows **explicitly importing** other `@Configuration` classes, regular `@Component` classes, or **`ImportSelector` / `ImportBeanDefinitionRegistrar`** **without relying on `@ComponentScan`**!',
    mentalModel:
      'Think of `@Import` as Java’s `import` for Spring beans! It is especially powerful for **modularizing configs**, **writing custom Spring Boot starters / `@Enable*` annotations**, and **loading classes outside your base package**!',
    answerMarkdown: [
      '- Explicitly imports `@Configuration` classes, regular bean classes, `ImportSelector`, or `ImportBeanDefinitionRegistrar`.',
      '- Core building block behind **`@EnableAsync`**, **`@EnableCaching`**, and **Spring Boot auto-configuration**.',
    ].join('\n'),
    codeSnippet: `@Configuration
@Import({SecurityConfig.class, RedisConfig.class})
class AppConfig {}`,
    rubric: [
      'Explains @Import purpose and mentions @Enable* / ImportSelector usage',
    ],
  }),
  q({
    questionId: 'SB-CB-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens if a @Bean method returns `null`?',
    hint: 'Spring registers a **`NullBean` placeholder** (it does **NOT** throw an exception right away!) — which can cause surprises if another bean tries to inject it!',
    mentalModel:
      'Rather than storing literal `null` in `ConcurrentHashMap` (which forbids nulls!), Spring wraps it in an internal **`NullBean`** placeholder. Trying to inject it as a required dependency fails with `NoSuchBeanDefinitionException` (use `Optional<T>` or `@ConditionalOn*` instead of returning `null`!).',
    answerMarkdown: [
      '- Spring registers an internal **`NullBean`** placeholder rather than crashing immediately.',
      '- **Best practice:** Avoid returning `null` from `@Bean` — use **`@ConditionalOnProperty` / `@Profile`** to skip registering the bean cleanly!',
    ].join('\n'),
    codeSnippet: `// AVOID returning null:
// @Bean Client client() { return enabled ? new Client() : null; }

// PREFER @ConditionalOnProperty so the bean is simply NOT registered when disabled:
@Bean
@ConditionalOnProperty(name = "client.enabled", havingValue = "true")
Client client() {
    return new Client();
}`,
    rubric: [
      'Mentions NullBean and recommends @ConditionalOn* instead of returning null',
    ],
  }),
  // Scenario-based (4)
  q({
    questionId: 'SB-CB-009',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You set proxyBeanMethods = false on your @Configuration class to speed up startup, and suddenly serviceA.repo != serviceB.repo! Why?',
    hint: 'Because **`proxyBeanMethods = false` disables the CGLIB proxy**, calling `repo()` directly executes the Java method twice (`new Repo()` × 2)! **Fix:** pass **`Repo repo` as a method parameter** to `serviceA(Repo repo)` and `serviceB(Repo repo)`!',
    mentalModel:
      'You get **both** worlds — Lite Mode’s fast startup **AND** shared singleton beans — simply by never calling `@Bean` methods directly from each other!',
    answerMarkdown: [
      '- **Cause:** Direct `repo()` method calls are no longer intercepted by CGLIB in Lite Mode.',
      '- **Fix:** Accept **`Repo repo` as a method parameter** in `serviceA(Repo repo)` and `serviceB(Repo repo)` — Spring injects the exact same singleton while keeping Lite Mode’s fast startup!',
    ].join('\n'),
    codeSnippet: `@Configuration(proxyBeanMethods = false)
class FastConfig {
    @Bean Repo repo() { return new Repo(); }
    @Bean ServiceA serviceA(Repo repo) { return new ServiceA(repo); } // Same singleton!
    @Bean ServiceB serviceB(Repo repo) { return new ServiceB(repo); } // Same singleton!
}`,
    rubric: [
      'Identifies missing CGLIB proxy and fixes via @Bean method parameters',
    ],
  }),
  q({
    questionId: 'SB-CB-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You need a default ObjectMapper bean in a shared library, BUT consuming microservices should be able to override it with their own custom ObjectMapper. How?',
    hint: 'Annotate the library’s `@Bean` method with **`@ConditionalOnMissingBean(ObjectMapper.class)`**!',
    mentalModel:
      'This is literally how **ALL Spring Boot auto-configurations work**: *"Provide a sensible default bean — unless the developer already defined their own!"*',
    answerMarkdown: [
      '- Use **`@ConditionalOnMissingBean(ObjectMapper.class)`** on the library’s `@Bean` method.',
      '- If the consuming app defines its own `ObjectMapper` bean, the library backs off automatically.',
    ].join('\n'),
    codeSnippet: `@Configuration
class SharedJsonAutoConfig {
    @Bean
    @ConditionalOnMissingBean(ObjectMapper.class) // Backs off if app defines its own!
    ObjectMapper defaultObjectMapper() {
        return new ObjectMapper().findAndRegisterModules();
    }
}`,
    rubric: [
      'Uses @ConditionalOnMissingBean for overrideable defaults',
    ],
  }),
  q({
    questionId: 'SB-CB-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You declared a `BeanFactoryPostProcessor` as a non-static `@Bean` method inside an `@Configuration` class and got a Spring warning/early-initialization bug! Why?',
    hint: 'A **`BeanFactoryPostProcessor` runs VERY early** (before `@Configuration` finishes instantiating!). Making the `@Bean` method **`static`** lets Spring call it **without instantiating the `@Configuration` class early**!',
    mentalModel:
      'If `myBfpp()` is non-static, Spring has to prematurely create the `@Configuration` class (and its `@Autowired` fields!) before `BeanFactoryPostProcessor`s have even finished resolving `${...}` placeholders! Marking it **`static @Bean`** avoids the entire lifecycle race!',
    answerMarkdown: [
      '- **Fix:** Declare `BeanFactoryPostProcessor` (and `BeanPostProcessor`) `@Bean` methods as **`static`** so Spring invokes them without prematurely instantiating the enclosing `@Configuration` class.',
    ].join('\n'),
    codeSnippet: `@Configuration
class InfraConfig {
    @Bean
    static BeanFactoryPostProcessor customBfpp() { // static avoids early config init!
        return bf -> System.out.println("Running BFPP safely!");
    }
}`,
    rubric: [
      'Explains static @Bean prevents premature @Configuration initialization',
    ],
  }),
  q({
    questionId: 'SB-CB-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Two @Configuration classes define a @Bean method with the exact same name `objectMapper`. What happens in Spring Boot 3?',
    hint: 'Since Spring Boot **2.1+**, **bean overriding is DISABLED by default** — startup fails with **`BeanDefinitionOverrideException`**!',
    mentalModel:
      'Spring Boot disabled silent bean overriding by default to prevent accidental production bugs where one config quietly overwrote another team’s bean!',
    answerMarkdown: [
      '- Startup **fails** with **`BeanDefinitionOverrideException`** (`spring.main.allow-bean-definition-overriding=false` is the default since Spring Boot 2.1).',
      '- **Fix:** Rename one bean, use `@Profile`/`@Conditional`, or use `@Primary` (avoid enabling global overriding except in special tests).',
    ].join('\n'),
    codeSnippet: `// Spring Boot 3 default:
// spring.main.allow-bean-definition-overriding=false
// -> Two @Bean methods named "objectMapper" throw BeanDefinitionOverrideException!`,
    rubric: [
      'Names BeanDefinitionOverrideException and Spring Boot 2.1+ default',
    ],
  }),
  // MCQs (4)
  q({
    questionId: 'SB-CB-013',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'In `@Configuration(proxyBeanMethods = false)`, calling `helperBean()` directly from two different `@Bean` methods in the same class produces:',
    hint: 'Is there a CGLIB proxy in Lite Mode?',
    mentalModel: 'Without CGLIB proxying, calling `helperBean()` directly executes the Java method twice — creating **2 separate instances**!',
    answerMarkdown: '**2 separate `HelperBean` instances** (no CGLIB interception in Lite Mode).',
    codeSnippet: `@Configuration(proxyBeanMethods = false)
class Lite {
    @Bean Helper h() { return new Helper(); }
    @Bean A a() { return new A(h()); } // Instance #1
    @Bean B b() { return new B(h()); } // Instance #2!
}`,
    options: [
      { id: 'A', text: 'The exact same singleton HelperBean instance' },
      { id: 'B', text: '2 separate HelperBean instances' },
      { id: 'C', text: 'Throws BeanCreationException at startup' },
      { id: 'D', text: 'Injects null into the second bean' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Lite Mode creates separate instances on direct method calls'],
    tags: ['Spring Core', 'Configuration', 'proxyBeanMethods', 'MCQ'],
  }),
  q({
    questionId: 'SB-CB-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does Spring Boot forbid declaring `@Configuration class AppConfig` as `final` when `proxyBeanMethods = true`?',
    hint: 'How does Spring create the proxy for `@Configuration`?',
    mentalModel: 'Spring uses **CGLIB subclass proxying**, and Java forbids subclassing a `final` class!',
    answerMarkdown: 'Because **CGLIB cannot subclass a `final` class**.',
    codeSnippet: `// CGLIB generates: class AppConfig$$SpringCGLIB$$0 extends AppConfig
// Impossible if AppConfig is final!`,
    options: [
      { id: 'A', text: 'Because Spring uses JDK dynamic proxies requiring interfaces' },
      { id: 'B', text: 'Because CGLIB cannot subclass a final class' },
      { id: 'C', text: 'Because @Bean methods must be static' },
      { id: 'D', text: 'Because Java annotations cannot be placed on final classes' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows CGLIB subclassing cannot extend final classes'],
    tags: ['Spring Core', 'CGLIB', 'Configuration', 'MCQ'],
  }),
  q({
    questionId: 'SB-CB-015',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the default bean name for `@Bean public RestClient paymentClient() { ... }`?',
    hint: 'Method name vs return type!',
    mentalModel: 'For `@Bean`, the default bean name is the exact **method name**: **`"paymentClient"`**.',
    answerMarkdown: '**`"paymentClient"`** (the method name).',
    codeSnippet: `@Bean
public RestClient paymentClient() { return RestClient.create(); }
// Registered under bean name: "paymentClient"`,
    options: [
      { id: 'A', text: 'restClient' },
      { id: 'B', text: 'paymentClient' },
      { id: 'C', text: 'RestClient' },
      { id: 'D', text: 'createPaymentClient' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows @Bean default name is the method name'],
    tags: ['Spring Core', '@Bean', 'MCQ'],
  }),
  q({
    questionId: 'SB-CB-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens by default in Spring Boot 3 if two @Bean methods across two @Configuration classes share the exact same bean name?',
    hint: 'Default value of `spring.main.allow-bean-definition-overriding`!',
    mentalModel: 'Spring Boot 2.1+ sets `allow-bean-definition-overriding=false`, so it throws **`BeanDefinitionOverrideException`**.',
    answerMarkdown: 'Startup fails with **`BeanDefinitionOverrideException`**.',
    codeSnippet: `// Fails fast instead of silently overwriting another bean!`,
    options: [
      { id: 'A', text: 'Silently keeps the last bean defined' },
      { id: 'B', text: 'Throws BeanDefinitionOverrideException' },
      { id: 'C', text: 'Merges both beans into a List' },
      { id: 'D', text: 'Marks both as @Primary' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows BeanDefinitionOverrideException default'],
    tags: ['Spring Boot', 'Bean', 'MCQ'],
  }),
];
