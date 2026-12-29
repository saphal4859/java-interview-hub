import type { Question } from '../types.js';

const TS = '2026-12-29T12:45:00.000Z';
const BATCH = 'CJ-CLD-24';
const CONCEPT = 'core-java.jvm-garbage-collection.classloaders';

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
    trackId: 'core-java',
    groupName: 'JVM & Garbage Collection',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['JVM', 'ClassLoader'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const CLASSLOADER_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-CLD-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a ClassLoader in Java, and why is it required?',
    hint: 'A **runtime component of the JVM** that dynamically **locates, reads, and loads `.class` bytecode** into memory **on demand** — so the JVM never needs to know *where* classes live!',
    mentalModel:
      'Think of a **ClassLoader** as the JVM’s **dynamic plugin/bytecode importer**. Instead of loading every class in your JARs at startup, the JVM uses ClassLoaders to **fetch `.class` bytes lazily only when a class is first needed** — whether from the local disk, a nested Spring Boot fat JAR, a network URL, or generated dynamically in memory (like **Hibernate / Spring AOP proxies**!). That decouples the JVM from the filesystem and enables **security isolation, hot-reloading, and multi-app servers like Tomcat**!',
    answerMarkdown: [
      '- **What it is:** A subclass of `java.lang.ClassLoader` (except native Bootstrap) that transforms a binary class name (e.g., `com.app.Order`) into a live **`Class<?>`** object.',
      '- **Why required:**',
      '  1. **Dynamic, on-demand loading** (faster startup, lower memory).',
      '  2. **Source abstraction** (disk, JARs, nested Spring Boot JARs, network, generated proxy bytes).',
      '  3. **Namespace isolation** (separate WAR apps, plugins, OSGi).',
      '  4. **Security** (Parent Delegation protects core `java.*` classes).',
    ].join('\n'),
    codeSnippet: `// Every loaded class tracks WHICH ClassLoader brought it into the JVM:
ClassLoader appCl = OrderService.class.getClassLoader();
ClassLoader strCl = String.class.getClassLoader();

System.out.println("OrderService CL: " + appCl); // AppClassLoader
System.out.println("String CL:       " + strCl); // null (Bootstrap ClassLoader in C++!)`,
    rubric: ['Explains dynamic on-demand bytecode -> Class<?>', 'Lists filesystem decoupling, isolation, and security'],
    tags: ['ClassLoader', 'JVM', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-CLD-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does the ClassLoader mechanism work internally?',
    hint: 'Follow **`loadClass()`**: **(1) Check cache (`findLoadedClass`)** → **(2) Delegate UP to parent** → **(3) If parent can’t find it, call `findClass()` → `defineClass()`**!',
    mentalModel:
      'Every `loadClass(name)` call follows a super-clean **3-step algorithm**: **(1) Already loaded?** Check the ClassLoader’s internal cache via **`findLoadedClass(name)`** — if found, return that exact `Class<?>` immediately! **(2) Delegate up:** Ask the **parent ClassLoader** (`parent.loadClass(name)`), recursively climbing all the way up to **Bootstrap**! **(3) Load locally:** Only if *no* parent could find the class (Bootstrap returns `null` / parent throws `ClassNotFoundException`) does this ClassLoader call its own **`findClass(name)`** to read raw `.class` bytes and turn them into a live **`Class<?>`** via **`defineClass()`**!',
    answerMarkdown: [
      '1. **`findLoadedClass(name)`** → cached hit? Return immediately.',
      '2. **`parent.loadClass(name)`** (or Bootstrap if `parent == null`) → delegate upward first!',
      '3. **`findClass(name)`** → only if parent fails, fetch `.class` bytes and invoke **`defineClass()`** to materialize `Class<?>` inside Metaspace/Heap.',
      '- **3 core guarantees:** **Delegation**, **Visibility** (child sees parent, parent *cannot* see child), **Uniqueness** (loaded at most once per loader).',
    ].join('\n'),
    codeSnippet: `// Simplified OpenJDK ClassLoader.loadClass(String name, boolean resolve):
Class<?> c = findLoadedClass(name);             // Step 1: Check local cache
if (c == null) {
    try {
        if (parent != null) {
            c = parent.loadClass(name, false);  // Step 2: Delegate UP to parent first!
        } else {
            c = findBootstrapClassOrNull(name); // Top of chain: ask Bootstrap (C++)
        }
    } catch (ClassNotFoundException ignored) {}

    if (c == null) {
        c = findClass(name);                    // Step 3: Parent missed -> load bytes locally!
    }
}`,
    rubric: ['Traces findLoadedClass -> parent delegation -> findClass -> defineClass'],
    tags: ['ClassLoader', 'JVM', 'Internals'],
  }),
  q({
    questionId: 'CJ-CLD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the different types of built-in ClassLoaders in Java?',
    hint: '**3 built-in tiers:** **Bootstrap**, **Platform** *(renamed from Extension in Java 9!)*, and **Application (System)** — plus optional **custom `ClassLoader` subclasses**.',
    mentalModel:
      'Java ships with **three built-in ClassLoaders** organized in a strict parent-child chain: **(1) Bootstrap ClassLoader** (root, native C++ — loads `java.base`), **(2) Platform ClassLoader** (renamed from *Extension ClassLoader* in Java 9 — loads standard JDK platform modules like `java.sql` and `java.xml`), and **(3) Application / System ClassLoader** (loads your app code and dependencies from `-classpath`!). Frameworks like Tomcat and Spring Boot add **custom ClassLoaders** below Application.',
    answerMarkdown: [
      '1. **Bootstrap ClassLoader** — native C++ root (`getClassLoader()` returns `null`).',
      '2. **Platform ClassLoader** *(Extension ClassLoader prior to Java 9)* — loads standard non-core JDK modules.',
      '3. **Application (System) ClassLoader** — loads user classes & third-party JARs from classpath.',
      '4. *(Optional)* **Custom / Context ClassLoaders** — e.g., Tomcat `WebappClassLoader`, Spring Boot `LaunchedClassLoader`.',
    ].join('\n'),
    codeSnippet: `// Built-in ClassLoader hierarchy (child delegates UP to parent):
//
//   Bootstrap ClassLoader   (native C++, prints 'null' -> loads java.base)
//          ^
//   Platform ClassLoader    (Java 9+; renamed from Extension -> loads java.sql, java.xml)
//          ^
//   Application ClassLoader (loads your app classes + Maven/Gradle JARs on -classpath)
//          ^
//   Custom ClassLoaders     (Tomcat WAR isolation, Spring Boot fat JAR, plugins)`,
    rubric: ['Names all 3 built-in ClassLoaders + Java 9 rename + custom note'],
    tags: ['ClassLoader', 'JVM'],
  }),
  q({
    questionId: 'CJ-CLD-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Bootstrap, Platform, and Application ClassLoaders?',
    hint: 'Compare **implementation language, `getClassLoader()` output, parent, source location (Java 8 vs Java 9+ modules!), and example classes**!',
    mentalModel:
      'I put all three side-by-side cleanly: **Bootstrap** is written in native C/C++ (prints **`null`**), has *no* parent, and loads core JDK classes (`java.lang.String`, `java.util.HashMap`) from `java.base` (`rt.jar` pre-Java 9). **Platform** (Java 9+, replacing `Extension`’s `jre/lib/ext`) is written in Java, has Bootstrap as parent, and loads optional JDK modules like **`java.sql.Connection`** and **`java.xml`**. **Application** is written in Java, has Platform as parent, and loads everything on your **`-cp` / `-classpath`** (your Spring Boot code, Jackson, etc.).',
    answerMarkdown: [
      '| Trait | Bootstrap | Platform *(Extension pre-9)* | Application (System) |',
      '| :--- | :--- | :--- | :--- |',
      '| **Parent** | None (root) | Bootstrap | Platform |',
      '| **Written in** | **Native C/C++** | Java | Java |',
      '| **`getClassLoader()`** | **`null`** | `PlatformClassLoader` | `AppClassLoader` |',
      '| **Loads from** | `java.base` *(`rt.jar` pre-9)* | Platform JDK modules *(`ext/` pre-9)* | `-classpath` / `--module-path` |',
      '| **Example class** | `java.lang.String` | `java.sql.Driver` | `com.myapp.OrderService` |',
    ].join('\n'),
    codeSnippet: `// Live check of all 3 built-in tiers:
System.out.println("java.util.List:       " + List.class.getClassLoader());              // null (Bootstrap)
System.out.println("javax.sql.DataSource: " + javax.sql.DataSource.class.getClassLoader());// PlatformClassLoader
System.out.println("App class:            " + MyController.class.getClassLoader());      // AppClassLoader`,
    rubric: ['Accurate comparison of parent, impl, source, and examples across all 3'],
    tags: ['ClassLoader', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CLD-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Parent Delegation Model in Java?',
    hint: '**Delegate UP first, load locally ONLY as a last resort!** Note: parent is **composition (`getParent()`)**, NOT class inheritance (`extends`)!',
    mentalModel:
      'Under the **Parent Delegation Model**, whenever a ClassLoader receives a request to load class `X`, it **NEVER tries to load `X` right away** — it **first delegates the request straight up to its parent ClassLoader**, climbing all the way to **Bootstrap**. Only if every ancestor says “I don’t have `X`” does the original ClassLoader load `X` itself! *(Great nuance: “parent” is a **composition field `private final ClassLoader parent`**, NOT Java `extends` inheritance!)*',
    answerMarkdown: [
      '- **Flow:** `AppClassLoader` → asks `PlatformClassLoader` → asks `BootstrapClassLoader` → searches downward only on miss.',
      '- **Note:** Parent-child relationship uses **delegation (composition via `getParent()`)**, NOT `extends` inheritance!',
      '- **Exceptions that invert it:** **Tomcat `WebappClassLoader`** (child-first for WAR isolation), **JDBC / ServiceLoader** (uses Thread Context ClassLoader!).',
    ].join('\n'),
    codeSnippet: `// Requesting "java.lang.String" via AppClassLoader:
//   1. AppClassLoader delegates UP -> PlatformClassLoader
//   2. PlatformClassLoader delegates UP -> BootstrapClassLoader
//   3. Bootstrap finds the REAL java.lang.String in java.base and returns it!
// Result: a fake java/lang/String.class on your classpath is NEVER loaded!`,
    rubric: ['Explains upward-first delegation', 'Notes composition vs inheritance + Tomcat/TCCL exception'],
    tags: ['ClassLoader', 'ParentDelegation'],
  }),
  q({
    questionId: 'CJ-CLD-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why does Java follow the Parent Delegation Model?',
    hint: 'Two massive guarantees: **(1) Security** (cannot spoof **`java.lang.String`** / `Object`!) and **(2) Uniqueness / no duplicates** (core classes loaded **once**, so `Object` is the same type everywhere!).',
    mentalModel:
      'Java enforces Parent Delegation for **two critical reasons**: **(1) Security:** Suppose a malicious JAR puts a Trojan `java.lang.String` on your classpath. Because `AppClassLoader` delegates up to `Bootstrap` first, **the real JDK `java.lang.String` wins every time** — your app can’t be hijacked by fake core classes! **(2) Single canonical class identity (no duplicates):** Core classes like `java.lang.Object`, `String`, and `List` are loaded **exactly once** by Bootstrap — guaranteeing `String` in Module A and `String` in Module B are the **exact same `Class<?>`** (avoiding nasty `ClassCastException`s and wasted Metaspace!).',
    answerMarkdown: [
      '1. **Security & integrity:** Prevents classpath code from spoofing/replacing trusted `java.*` core classes (`String`, `SecurityManager`, `Object`).',
      '2. **Avoids duplicate loading:** Core classes load **once** in Bootstrap instead of once per child ClassLoader — saving Metaspace and ensuring consistent type identity (`ClassCastException`-free sharing!).',
    ].join('\n'),
    codeSnippet: `// Even if you create your own malicious package java.lang.String on classpath:
// Bootstrap loads the REAL java.lang.String first!
// (And defineClass() also explicitly blocks user loaders from defining "java.*" packages!)`,
    rubric: ['Covers security (anti-spoofing) and single canonical uniqueness'],
    tags: ['ClassLoader', 'ParentDelegation', 'Security'],
  }),
  q({
    questionId: 'CJ-CLD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when a class is loaded by a ClassLoader?',
    hint: 'Reads **binary `.class` bytes** → validates header (`0xCAFEBABE`) & bytecode → creates **internal JVM metadata in Metaspace** + **`java.lang.Class<?>` mirror object on the Heap**!',
    mentalModel:
      'When a ClassLoader locates a `.class` file (via `findClass()` → `defineClass()`), the JVM does four crisp things: **(1)** reads the raw bytes from disk/JAR/network; **(2)** parses the binary structure (checking the magic header **`0xCAFEBABE`**, Java version compatibility, constant pool, methods, and fields); **(3)** stores the runtime class blueprint (**Klass metadata, method bytecode, vtables**) inside **Metaspace** (native memory); and **(4)** creates a single **`java.lang.Class<?>`** reflection object on the **main Heap** pointing to that Metaspace metadata (so calling `MyClass.class` or `obj.getClass()` works in Java!).',
    answerMarkdown: [
      '1. Fetches raw bytecode bytes (`byte[]`) for the class name.',
      '2. Parses `.class` format (checks magic bytes **`0xCAFEBABE`**, major/minor class version).',
      '3. Stores **Klass metadata, constant pool & method bytecode** in **Metaspace**.',
      '4. Creates the **`java.lang.Class<?>`** object on the **Heap** (used by Reflection & holding `static` fields in Java 8+).',
    ].join('\n'),
    codeSnippet: `// Compare loadClass() (loading only) vs Class.forName() (loading + initializing):
ClassLoader cl = MyClass.class.getClassLoader();

// 1. loadClass() loads bytes ONLY — static {} blocks do NOT run yet!
Class<?> loadedOnly = cl.loadClass("com.app.LazyBean");

// 2. Class.forName() loads, links, AND initializes — runs static {} immediately!
Class<?> initialized = Class.forName("com.app.LazyBean");`,
    rubric: ['Covers byte fetch, Metaspace metadata, Heap Class<?> object, and loadClass vs Class.forName'],
    tags: ['ClassLoader', 'JVM', 'Internals'],
  }),
  q({
    questionId: 'CJ-CLD-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the three main phases of class loading: Loading, Linking, and Initialization?',
    hint: '**Loading** (read bytes → `Class<?>`) → **Linking** (**Verify → Prepare defaults → Resolve refs**) → **Initialization** (real `static` values + `static {}` blocks)!',
    mentalModel:
      'Every class goes through **Loading → Linking → Initialization**! **Loading** reads `.class` bytes and creates `Class<?>` on the Heap. **Linking** runs 3 sub-steps: **Verification** (safety check on bytecode), **Preparation** (allocates `static` fields with **default zero/null values** — *compile-time `static final` constants are already set here!*), and **Resolution** (replaces symbolic refs with direct memory addresses). **Initialization** finally executes your **real `static` assignments and `static { ... }` blocks** top-to-bottom under an internal JVM initialization lock so it runs **exactly once** across all threads!',
    answerMarkdown: [
      '1. **Loading:** Reads `.class` bytes → Metaspace + `Class<?>` object on Heap.',
      '2. **Linking:**',
      '   - **Verification:** Ensures valid, safe bytecode (no stack underflow, no illegal casts).',
      '   - **Preparation:** Allocates `static` variables to **default values** (`0`, `false`, `null`).',
      '   - **Resolution:** Resolves symbolic names to direct references (can happen lazily).',
      '3. **Initialization:** Runs actual `static` variable assignments and **`static {}`** blocks (superclass first, thread-safe!).',
    ].join('\n'),
    codeSnippet: `class Lifecycle {
    static int a = 5;                // Preparation: a = 0  |  Initialization: a = 5
    static final int B = 10;         // Compile-time constant -> inlined straight into callers!

    static {
        // Runs once (thread-safe) during Initialization:
        System.out.println("Initialized with a=" + a + ", B=" + B); // a=5, B=10
    }
}`,
    rubric: ['All 3 main phases + 3 Linking sub-steps + Preparation defaults vs Initialization values'],
    tags: ['ClassLoader', 'JVM'],
  }),
  q({
    questionId: 'CJ-CLD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `loadClass()` and `findClass()`?',
    hint: '**`loadClass()`** = public entry point implementing **Parent Delegation**; **`findClass()`** = `protected` hook you **override in Custom ClassLoaders** to fetch bytes *only after parent fails*!',
    mentalModel:
      'Think of **`loadClass()`** as the **Template Method** and **`findClass()`** as the **extension hook**! **`loadClass(name)`** checks the cache (`findLoadedClass`), delegates **upward to the parent**, and *only if the parent doesn’t have the class* calls **`findClass(name)`**. Since JDK 1.2, the official best practice when writing a Custom ClassLoader is to **override `findClass()` — NOT `loadClass()`** — so you automatically inherit Parent Delegation safely without breaking security!',
    answerMarkdown: [
      '| Aspect | `loadClass(String name)` | `findClass(String name)` |',
      '| :--- | :--- | :--- |',
      '| **Visibility** | `public` | `protected` |',
      '| **Handles Parent Delegation?** | **Yes** (`findLoadedClass` → `parent` → `findClass`) | **No** (called *only* when parent misses!) |',
      '| **Override in custom loader?** | **Only** if intentionally breaking delegation (e.g., child-first) | **YES — recommended default!** |',
    ].join('\n'),
    codeSnippet: `// Recommended Custom ClassLoader: override findClass() (preserves Parent Delegation!)
public class DiskClassLoader extends ClassLoader {
    @Override
    protected Class<?> findClass(String name) throws ClassNotFoundException {
        byte[] bytes = readBytesFromDisk(name);
        return defineClass(name, bytes, 0, bytes.length); // Converts bytes -> Class<?>!
    }
}`,
    rubric: ['Contrasts template method vs override hook + recommends overriding findClass()'],
    tags: ['ClassLoader', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CLD-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `defineClass()` method?',
    hint: '`protected final` method converting raw **`.class` `byte[]` bytecode** into a live **`java.lang.Class<?>`** instance inside the JVM!',
    mentalModel:
      '**`defineClass(String name, byte[] b, int off, int len)`** is the **`final` magic bridge** inside `java.lang.ClassLoader`! Your `findClass()` reads raw `.class` bytes from anywhere (disk, database, network, encrypted archive, or bytecode generator like ByteBuddy/CGLIB) — and **`defineClass()` hands those bytes to the JVM**, parses & validates them, and returns a genuine, usable **`Class<?>`** object! Because it’s `final`, subclasses cannot bypass JVM bytecode verification or spoof `java.*` packages.',
    answerMarkdown: [
      '- **Signature:** `protected final Class<?> defineClass(String name, byte[] b, int off, int len)`',
      '- **Role:** Turns raw `.class` `byte[]` into a live `Class<?>` object registered to *this* ClassLoader.',
      '- **Why `final`?** Prevents malicious subclasses from bypassing JVM security checks or defining `java.*` classes.',
    ].join('\n'),
    codeSnippet: `byte[] bytecode = Files.readAllBytes(classFilePath);
// Converts raw bytes -> live Class<?> owned by this ClassLoader:
Class<?> loaded = defineClass("com.plugins.MyPlugin", bytecode, 0, bytecode.length);`,
    rubric: ['Explains byte[] -> Class<?> conversion + why protected final'],
    tags: ['ClassLoader', 'API'],
  }),
  q({
    questionId: 'CJ-CLD-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a Custom ClassLoader, and when would you create one?',
    hint: 'A subclass of **`java.lang.ClassLoader`** overriding **`findClass()`** — used for **plugin architectures, hot-reloading, WAR isolation (Tomcat), encrypted `.class` files, or remote loading**!',
    mentalModel:
      'A **Custom ClassLoader** is simply a class you write extending **`java.lang.ClassLoader`** (usually overriding **`findClass()`** + calling **`defineClass()`**). In real backend engineering, you see them powering: **(1) Servlet containers (Tomcat/Jetty)** — isolating multiple `.war` apps in one JVM so App A can use Jackson 2.15 and App B can use Jackson 2.17 without crashing! **(2) Hot-reload dev tools** (Spring Boot DevTools restarts a RestartClassLoader in ~1 second!). **(3) Plugin engines** (loading/unloading JAR plugins dynamically without restarting the server). **(4) Loading from non-standard sources** (encrypted `.class` files, DB blobs, or network endpoints).',
    answerMarkdown: [
      '- **How:** Extend `java.lang.ClassLoader` → override `findClass()` → call `defineClass()`.',
      '- **Real-world use cases:**',
      '  1. **Multi-app isolation** (Tomcat `WebappClassLoader`, OSGi).',
      '  2. **Hot-reload / live restart** (Spring Boot DevTools, IDE debuggers).',
      '  3. **Plugin systems** (load & unload extensions dynamically).',
      '  4. **Encrypted / remote bytecode** (loading `.class` from encrypted files, DB, or HTTP).',
    ].join('\n'),
    codeSnippet: `// Practical shortcut for loading external JARs/dirs without writing custom byte reads:
URL pluginJar = Path.of("/opt/plugins/billing.jar").toUri().toURL();
try (URLClassLoader pluginLoader = new URLClassLoader(
        new URL[]{pluginJar},
        MyApp.class.getClassLoader())) {
    Class<?> plugin = pluginLoader.loadClass("com.plugins.BillingPlugin");
    System.out.println("Loaded plugin: " + plugin.getName());
} // Closes JAR file handles cleanly!`,
    rubric: ['Explains extending ClassLoader / URLClassLoader + concrete real-world uses'],
    tags: ['ClassLoader', 'Design'],
  }),
  q({
    questionId: 'CJ-CLD-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ClassNotFoundException` and `NoClassDefFoundError`?',
    hint: '**Checked `Exception`** (dynamic string-name load failed at runtime) vs **unchecked `Error` (`LinkageError`)** (existed at **compile time**, **missing OR failed static init at runtime!**).',
    mentalModel:
      'I nail this classic question in one table: **`ClassNotFoundException`** is a **checked `Exception`** thrown when your code *explicitly* tries to load a class by string name (`Class.forName("com.bad.Driver")` or `loadClass(...)`) and no ClassLoader can find it. **`NoClassDefFoundError`** is an **unchecked `Error`** thrown when a class **existed at compile time** (the compiler saw it!), **but is missing from the runtime classpath** — OR when that class’s **`static {}` initializer threw an exception on its very first load**, poisoning it for every subsequent reference!',
    answerMarkdown: [
      '| Aspect | `ClassNotFoundException` | `NoClassDefFoundError` |',
      '| :--- | :--- | :--- |',
      '| **Type** | **Checked `Exception`** | **Unchecked `Error`** (`LinkageError`) |',
      '| **Common trigger** | Dynamic load: `Class.forName()`, `loadClass()` | Compile-time dependency **missing at runtime**, or **failed `static {}` init earlier** |',
      '| **Typical cause** | Typo in class name or missing JDBC driver JAR | Dependency mismatch (`provided` scope), JAR deleted, prior `ExceptionInInitializerError` |',
    ].join('\n'),
    codeSnippet: `// 1. ClassNotFoundException (checked — compiler requires catch or throws):
try {
    Class.forName("com.example.DoesNotExist");
} catch (ClassNotFoundException e) {
    System.err.println("Dynamic class not found: " + e.getMessage());
}

// 2. NoClassDefFoundError (unchecked Error — LinkageError):
//    - Class existed at compile time, but JAR is missing at runtime!
//    - OR the class's static {} block threw an error earlier (poisoned)!`,
    rubric: ['Distinguishes Exception vs Error, dynamic load vs missing runtime dependency / poisoned static init'],
    tags: ['ClassLoader', 'Errors', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CLD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can the same class be loaded by two different ClassLoaders? What happens?',
    hint: '**YES!** In the JVM, class identity = **`(ClassLoader, fully-qualified class name)`** — they are treated as **two completely separate types**, and casting between them throws **`ClassCastException`**!',
    mentalModel:
      '**Yes!** Inside the JVM, a class is **NOT** uniquely identified by its name alone — its true identity is the **pair `(ClassLoader instance, fully-qualified class name)`**! So if `loaderA` and `loaderB` *each* define `com.app.User` independently (without delegating to a shared parent), the JVM creates **two distinct `Class<?>` objects**, **two separate sets of `static` fields**, and trying to cast an instance created by `loaderA` to `com.app.User` loaded by `loaderB` throws the infamous **`ClassCastException: class com.app.User cannot be cast to class com.app.User`**!',
    answerMarkdown: [
      '- **Allowed?** **Yes** (common in Tomcat WAR isolation & plugin containers!).',
      '- **Class identity rule:** **`(ClassLoader, FQCN)`** — *not* FQCN alone.',
      '- **Consequences:**',
      '  - Two separate `Class<?>` objects & **two separate `static` variable copies**.',
      '  - `instanceFromA instanceof ClassFromB` is **`false`**!',
      '  - Casting between them throws **`ClassCastException: com.app.User cannot be cast to com.app.User`**!',
    ].join('\n'),
    codeSnippet: `Class<?> userA = loaderA.loadClass("com.app.User");
Class<?> userB = loaderB.loadClass("com.app.User");

System.out.println(userA == userB); // false! Different ClassLoaders -> DIFFERENT types!
// Object objA = userA.getDeclaredConstructor().newInstance();
// userB.cast(objA); // Throws ClassCastException: User cannot be cast to User!`,
    rubric: ['States (ClassLoader, FQCN) identity rule + separate static state + ClassCastException'],
    tags: ['ClassLoader', 'JVM', 'Trap'],
  }),
  q({
    questionId: 'CJ-CLD-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between eager class loading and lazy class loading?',
    hint: '**Java uses LAZY loading by default** (loads on **first active use**!) — vs eager loading (pre-loading ahead of time, e.g., Spring Boot startup / `Class.forName()`!).',
    mentalModel:
      '**Lazy class loading** (Java’s **default!**) waits until the **exact moment a class is first referenced** (`new`, accessing a non-constant `static` field/method, or reflection) before loading it — keeping startup fast and memory low when apps ship hundreds of unused utility classes! **Eager loading** loads classes ahead of time (for instance, **Spring Boot** eagerly instantiates singleton beans at boot, or you call `Class.forName()` manually) — trading slightly slower startup to **fail fast at boot** and avoid first-request latency spikes in production!',
    answerMarkdown: [
      '| Aspect | Lazy Loading (JVM Default) | Eager Loading |',
      '| :--- | :--- | :--- |',
      '| **When loaded?** | On **first active reference** | Upfront at startup / init |',
      '| **Startup time** | **Faster** | Slower |',
      '| **Memory footprint** | **Lower** (skips unused classes) | Higher |',
      '| **Error discovery** | Delayed until code path runs | **Fail-fast at boot** |',
    ].join('\n'),
    codeSnippet: `// Note: referencing a compile-time static final primitive does NOT load/init the class!
class Constants {
    static final int MAX = 100; // Inlined at compile time!
    static { System.out.println("Loaded & Initialized!"); }
}
System.out.println(Constants.MAX); // Prints ONLY "100" — static block does NOT run!`,
    rubric: ['Contrasts lazy JVM default vs eager fail-fast + notes startup/memory trade-off'],
    tags: ['ClassLoader', 'JVM', 'Comparison'],
  }),
  q({
    questionId: 'CJ-CLD-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can we unload a class from the JVM? Under what conditions?',
    hint: '**YES — all 3 strict conditions must hold simultaneously:** **(1) zero live instances**, **(2) zero references to its `Class<?>` object**, AND **(3) its defining `ClassLoader` itself is unreachable** (so Bootstrap/App classes practically **never** unload!).',
    mentalModel:
      '**Yes, a class *can* be unloaded — during Garbage Collection — ONLY when all three conditions hold at the exact same time:** **(1)** zero live instances of the class exist anywhere on the Heap; **(2)** nothing holds a reference to its `java.lang.Class<?>` object (caches, reflection maps, thread locals); and **(3)** **the `ClassLoader` that loaded it is itself completely unreachable**! Because the **Bootstrap, Platform, and Application ClassLoaders stay alive for the entire lifetime of the JVM**, classes loaded by them are **practically never unloaded** — only classes loaded by a **discarded Custom ClassLoader** (like undeploying a Tomcat WAR or reloading a plugin!) can actually be unloaded!',
    answerMarkdown: [
      '**All 3 conditions required simultaneously:**',
      '1. Zero live **instances** of the class exist on the Heap.',
      '2. Zero references to the class’s **`java.lang.Class<?>`** object exist (not even in reflection caches or `ThreadLocal`s!).',
      '3. The **defining `ClassLoader` instance itself is unreachable** and eligible for GC.',
      '',
      '- **Practical result:** Classes loaded by Bootstrap/Platform/App stay loaded until JVM exit; only **Custom ClassLoader** classes can be unloaded cleanly.',
    ].join('\n'),
    codeSnippet: `// After closing & dropping ALL refs to pluginLoader, its classes & instances:
// pluginLoader = null;  // Only NOW can GC unload the plugin classes from Metaspace!`,
    rubric: ['Lists all 3 simultaneous conditions + notes App/Bootstrap classes stay until exit'],
    tags: ['ClassLoader', 'Metaspace', 'GC'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-CLD-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if you override the parent delegation mechanism in a Custom ClassLoader?',
    hint: 'You get **“child-first” loading** (how **Tomcat** isolates WAR libraries!) — **AND** list the risks: **`ClassCastException` on shared types** and **core `java.*` security check blocks**!',
    mentalModel:
      'Overriding **`loadClass()`** to check **yourself BEFORE delegating to the parent** creates a **child-first ClassLoader** — which is actually how **Apache Tomcat’s `WebappClassLoader`** lets two WAR apps bundle different versions of Jackson or Log4j inside the same JVM! Just watch out for the **two pitfalls**: **(1)** the JVM still **forbids any custom loader from defining `java.*` classes** (throws `SecurityException: Prohibited package name: java.lang`!), and **(2)** if a child loads its own copy of a shared interface (`com.api.Plugin`) that the parent *also* loaded, passing instances across the boundary throws **`ClassCastException` / `LinkageError`**!',
    answerMarkdown: [
      '- **Effect:** Switches from **parent-first** to **child-first** loading (always still check `findLoadedClass()` first & fall back to parent for `java.*`!).',
      '- **Real use:** **Tomcat `WebappClassLoader`** (per-app dependency isolation).',
      '- **Risks:**',
      '  - `ClassCastException` / `LinkageError` if parent & child both load the same shared interface.',
      '  - `SecurityException` if attempting to define `java.*` classes (JVM blocks it!).',
    ].join('\n'),
    codeSnippet: `// Child-first pattern (still ALWAYS delegates core java.* up to parent!):
@Override
protected Class<?> loadClass(String name, boolean resolve) throws ClassNotFoundException {
    Class<?> c = findLoadedClass(name);
    if (c == null) {
        if (name.startsWith("java.")) {
            c = getParent().loadClass(name);     // Never try to load java.* ourselves!
        } else {
            try { c = findClass(name); }         // Child FIRST!
            catch (ClassNotFoundException e) { c = super.loadClass(name, false); }
        }
    }
    if (resolve) resolveClass(c);
    return c;
}`,
    rubric: ['Explains child-first loading (Tomcat example) + ClassCastException & java.* SecurityException risks'],
    tags: ['ClassLoader', 'ParentDelegation', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CLD-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If a class is available in the classpath, but its dependency is missing at runtime, what error might occur?',
    hint: '**`NoClassDefFoundError`** (or **`NoSuchMethodError`** / **`IncompatibleClassChangeError`** if a *different version* of the dependency is on the classpath!).',
    mentalModel:
      'When your class `OrderService` loads cleanly **but references another class (`PaymentClient`) that isn’t present at runtime**, the JVM throws **`java.lang.NoClassDefFoundError: com/app/PaymentClient`** during linking or first execution! And I always mention the close cousin in Maven/Gradle dependency-hell debugging: if the dependency *IS* present **but an older/conflicting JAR version** won the classpath, you’ll see **`NoSuchMethodError`** or **`NoSuchFieldError`** instead!',
    answerMarkdown: [
      '- **Missing class at runtime:** **`NoClassDefFoundError`** (`LinkageError`).',
      '- **Wrong dependency version on classpath:** **`NoSuchMethodError` / `NoSuchFieldError`**.',
      '- **Debugging tip:** Run **`mvn dependency:tree`** or inspect `-verbose:class` to see which JAR loaded (or failed).',
    ].join('\n'),
    codeSnippet: `# Trace exact class loading & JAR sources at JVM startup:
java -verbose:class -jar app.jar | grep PaymentClient

# Check Maven dependency conflicts / 'provided' scope issues:
mvn dependency:tree -Dincludes=com.fasterxml.jackson.*`,
    codeLang: 'bash',
    rubric: ['Names NoClassDefFoundError (+ bonus NoSuchMethodError for version conflict)'],
    tags: ['ClassLoader', 'Errors', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CLD-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If two different ClassLoaders load a class with the same fully qualified name, will the JVM treat them as the same class?',
    hint: '**NO!** JVM class identity = **`(ClassLoader, FQCN)`** — `classA == classB` is **`false`**, `instanceof` is **`false`**, casting throws **`ClassCastException`**!',
    mentalModel:
      '**No — the JVM treats them as two completely unrelated classes!** A class’s runtime namespace is uniquely keyed by **`(defining ClassLoader, fully-qualified name)`**. Even if they came from the **exact same `.class` bytes on disk**, they get **separate `Class<?>` objects, separate `static` variables, and cannot be cast to one another** (`ClassCastException: Foo cannot be cast to Foo`). The only way two loaders share the *same* class is by delegating to a **common parent ClassLoader**!',
    answerMarkdown: [
      '- **Same class?** **No** (`classA.equals(classB)` is **`false`**).',
      '- **Symptom:** `ClassCastException: com.x.Foo cannot be cast to com.x.Foo`.',
      '- **Fix:** Place shared API/interface JARs in a **common parent ClassLoader** so both child loaders delegate to it.',
    ].join('\n'),
    codeSnippet: `// Always share interface contracts via a parent ClassLoader:
// [Parent CL: PluginInterface.class]
//     ^                       ^
// [Child A: PluginV1]    [Child B: PluginV2]  -> BOTH cast safely to PluginInterface!`,
    rubric: ['Answers No + (ClassLoader, FQCN) + common-parent fix'],
    tags: ['ClassLoader', 'JVM', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CLD-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you implement a Custom ClassLoader to load classes dynamically from an external location?',
    hint: 'Extend **`ClassLoader`**, override **`findClass(String name)`**, read `.class` bytes from the external path, and call **`defineClass()`** *(or simply use **`URLClassLoader`** for external JARs/dirs!)*.',
    mentalModel:
      'I show the clean **custom `ClassLoader`** subclass overriding **`findClass()`** (keeping Parent Delegation intact!) — mapping `com.plugin.Hello` → `<baseDir>/com/plugin/Hello.class`, reading bytes with `Files.readAllBytes()`, and calling **`defineClass(name, bytes, 0, bytes.length)`**. Then I mention the practical shortcut: for external JARs/folders in real Java apps, **`URLClassLoader`** (wrapped in `try-with-resources` so JAR file handles close cleanly!) handles all the ZIP/resource plumbing for you!',
    answerMarkdown: [
      '1. Extend `java.lang.ClassLoader` and accept the external directory `Path` + optional parent loader.',
      '2. Override **`findClass(String name)`** (NOT `loadClass()` — preserves Parent Delegation!).',
      '3. Convert binary name (`a.b.C`) → file path (`a/b/C.class`) and read `byte[]` via `Files.readAllBytes()`.',
      '4. Call **`defineClass(name, bytes, 0, bytes.length)`** and return the `Class<?>`.',
      '- **Security note:** Validate the resolved path stays inside `baseDir` (prevent path traversal `../../`)!',
    ].join('\n'),
    codeSnippet: `public class ExternalDirClassLoader extends ClassLoader {
    private final Path baseDir;

    public ExternalDirClassLoader(Path baseDir, ClassLoader parent) {
        super(parent);
        this.baseDir = baseDir.toAbsolutePath().normalize();
    }

    @Override
    protected Class<?> findClass(String name) throws ClassNotFoundException {
        Path classFile = baseDir.resolve(name.replace('.', '/') + ".class").normalize();
        if (!classFile.startsWith(baseDir)) { // Prevent path traversal!
            throw new ClassNotFoundException("Blocked path outside baseDir: " + name);
        }
        try {
            byte[] bytes = Files.readAllBytes(classFile);
            return defineClass(name, bytes, 0, bytes.length);
        } catch (IOException e) {
            throw new ClassNotFoundException("Failed loading class: " + name, e);
        }
    }
}`,
    rubric: ['Overrides findClass(), reads bytes, calls defineClass()', 'Notes URLClassLoader shortcut + path traversal check'],
    tags: ['ClassLoader', 'Scenario'],
  }),
  q({
    questionId: 'CJ-CLD-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If a web application is redeployed multiple times and its classes are not unloaded, what could be the possible cause of a memory leak?',
    hint: '**Classic `OutOfMemoryError: Metaspace` (formerly `PermGen`)!** Something in the **parent/JVM ClassLoader** still holds a **reference to the old `WebappClassLoader`** (unremoved **`ThreadLocal`**, **unregistered JDBC driver**, **unstopped background thread**, or **`static` listener cache**)!',
    mentalModel:
      'Every hot redeploy creates a **brand-new `WebappClassLoader`** and loads fresh copies of all your Spring/Hibernate classes into **Metaspace**. If even **ONE single reference** from outside the WAR keeps pointing back to the old `WebappClassLoader` (or *any* single `Class<?>` or object it loaded!), **NONE of those thousands of classes can be unloaded** — after 5–10 redeploys, the server crashes with **`OutOfMemoryError: Metaspace`**! The **top 4 real-world culprits** I name immediately: **(1) Unremoved `ThreadLocal` values** left sitting on Tomcat’s pooled worker threads; **(2) Unstopped background threads / `ExecutorService` / Timer** spawned by the app; **(3) JDBC drivers** registered in `DriverManager` (parent ClassLoader!) and never deregistered on shutdown; and **(4) Global `static` caches / JMX MBeans / shutdown hooks** holding app references!',
    answerMarkdown: [
      '- **Error symptom:** **`OutOfMemoryError: Metaspace`** (formerly `PermGen space`) after repeated redeploys.',
      '- **Root cause:** A **GC Root outside the WAR** keeps the old `WebappClassLoader` reachable!',
      '- **Top 4 culprits & fixes:**',
      '  1. **`ThreadLocal` leaks** on container thread pools → always call **`threadLocal.remove()` in a `finally` block**!',
      '  2. **Unstopped threads / `ExecutorService`** → call `executor.shutdown()` in `@PreDestroy` / `ServletContextListener.contextDestroyed()`.',
      '  3. **Registered JDBC drivers** (`DriverManager` lives in parent ClassLoader!) → deregister drivers on shutdown.',
      '  4. **Global listeners / MBeans / logging adapters** → unregister cleanly on context shutdown.',
    ].join('\n'),
    codeSnippet: `// Always clean up ThreadLocals, Executors, and JDBC drivers on shutdown!
// Otherwise, parent/container references keep the old WebappClassLoader pinned in Metaspace!
@PreDestroy
void onShutdown() {
    workerPool.shutdownNow();
    DriverManager.drivers().forEach(driver -> {
        try {
            DriverManager.deregisterDriver(driver);
        } catch (SQLException ignored) {}
    });
}`,
    rubric: ['Identifies OutOfMemoryError: Metaspace', 'Lists ThreadLocal, unstopped threads, JDBC DriverManager, and static listeners'],
    tags: ['ClassLoader', 'Metaspace', 'MemoryLeak', 'Production', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-CLD-021',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the **visibility rule** in Java’s ClassLoader hierarchy?',
    hint: 'Can `Bootstrap` see your `OrderService`, or can `AppClassLoader` see `java.lang.String`?',
    mentalModel:
      'Visibility flows **strictly upward (child → parent)**: classes loaded by **`AppClassLoader`** can freely see classes loaded by `Platform` and `Bootstrap` — **but a parent ClassLoader CANNOT see classes loaded by its children!**',
    answerMarkdown: 'A **child ClassLoader can see classes loaded by its parent**, but a **parent cannot see classes loaded by its child**.',
    codeSnippet: `// Visibility direction: App -> Platform -> Bootstrap (one-way UP only!)`,
    options: [
      { id: 'A', text: 'Parent can see child classes, but child cannot see parent classes' },
      { id: 'B', text: 'Child can see parent classes, but parent cannot see child classes' },
      { id: 'C', text: 'All ClassLoaders have full bidirectional visibility' },
      { id: 'D', text: 'Sibling ClassLoaders automatically share each other’s classes' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows one-way child-sees-parent visibility'],
    tags: ['ClassLoader', 'MCQ'],
  }),
  q({
    questionId: 'CJ-CLD-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'In **Java 9+**, what replaced Java 8’s **`Extension ClassLoader`** (`ExtClassLoader`)?',
    hint: 'Aligned with the **Java Module System (JPMS)**!',
    mentalModel:
      'Java 9 removed the `jre/lib/ext` directory mechanism and renamed/redesigned `Extension ClassLoader` into the **`Platform ClassLoader`**, loading non-core standard JDK modules like `java.sql` and `java.xml`.',
    answerMarkdown: '**`Platform ClassLoader`** (`jdk.internal.loader.ClassLoaders$PlatformClassLoader`).',
    codeSnippet: `// Java 8:  Bootstrap -> Extension -> Application
// Java 9+: Bootstrap -> Platform  -> Application`,
    options: [
      { id: 'A', text: '`Module ClassLoader`' },
      { id: 'B', text: '`Platform ClassLoader`' },
      { id: 'C', text: '`System ClassLoader`' },
      { id: 'D', text: '`Context ClassLoader`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows Java 9 Extension -> Platform rename'],
    tags: ['ClassLoader', 'Java9', 'MCQ'],
  }),
  q({
    questionId: 'CJ-CLD-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between **`Class.forName("com.app.Demo")`** and **`ClassLoader.loadClass("com.app.Demo")`**?',
    hint: 'Check whether **`static { ... }` blocks execute**!',
    mentalModel:
      '**`Class.forName(name)`** (1-arg overload) **loads, links, AND initializes** the class — executing its `static {}` blocks right away (that’s why legacy JDBC ran `Class.forName("com.mysql.cj.jdbc.Driver")` to trigger its static registration!). **`classLoader.loadClass(name)`** only **loads** the class (skipping initialization until first active use)!',
    answerMarkdown: '`Class.forName(name)` **runs `static {}` initialization immediately**; `loadClass(name)` **loads without initializing**.',
    codeSnippet: `Class.forName("com.app.Demo");                  // Loads + Links + runs static {}!
cl.loadClass("com.app.Demo");                   // Loads ONLY (static {} waits!)`,
    options: [
      { id: 'A', text: 'They behave identically' },
      { id: 'B', text: '`Class.forName(name)` initializes the class (runs `static {}`), while `loadClass(name)` skips initialization' },
      { id: 'C', text: '`loadClass(name)` initializes the class, while `Class.forName(name)` does not' },
      { id: 'D', text: '`Class.forName(name)` bypasses the Parent Delegation Model' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes initialization behavior of Class.forName vs loadClass'],
    tags: ['ClassLoader', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-CLD-024',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when a **Custom ClassLoader** calls `defineClass("java.lang.Fake", bytes, 0, bytes.length)`?',
    hint: 'Java hard-blocks user loaders from defining anything in **`java.*`**!',
    mentalModel:
      'Even if you completely break Parent Delegation inside `loadClass()`, OpenJDK’s `preDefineClass()` check inside `defineClass()` strictly rejects any package starting with **`"java."`** — throwing **`SecurityException: Prohibited package name: java.lang`**!',
    answerMarkdown: 'Throws **`SecurityException: Prohibited package name: java.lang`** — only the Bootstrap ClassLoader may define `java.*` classes.',
    codeSnippet: `// JVM preDefineClass() guard inside ClassLoader.defineClass():
// if (name != null && name.startsWith("java.")) throw new SecurityException(...);`,
    options: [
      { id: 'A', text: 'Overrides `java.lang.Fake` cleanly' },
      { id: 'B', text: 'Throws `SecurityException: Prohibited package name: java.lang`' },
      { id: 'C', text: 'Silently delegates to `AppClassLoader`' },
      { id: 'D', text: 'Throws `OutOfMemoryError: Metaspace`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows JVM blocks defining java.* in custom ClassLoaders'],
    tags: ['ClassLoader', 'Security', 'MCQ', 'Trap'],
  }),
];
