import type { Question } from '../types.js';

const TS = '2026-12-29T12:15:00.000Z';
const BATCH = 'CJ-JVM-24';
const CONCEPT = 'core-java.jvm-garbage-collection.jvm-architecture';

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
    tags: ['JVM', 'Architecture'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const JVM_ARCHITECTURE_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-JVM-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the JVM, and why is it required in Java?',
    hint: 'Abstract **runtime execution engine** translating portable **`.class` bytecode** into **OS/CPU-specific machine code** + managing memory, GC, and security!',
    mentalModel:
      'Think of the **JVM (Java Virtual Machine)** as a **virtual computer sitting between your Java bytecode and the real operating system/hardware**. You compile `.java` source code *once* into platform-neutral **`.class` bytecode**. Without the JVM, your CPU wouldn’t understand bytecode at all! The JVM is required for **four major jobs**: **(1) Loading & verifying** bytecode safely, **(2) Executing it** (via Interpreter + JIT Compiler into native CPU instructions), **(3) Automatic memory management & Garbage Collection** (so you don’t manually `malloc`/`free`), and **(4) Portability** (“Write Once, Run Anywhere” — each OS gets its own JVM implementation!).',
    answerMarkdown: [
      '- **What it is:** A specification (implemented by **HotSpot**, OpenJ9, GraalVM) that executes Java bytecode.',
      '- **4 core responsibilities:**',
      '  1. **Class Loading & Bytecode Verification** (prevents malformed/unsafe bytecode).',
      '  2. **Execution** (Interpreter + JIT Compiler → native CPU instructions).',
      '  3. **Memory Management & Garbage Collection** (automatic heap lifecycle).',
      '  4. **Platform Abstraction** (same `.class` runs on Linux, Windows, macOS).',
    ].join('\n'),
    codeSnippet: `// Compilation & execution pipeline:
// App.java  --[javac]-->  App.class (bytecode, platform-independent)
// App.class --[JVM]---->  Native CPU instructions (OS/architecture-specific)

// Check which JVM implementation is running right now:
System.out.println(System.getProperty("java.vm.name"));    // OpenJDK 64-Bit Server VM (HotSpot)
System.out.println(System.getProperty("java.version"));    // 21`,
    rubric: ['Explains bytecode-to-native translation', 'Covers class loading, GC, security, and portability'],
    tags: ['JVM', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-JVM-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the major components of JVM architecture?',
    hint: 'Always map the **5 exact pillars** in flow order: **1. Class Loader Subsystem → 2. Runtime Data Areas → 3. Execution Engine → 4. JNI → 5. Native Method Libraries**!',
    mentalModel:
      'I sketch JVM architecture left-to-right in **5 clean blocks**: **(1) Class Loader Subsystem** — loads, links, and initializes `.class` files. **(2) Runtime Data Areas (Memory)** — split into **shared** (`Heap`, `Method Area / Metaspace`) and **per-thread** (`JVM Stack`, `PC Register`, `Native Method Stack`). **(3) Execution Engine** — runs the bytecode using the **Interpreter**, **JIT Compiler**, and **Garbage Collector**. **(4) JNI (Java Native Interface)** — bridges Java calls down to C/C++ native code. **(5) Native Method Libraries** — the actual OS/C/C++ `.dll`/`.so` libraries (file I/O, sockets, OS threads).',
    answerMarkdown: [
      '1. **Class Loader Subsystem:** Loading (Bootstrap → Platform → Application), Linking (Verify, Prepare, Resolve), Initialization.',
      '2. **Runtime Data Areas:**',
      '   - *Shared across threads:* **Heap**, **Method Area (Metaspace)**.',
      '   - *Private per thread:* **JVM Stack**, **PC Register**, **Native Method Stack**.',
      '3. **Execution Engine:** **Interpreter**, **JIT Compiler** (C1/C2), **Garbage Collector**.',
      '4. **Java Native Interface (JNI):** Bridge to native C/C++ code.',
      '5. **Native Method Libraries:** Platform-specific `.so` / `.dll` / `.dylib` libraries.',
    ].join('\n'),
    codeSnippet: `// JVM Architecture at a glance:
//  [.class files]
//         |
//         v
//  [1. Class Loader Subsystem]  (Loading -> Linking -> Initialization)
//         |
//         v
//  [2. Runtime Data Areas]      (Shared: Heap, Metaspace | Per-Thread: Stack, PC, Native Stack)
//         |
//         v
//  [3. Execution Engine]        (Interpreter + JIT Compiler + Garbage Collector)
//         |
//         v
//  [4. JNI] <---> [5. Native Method Libraries (.so / .dll)]`,
    rubric: ['Names all 5 major components', 'Separates shared vs per-thread memory areas'],
    tags: ['JVM', 'Architecture'],
  }),
  q({
    questionId: 'CJ-JVM-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Class Loader Subsystem, and how does it work?',
    hint: 'Loads `.class` bytecode **lazily on demand** using the **Parent Delegation Model** (Application → Platform → Bootstrap)!',
    mentalModel:
      'The **Class Loader Subsystem** brings `.class` bytecode into the JVM’s **Method Area / Metaspace** **lazily — only when a class is first referenced**, not all JARs at startup! It works using the **Parent Delegation Model**: when your app needs `java.lang.String`, the **Application ClassLoader** doesn’t load it immediately — it **delegates up** to the **Platform ClassLoader**, which delegates up to the **Bootstrap ClassLoader**. Bootstrap finds and loads `java.lang.String` from the core JDK modules first! That **prevents spoofing core classes** (nobody can slip a fake `java.lang.String` into the classpath!). Only if the parent *cannot* find the class does the child try to load it — throwing `ClassNotFoundException` if none succeed.',
    answerMarkdown: [
      '- **Lazy loading:** Classes load only on first active use (e.g., `new`, static field/method access, `Class.forName`).',
      '- **3 principles of class loading:**',
      '  1. **Delegation:** Child asks parent **first** (protects core `java.*` classes from spoofing!).',
      '  2. **Visibility:** Child can see parent-loaded classes; **parent cannot see child-loaded classes**.',
      '  3. **Uniqueness:** A class is loaded **at most once** by the same ClassLoader.',
    ].join('\n'),
    codeSnippet: `// Inspect the Parent Delegation chain live at runtime:
ClassLoader app = JVMArchitecture.class.getClassLoader();
ClassLoader platform = app.getParent();
ClassLoader bootstrap = platform.getParent(); // Implemented in native C++ -> prints null!

System.out.println("App:       " + app);       // jdk.internal.loader.ClassLoaders$AppClassLoader
System.out.println("Platform:  " + platform);  // jdk.internal.loader.ClassLoaders$PlatformClassLoader
System.out.println("Bootstrap: " + bootstrap); // null
System.out.println("String CL: " + String.class.getClassLoader()); // null (Bootstrap!)`,
    rubric: ['Explains lazy loading + Parent Delegation Model', 'Covers security benefit (prevents spoofing java.lang.String)'],
    tags: ['JVM', 'ClassLoader'],
  }),
  q({
    questionId: 'CJ-JVM-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What are the different phases of class loading in Java?',
    hint: '3 main phases — **`Loading` → `Linking` (`Verification` → `Preparation` → `Resolution`) → `Initialization`**!',
    mentalModel:
      'Every class goes through **3 major phases (5 total sub-steps)**: **(1) Loading:** reads `.class` binary bytes into Metaspace and creates its **`java.lang.Class<?>`** object on the Heap. **(2) Linking** has 3 sub-steps: **Verification** (byte-code verifier confirms stack safety & no illegal casts), **Preparation** (allocates memory for `static` fields and sets them to **default zero values** — `0`, `false`, `null`, NOT your assigned values yet!), and **Resolution** (replaces symbolic references in the constant pool with direct memory pointers). **(3) Initialization:** finally assigns your **real `static` field values** and executes **`static { ... }` blocks** top-to-bottom!',
    answerMarkdown: [
      '1. **Loading:** Finds `.class` bytes, loads metadata into **Metaspace**, creates `Class<?>` object on the **Heap**.',
      '2. **Linking:**',
      '   - **Verification:** Bytecode verifier guarantees type safety & JVM security.',
      '   - **Preparation:** Allocates `static` fields and initializes them to **default values** (`0`, `false`, `null`).',
      '   - **Resolution:** Replaces symbolic references with direct references *(may happen lazily)* .',
      '3. **Initialization:** Sets actual `static` initializers and runs **`static { ... }`** blocks in source order (parent class initializes first!).',
    ].join('\n'),
    codeSnippet: `class Config {
    // Preparation phase:   count = 0   (default zero value!)
    // Initialization phase: count = 42 (assigned value!) -> then static block runs!
    static int count = 42;
    static final String ENV = "PROD"; // Compile-time constant — inlined into callers!

    static {
        System.out.println("Static block runs during Initialization: count=" + count);
    }
}`,
    rubric: ['Names Loading -> Linking (Verify, Prepare, Resolve) -> Initialization', 'Highlights Preparation = default 0/null vs Initialization = real values'],
    tags: ['JVM', 'ClassLoader', 'Internals'],
  }),
  q({
    questionId: 'CJ-JVM-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Loading, Linking, and Initialization?',
    hint: 'Contrast **what enters memory** (`Loading`), **when it’s verified & zero-allocated** (`Linking`), and **when user `static` code actually executes** (`Initialization`)!',
    mentalModel:
      'Clean one-line mental hooks for each: **`Loading`** *reads* the `.class` file and creates the `Class<?>` blueprint. **`Linking`** *validates and wires* it — verifying bytecode integrity, allocating `static` fields with **default values (`0`/`null`)**, and resolving symbolic references. **`Initialization`** *executes* your actual `static` field assignments and `static { ... }` blocks — and is **thread-safe** (JVM locks class initialization so `static` blocks run **exactly once** across all threads!).',
    answerMarkdown: [
      '| Phase | Primary Job | Static Field State | Possible Error |',
      '| :--- | :--- | :--- | :--- |',
      '| **Loading** | Read `.class` bytes into Metaspace; create `Class<?>` on Heap | Not allocated yet | `ClassNotFoundException` / `NoClassDefFoundError` |',
      '| **Linking** *(Verify, Prepare, Resolve)* | Bytecode safety, allocate `static` vars, resolve refs | **Default values** (`0`, `false`, `null`) | `VerifyError` / `LinkageError` |',
      '| **Initialization** | Run `static` assignments & `static {}` blocks (thread-safe, once!) | **Real declared values** | `ExceptionInInitializerError` |',
    ].join('\n'),
    codeSnippet: `// Classic Preparation vs Initialization distinction:
class PrepInitDemo {
    // Preparation phase:    x = 0, ready = false  (default zero values!)
    // Initialization phase: x = 10, ready = true  (real assigned values!)
    static int x = 10;
    static boolean ready = true;

    static {
        // Runs during Initialization AFTER assignments above:
        System.out.println("x=" + x + ", ready=" + ready); // x=10, ready=true
    }
}`,
    rubric: ['Distinguishes static field state and error types across all 3 phases'],
    tags: ['JVM', 'ClassLoader', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JVM-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Bootstrap, Platform, and Application ClassLoaders?',
    hint: 'Note **`Extension ClassLoader` (Java 8) was renamed to `Platform ClassLoader` in Java 9+!** Show the exact **3-tier hierarchy** (plus **custom ClassLoaders** like Tomcat/Spring Boot!).',
    mentalModel:
      'Java’s built-in class loaders form a **3-tier hierarchy**: **(1) Bootstrap ClassLoader (top):** written in **native C/C++** (so `getClassLoader()` returns **`null`** in Java!) — loads core JDK modules (`java.base`, `java.lang.String`, `java.util.*`). **(2) Platform ClassLoader** *(called **Extension ClassLoader** before Java 9!)* — loads standard non-core JDK modules (`java.sql`, `java.xml`, `jdk.*`). **(3) Application / System ClassLoader** — loads your own compiled classes and dependencies from `-classpath` / `--module-path`. *(Bonus: frameworks like **Tomcat** and **Spring Boot DevTools** add **custom `ClassLoader`s** underneath to isolate WAR apps or hot-reload classes!)*',
    answerMarkdown: [
      '| ClassLoader | Parent | Implemented In | Loads What? |',
      '| :--- | :--- | :--- | :--- |',
      '| **Bootstrap** | *(none — root)* | Native C++ (`null` in Java) | Core JDK (`java.base`: `java.lang`, `java.util`, `java.io`) |',
      '| **Platform** *(Extension pre-Java 9)* | Bootstrap | Java | Standard platform modules (`java.sql`, `java.xml`, `java.net.http`) |',
      '| **Application (System)** | Platform | Java | Your app classes & Maven/Gradle JARs on classpath |',
      '| **Custom** *(optional)* | Application | Java | Plugin systems, Tomcat WAR isolation, Spring Boot `LaunchedClassLoader` |',
    ].join('\n'),
    codeSnippet: `// Each built-in ClassLoader tier is responsible for a different module/classpath scope:
System.out.println(Object.class.getClassLoader());              // null (Bootstrap -> java.base)
System.out.println(java.sql.Connection.class.getClassLoader()); // PlatformClassLoader (java.sql)
System.out.println(MyApp.class.getClassLoader());               // AppClassLoader (-classpath)`,
    rubric: ['Names all 3 tiers + Java 9 Extension->Platform rename + Bootstrap returns null'],
    tags: ['JVM', 'ClassLoader'],
  }),
  q({
    questionId: 'CJ-JVM-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Runtime Data Area in JVM?',
    hint: 'JVM’s **5 memory regions** split strictly into **2 shared** (`Heap`, `Method Area/Metaspace`) and **3 thread-private** (`JVM Stack`, `PC Register`, `Native Method Stack`)!',
    mentalModel:
      'Whenever interviewers ask about the **Runtime Data Area**, I *immediately* split it by **thread visibility** — because that explains *everything* about concurrency bugs and `OutOfMemoryError` vs `StackOverflowError`! **Shared by ALL threads (where GC and race conditions live):** **(1) Heap** (all objects, arrays, String Pool) and **(2) Method Area / Metaspace** (class metadata, bytecode, static references). **Private to EACH thread (created when thread starts, destroyed when thread exits — inherently thread-safe!):** **(3) JVM Stack** (method call frames & local vars), **(4) PC Register** (next bytecode instruction address), and **(5) Native Method Stack** (C/C++ JNI calls).',
    answerMarkdown: [
      '- **Shared (All Threads):**',
      '  - **Heap** → Objects, instance fields, arrays, String Pool *(GC target; `OutOfMemoryError: Java heap space`)*.',
      '  - **Method Area (Metaspace)** → Class metadata, method bytecode, runtime constant pool *(native RAM in Java 8+; `OutOfMemoryError: Metaspace`)*.',
      '- **Per-Thread (Private):**',
      '  - **JVM Stack** → Stack frames (locals, operand stack, return addr) *(`StackOverflowError`)*.',
      '  - **PC Register** → Address of current bytecode instruction.',
      '  - **Native Method Stack** → Frames for native C/C++ methods via JNI.',
    ].join('\n'),
    codeSnippet: `// Quick JVM Runtime Data Area ownership map:
//
//   Thread 1 (PRIVATE): [ PC Register | JVM Stack | Native Method Stack ] --\
//                                                                            +--> SHARED:
//   Thread 2 (PRIVATE): [ PC Register | JVM Stack | Native Method Stack ] --/     [ Heap | Metaspace ]
//
// Key rule:
//   - Stack / PC / Native Stack = thread-private (inherently thread-safe!)
//   - Heap / Metaspace          = shared across ALL threads (needs sync + GC!)`,
    rubric: ['Accurately groups 2 shared vs 3 per-thread areas + error types'],
    tags: ['JVM', 'Memory'],
  }),
  q({
    questionId: 'CJ-JVM-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are Heap Memory and Stack Memory, and how are they different?',
    hint: 'Compare **what’s stored, thread-sharing, lifetime, size/speed, GC, JVM flags (`-Xmx` vs `-Xss`), and error type (`OutOfMemoryError` vs `StackOverflowError`)**!',
    mentalModel:
      'Think of **Stack** as a **tiny, blazing-fast LIFO scratchpad private to each thread** holding method call frames, primitive local variables, and *references* (pointers) to objects. When a method returns, its frame pops instantly — zero Garbage Collection needed! Think of **Heap** as a **large shared warehouse** holding all actual **objects, arrays, and instance fields**, managed by the **Garbage Collector**. Running out of Stack (e.g., infinite recursion) throws **`StackOverflowError`**; filling up Heap (e.g., leaking objects in a static `Map`) throws **`OutOfMemoryError: Java heap space`**!',
    answerMarkdown: [
      '| Aspect | Heap Memory | Stack Memory |',
      '| :--- | :--- | :--- |',
      '| **Stores** | Objects, arrays, instance fields, String Pool | Method frames, local primitives, object **references** |',
      '| **Visibility** | **Shared** across all threads | **Private** per thread |',
      '| **Lifetime** | Until unreachable & GC collects | LIFO — popped instantly on method return |',
      '| **Speed** | Slower (allocation + GC overhead) | **Fastest** (simple pointer bump) |',
      '| **Size tuning** | `-Xms` (initial), `-Xmx` (max) | `-Xss` (per-thread stack size, ~1 MB default) |',
      '| **Error when full** | **`OutOfMemoryError: Java heap space`** | **`StackOverflowError`** |',
    ].join('\n'),
    codeSnippet: `void calculate() {
    int count = 5;              // Primitive '5' stored directly inside STACK frame
    User u = new User("Asha");  // Reference 'u' on STACK  --->  User object on HEAP!
}
// When calculate() returns:
//   1. Its Stack frame ('count' & 'u') pops INSTANTLY (zero GC needed!)
//   2. The User object on the Heap now has no reachable reference -> GC-eligible!`,
    rubric: ['Compares contents, thread-sharing, lifetime, flags (-Xmx/-Xss), and OOM vs StackOverflow'],
    tags: ['JVM', 'Memory', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JVM-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Method Area in JVM?',
    hint: 'Logical **JVM Specification** memory area shared across all threads storing **class metadata, runtime constant pool, method bytecode, and static structure** (implemented as **Metaspace** in Java 8+!).',
    mentalModel:
      'The **Method Area** is a **logical, shared memory region defined by the JVM Specification** that stores the *blueprint* of every loaded class: **class name, superclass, modifiers, field/method signatures, bytecode instructions, and the runtime constant pool**! Remember the key distinction: *“Method Area” is the **spec name**;* in HotSpot Java 7 it was implemented as **PermGen** (fixed inside the JVM heap), and in **Java 8+** it was replaced by **Metaspace** (living in native OS memory!).',
    answerMarkdown: [
      '- **Shared across all threads** (populated during class loading).',
      '- **Stores:** Class structure, runtime constant pool, field & method metadata, bytecode instructions.',
      '- **Note on `static` variables:** Since **Java 8**, actual `static` object references and `static` variables live on the **Heap** (inside the `java.lang.Class<?>` object!), *not* in Metaspace!',
      '- **HotSpot implementation:** **PermGen** (Java ≤ 7) → **Metaspace** (Java 8+).',
    ].join('\n'),
    codeSnippet: `class OrderService {
    static final int MAX_ITEMS = 50;             // Constant metadata in Metaspace
    static List<String> cache = new ArrayList<>();// Java 8+: ref in Class<?> on Heap; List on Heap!

    void placeOrder() {
        // Method bytecode lives in Method Area (HotSpot Metaspace)!
    }
}`,
    rubric: ['Explains Method Area as spec concept + contents + Java 8 static var location'],
    tags: ['JVM', 'Memory', 'Metaspace'],
  }),
  q({
    questionId: 'CJ-JVM-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between Method Area and Metaspace?',
    hint: '**Method Area = JVM *Specification* (logical concept)** · **Metaspace = HotSpot Java 8+ *Implementation* (in native OS memory, replacing PermGen!)** — plus note **String Pool moved to Heap in Java 7**!',
    mentalModel:
      'I always clarify the exact relationship so there’s zero confusion: **`Method Area`** is the **abstract region named in the JVM Specification** — whereas **`PermGen`** (Java ≤ 7) and **`Metaspace`** (Java 8+) are **HotSpot’s concrete implementations** of it! Moving from fixed-size **PermGen** (inside JVM heap) to **Metaspace** (in **native OS memory**) meant class metadata can **auto-grow** instead of constantly throwing `OutOfMemoryError: PermGen space` in Spring/Hibernate apps that generate lots of dynamic proxies! *(Always cap it in production containers with **`-XX:MaxMetaspaceSize=512m`** so a classloader leak can’t consume all container RAM and trigger an OS OOM-kill!)*',
    answerMarkdown: [
      '| Aspect | Method Area | PermGen (Java ≤ 7) | Metaspace (Java 8+) |',
      '| :--- | :--- | :--- | :--- |',
      '| **What is it?** | **Logical JVM Spec concept** | Legacy HotSpot impl | **Modern HotSpot impl** |',
      '| **Where it lives** | Logical | Inside JVM Heap | **Native OS memory** (off-heap!) |',
      '| **Default sizing** | Spec-defined | Fixed max (`64–82 MB`) | **Unbounded by default** (auto-expands!) |',
      '| **Tuning flag** | N/A | `-XX:MaxPermSize` *(removed)* | **`-XX:MaxMetaspaceSize`** |',
      '| **OOM error** | N/A | `OOM: PermGen space` | `OOM: Metaspace` |',
      '',
      '*(Note: **String Pool** moved from PermGen to the **main Heap** back in **Java 7**!)*',
    ].join('\n'),
    codeSnippet: `# Good Kubernetes/container practice — always cap Metaspace explicitly!
# Without -XX:MaxMetaspaceSize, a ClassLoader leak can consume ALL container RAM
# and trigger an OS OOM-Kill instead of a clean java.lang.OutOfMemoryError!
java -Xms512m -Xmx2g \\
  -XX:MaxMetaspaceSize=512m \\
  -XX:+HeapDumpOnOutOfMemoryError \\
  -jar app.jar`,
    codeLang: 'bash',
    rubric: ['Distinguishes spec (Method Area) vs HotSpot impl (PermGen -> Metaspace)', 'Mentions native memory + MaxMetaspaceSize + String Pool moved in Java 7'],
    tags: ['JVM', 'Metaspace', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JVM-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Program Counter (PC) Register in JVM?',
    hint: '**Tiny per-thread register** storing the **address of the currently executing JVM bytecode instruction** (or **`undefined`** during a native C/C++ method!) — essential for context switching!',
    mentalModel:
      'Every thread gets its **own private PC Register** so the CPU can pause Thread A mid-method, run Thread B, and later **resume Thread A at the exact right bytecode instruction**! If the thread is executing a normal Java method, the PC Register holds the address of that bytecode instruction. If the thread is executing a **`native`** (C/C++) method, the PC Register’s value is **`undefined`**. It’s the only JVM memory region that can **never** throw an `OutOfMemoryError` or `StackOverflowError`!',
    answerMarkdown: [
      '- **Scope:** Strictly **per-thread** (one PC register per JVM thread).',
      '- **Java method:** Holds address of current JVM bytecode instruction.',
      '- **Native method:** Value is **`undefined`**.',
      '- **Cannot overflow / OOM** (fixed tiny pointer size).',
    ].join('\n'),
    codeSnippet: `// Context-switch walkthrough using PC Register:
//   1. Thread-1 runs bytecode #14 (invokevirtual) in OrderService.placeOrder()
//   2. OS scheduler pauses Thread-1 to let Thread-2 run
//   3. Thread-1's private PC Register saves bytecode offset #14
//   4. When Thread-1 resumes, it continues EXACTLY at bytecode #14!
//
// Note: if Thread-1 is inside a 'native' C/C++ method, PC Register = undefined.`,
    rubric: ['Per-thread next bytecode instruction + undefined for native + no OOM'],
    tags: ['JVM', 'Memory'],
  }),
  q({
    questionId: 'CJ-JVM-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Java Virtual Machine Stack?',
    hint: '**Per-thread LIFO stack of Stack Frames** — **1 frame pushed per method call**, popped on return/exception; each frame holds **Local Variable Array + Operand Stack + Frame Data**!',
    mentalModel:
      'Every time a thread starts, the JVM allocates a private **JVM Stack**. Every time that thread invokes a method, a fresh **Stack Frame** is pushed onto the top of the stack — and **popped immediately** when the method returns (or throws an uncaught exception!). Each **Stack Frame** has **3 exact parts**: **(1) Local Variable Array** (`this` at slot `0` for instance methods, parameters, local variables), **(2) Operand Stack** (tiny LIFO workspace where bytecode pushes values and adds/compares them), and **(3) Frame Data** (constant-pool reference & exception/return address). Too many nested frames (infinite recursion) → **`StackOverflowError`**!',
    answerMarkdown: [
      '- **Lifecycle:** Created per thread; 1 **Frame** per method call (pushed on invoke, popped on return).',
      '- **3 components inside every Stack Frame:**',
      '  1. **Local Variable Array** (`this`, params, local primitives/object refs).',
      '  2. **Operand Stack** (scratch workspace for bytecode ops like `iadd`).',
      '  3. **Frame Data** (link to runtime constant pool + return info + exception handlers).',
      '- **Errors:** **`StackOverflowError`** (depth exceeded) or **`OutOfMemoryError`** (cannot allocate new thread’s stack!).',
    ].join('\n'),
    codeSnippet: `// Stack Frame created for add(3, 4):
//   1. Local Variable Array: [0]=this, [1]=a(3), [2]=b(4), [3]=c(7)
//   2. Operand Stack:        push 3 -> push 4 -> execute 'iadd' -> pop 7 -> store in c
//   3. Frame Data:           constant-pool ref + return address + exception table
int add(int a, int b) {
    int c = a + b;
    return c; // Stack Frame popped IMMEDIATELY on return!
}`,
    rubric: ['Describes per-thread LIFO frames + 3 frame parts + StackOverflowError'],
    tags: ['JVM', 'Memory', 'Internals'],
  }),
  q({
    questionId: 'CJ-JVM-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Native Method Stack?',
    hint: '**Per-thread stack** storing call frames for **`native` (C/C++) methods** invoked through **JNI** (separate from Java bytecode frames!).',
    mentalModel:
      'Just like the JVM Stack tracks Java method calls, the **Native Method Stack** (often called the **C stack**) tracks calls into **`native` non-Java methods** written in C/C++ (such as OS socket calls, file descriptors, or `Object.hashCode()` / `Thread.start0()`!). Each thread gets its own private Native Method Stack, and overflowing it throws **`StackOverflowError`** (or `OutOfMemoryError` if the OS refuses to expand it).',
    answerMarkdown: [
      '- **Scope:** **Per-thread**.',
      '- **Stores:** Call frames for **`native` C/C++ methods** bridged via JNI.',
      '- **Errors:** `StackOverflowError` / `OutOfMemoryError`.',
    ].join('\n'),
    codeSnippet: `// Example native methods declared inside JDK classes:
// When called, their C/C++ frames run on the thread's Native Method Stack (via JNI):
public native int hashCode();    // java.lang.Object
private native void start0();    // java.lang.Thread (creates OS thread!)`,
    rubric: ['Explains per-thread stack for native C/C++ JNI calls'],
    tags: ['JVM', 'Memory', 'JNI'],
  }),
  q({
    questionId: 'CJ-JVM-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Execution Engine in JVM?',
    hint: 'The **CPU of the JVM** — reads bytecode from Runtime Data Areas and runs it via **Interpreter + JIT Compiler (with Profiler) + Garbage Collector**!',
    mentalModel:
      'If Runtime Data Areas are the JVM’s RAM, the **Execution Engine** is the **JVM’s CPU**! It has **three cooperating subsystems**: **(1) Interpreter** — executes bytecode line-by-line immediately for **fast startup**. **(2) JIT Compiler** — watches a **HotSpot Profiler** to spot frequently executed (“hot”) methods/loops and compiles them directly into **optimized native machine code** (cached in the **Code Cache**!). **(3) Garbage Collector** — continuously reclaims unreachable objects from the Heap in the background.',
    answerMarkdown: [
      '1. **Interpreter:** Fast startup; reads & executes bytecode one instruction at a time.',
      '2. **JIT Compiler (C1 Client + C2 Server / Tiered Compilation):** Compiles hot methods into native machine code for **peak throughput**.',
      '3. **HotSpot Profiler:** Tracks method invocation & loop-back-edge counters to trigger JIT compilation.',
      '4. **Garbage Collector:** Reclaims dead Heap objects (e.g., G1 GC, ZGC).',
    ].join('\n'),
    codeSnippet: `// HotSpot Tiered Compilation progression:
//   Startup   -> Interpreter (executes bytecode line-by-line; instant boot!)
//   Warm code -> C1 Compiler (fast compilation, light profiling optimizations)
//   Hot code  -> C2 Compiler (aggressive inlining, escape analysis, loop unrolling!)
//
// All compiled native code is cached in the JVM Code Cache!`,
    rubric: ['Names Interpreter, JIT Compiler (+ profiler), and Garbage Collector'],
    tags: ['JVM', 'ExecutionEngine'],
  }),
  q({
    questionId: 'CJ-JVM-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of the Interpreter in JVM?',
    hint: 'Executes bytecode **immediately, instruction-by-instruction** for **fast startup** — downside: **re-interprets hot loops every single time** (which is why JIT exists!).',
    mentalModel:
      'The **Interpreter** gives Java **instant startup** — the moment a class loads, it starts decoding and executing bytecode **instruction by instruction** without waiting seconds to compile everything up front. Its trade-off is **execution speed**: if a method is called 100,000 times inside a hot loop, a pure interpreter re-translates the *exact same bytecode* 100,000 times! That’s why HotSpot pairs the Interpreter with the **JIT Compiler**.',
    answerMarkdown: [
      '- **Strength:** **Fast startup** (zero ahead-of-time compile wait).',
      '- **Weakness:** Slower steady-state throughput (re-interprets repeated instructions in loops/hot methods).',
      '- **JVM solution:** Hands hot methods off to the **JIT Compiler**.',
    ].join('\n'),
    codeSnippet: `// Pure Interpreter would re-decode this loop body 1,000,000 times!
// HotSpot tracks the loop-back-edge counter and hands it to JIT mid-execution:
long sum = 0;
for (int i = 0; i < 1_000_000; i++) {
    sum += i; // Compiled to native CPU instructions by JIT once threshold is crossed!
}
System.out.println("Sum: " + sum);`,
    rubric: ['Fast startup + repeated-interpretation drawback + handoff to JIT'],
    tags: ['JVM', 'ExecutionEngine'],
  }),
  q({
    questionId: 'CJ-JVM-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the JIT (Just-In-Time) Compiler, and how does it improve performance?',
    hint: 'Compiles **hot bytecode → cached native machine code at runtime** — plus name **3 key optimizations**: **method inlining**, **escape analysis (stack allocation!)**, and **dead-code elimination / loop unrolling**!',
    mentalModel:
      'The **JIT Compiler** (in HotSpot, **Tiered Compilation** combining fast **C1** and aggressive **C2**) monitors runtime execution counts. Once a method or loop crosses its “hot” threshold, JIT compiles that bytecode into **native CPU machine code**, caches it in the **Code Cache**, and runs it straight on bare metal from then on! What makes JIT *even faster* than some static compilers is **profile-guided optimization** based on real live traffic — applying **(1) Method Inlining** (eliminating call overhead for getters/lambdas), **(2) Escape Analysis** (allocating short-lived objects directly on the **Stack** or eliminating unused locks!), **(3) Loop Unrolling**, and **(4) Dead Code Elimination**! *(And if runtime assumptions later change, HotSpot cleanly **deoptimizes** back to the interpreter!)*',
    answerMarkdown: [
      '- **How it works:** Profiles hot methods/loops → compiles to native machine code → stores in **Code Cache**.',
      '- **Tiered Compilation (HotSpot):** `Interpreter → C1 (quick opts) → C2 (peak opts)`.',
      '- **Key optimizations:**',
      '  - **Method Inlining** (replaces small calls directly with method body).',
      '  - **Escape Analysis & Scalar Replacement** (avoids Heap allocation if object never escapes method!).',
      '  - **Lock Elision / Coarsening** (removes unnecessary `synchronized` on unshared objects).',
      '  - **Dead Code Elimination & Loop Unrolling**.',
      '- **Backend implication:** This is why **microservices need warm-up** after boot before hitting peak latency!',
    ].join('\n'),
    codeSnippet: `// JIT Escape Analysis + Scalar Replacement example:
record Point(int x, int y) {}

int computePointSum() {
    Point p = new Point(3, 4); // NEVER returned or stored in a field (does not escape!)
    return p.x() + p.y();      // JIT eliminates Heap allocation entirely — uses CPU registers!
}`,
    rubric: ['Explains runtime compilation + Code Cache + Tiered C1/C2', 'Names inlining, escape analysis, and warm-up'],
    tags: ['JVM', 'JIT', 'Performance'],
  }),
  q({
    questionId: 'CJ-JVM-017',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of JNI (Java Native Interface)?',
    hint: '**Two-way bridge** allowing Java code to call **C/C++ native libraries** (`.so` / `.dll`) — and vice versa! *(Bonus: **Java 22+ Foreign Function & Memory (FFM) API** is the modern safer replacement!)*',
    mentalModel:
      '**JNI (Java Native Interface)** is the JVM’s **bridge to platform-specific C/C++ native code**. It lets Java call low-level OS capabilities, hardware drivers, or high-performance C libraries (`.dll` on Windows, `.so` on Linux, `.dylib` on macOS) — powering core JDK internals like file I/O, networking sockets, `Thread.start0()`, and crypto! Trade-off: JNI breaks portability, disables some JIT optimizations, and a bug in C/C++ can **crash the entire JVM with a segfault** (which is why **Java 22 finalized the FFM API** as a safer, faster modern alternative!).',
    answerMarkdown: [
      '- **Role:** Calls **native C/C++ libraries** from Java (via `native` methods) and lets native code invoke Java.',
      '- **Real uses:** OS file/network I/O, `System.currentTimeMillis()`, GPU/ML bindings, legacy C libraries.',
      '- **Trade-offs:** Loses portability, adds boundary overhead, memory bugs can **crash the JVM (`hs_err_pid.log`)**.',
      '- **Modern note:** **Foreign Function & Memory (FFM) API** (finalized Java 22) replaces much of JNI safely.',
    ].join('\n'),
    codeSnippet: `public class NativeDemo {
    static {
        System.loadLibrary("mylib"); // Loads libmylib.so (Linux) or mylib.dll (Windows)
    }
    public native int fastChecksum(byte[] data); // Implemented in C/C++!
}`,
    rubric: ['Explains Java<->C/C++ bridge + trade-offs (portability/JVM crash)'],
    tags: ['JVM', 'JNI'],
  }),
  q({
    questionId: 'CJ-JVM-018',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between JVM, JRE, and JDK?',
    hint: 'Clean nested Russian dolls: **`JDK ⊃ JRE ⊃ JVM`** — **JVM runs bytecode**, **JRE adds runtime libraries** *(no longer shipped separately since Java 11!)*, **JDK adds `javac` + dev tools**!',
    mentalModel:
      'Think of three concentric circles: **`JVM`** is the core engine that **executes bytecode**. **`JRE` = `JVM` + standard runtime libraries** (`java.base`, etc.) needed to *run* Java apps. **`JDK` = `JRE` + developer tools** (`javac` compiler, `javadoc`, `jshell`, `jstack`, `jcmd`, `jmap`) needed to *build, compile, and debug* Java apps! *(Great modern note: since **Java 11**, Oracle stopped shipping a standalone **JRE** download — you install the **JDK** or build a tiny custom runtime using **`jlink`**!)*',
    answerMarkdown: [
      '| Component | Contains | Purpose |',
      '| :--- | :--- | :--- |',
      '| **`JVM`** | ClassLoader, Memory, Execution Engine, GC | **Executes** `.class` bytecode |',
      '| **`JRE`** | `JVM` + core runtime libraries | **Runs** Java apps *(no separate JRE installer since Java 11!)* |',
      '| **`JDK`** | `JRE` + `javac`, `jstack`, `jcmd`, `jmap`, `jlink` | **Develops, compiles, debugs & runs** Java apps |',
    ].join('\n'),
    codeSnippet: `# Formula: JDK = JRE + Dev Tools (javac, jcmd, jstack, jlink)
#          JRE = JVM + Standard Class Libraries
# Modern Java 17/21 Docker trick: build a tiny custom runtime with jlink!
jlink --add-modules java.base,java.logging --output /opt/custom-jre`,
    codeLang: 'bash',
    rubric: ['Nested JDK > JRE > JVM relationship + Java 11 jlink note'],
    tags: ['JVM', 'JRE', 'JDK', 'Comparison'],
  }),
  q({
    questionId: 'CJ-JVM-019',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens internally when a Java program is executed?',
    hint: 'Trace the **complete end-to-end journey** from **`java MyApp`** → OS spawns JVM → **Bootstrap/Platform/App ClassLoaders** → **Link & Init** → **`main` Stack Frame** → **Interpreter + JIT + GC** → **exit**!',
    mentalModel:
      'I narrate the exact step-by-step lifecycle cleanly in **6 crisp steps**: **(1) Compile (ahead of time):** `javac MyApp.java` checks syntax/types and outputs `MyApp.class` bytecode. **(2) Launch:** `java MyApp` spawns the OS process & initializes the JVM (allocating Heap, Metaspace, GC threads). **(3) Class Loading:** Application ClassLoader (after delegating up to Platform → Bootstrap!) loads `MyApp.class` into Metaspace and creates `Class<MyApp>` on the Heap. **(4) Linking & Initialization:** Verifies bytecode, prepares `static` fields to default values, resolves symbolic refs, then executes `static` assignments & `static {}` blocks. **(5) Execution:** JVM starts the `main` thread (creating its private **JVM Stack + PC Register**), pushes the **`main(String[])` stack frame**, and executes via **Interpreter → JIT Compiler** (creating objects on Heap, cleaned by GC). **(6) Shutdown:** Runs shutdown hooks once all non-daemon threads exit, then terminates the process.',
    answerMarkdown: [
      '1. **`javac` compiles** `MyApp.java` → `MyApp.class` (bytecode).',
      '2. **`java MyApp` starts** JVM process, reserves **Heap + Metaspace + GC threads**.',
      '3. **ClassLoader Subsystem** loads `MyApp.class` (parent delegation: Bootstrap → Platform → App).',
      '4. **Link & Initialize:** Verify bytecode → prepare `static` defaults → run `static` initializers/blocks.',
      '5. **Execute `main()`:** Main thread pushes `main` frame onto its JVM Stack; **Interpreter** runs immediately, **JIT** optimizes hot paths, **GC** cleans Heap.',
      '6. **Exit:** Once all **non-daemon threads** finish, shutdown hooks execute and JVM exits.',
    ].join('\n'),
    codeSnippet: `# Step 1: Compile source to platform-independent bytecode
javac MyApp.java   # -> produces MyApp.class

# Step 2..6: Launch JVM -> Load -> Link -> Init -> Execute main() -> Shutdown
java -Xmx512m MyApp`,
    codeLang: 'bash',
    rubric: ['Traces full compile -> load/link/init -> main frame -> Interpreter/JIT/GC -> shutdown'],
    tags: ['JVM', 'Lifecycle', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-JVM-020',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is JVM platform-independent or platform-dependent? Explain how Java achieves platform independence.',
    hint: '**JVM is PLATFORM-DEPENDENT!** **Java *bytecode* (`.class`) is PLATFORM-INDEPENDENT** — *“Write Once, Run Anywhere” (WORA)* works **specifically because** each OS has its own native JVM!',
    mentalModel:
      'Favorite classic interview punchline: **the JVM itself is *PLATFORM-DEPENDENT*** (there is a separate native JVM build for Linux x64, Linux ARM64, Windows, and macOS!). **Java achieves platform independence specifically *because* of that**: `javac` compiles your `.java` source into **identical, OS-agnostic `.class` bytecode** — and then each platform’s native JVM translates that exact same bytecode into that OS’s native CPU instructions! *(Watch out for the small caveat: calling **JNI native libraries** or hard-coding `C:\\` paths can break portability.)*',
    answerMarkdown: [
      '- **`.java` source & `.class` bytecode:** **Platform-independent ✅**.',
      '- **JVM executable itself:** **Platform-dependent ❌** (separate binaries for Windows, Linux, macOS, x64, ARM64).',
      '- **How WORA works:** Same `.class` / `.jar` bytecode runs unchanged on any OS that has a matching JVM installed.',
      '- **Portability caveats:** Hard-coded OS file paths, JNI `.dll`/`.so` libraries, or `sun.*` OS-specific APIs.',
    ].join('\n'),
    codeSnippet: `// Same App.jar (bytecode) deployed unchanged to any platform:
//   macOS ARM64  -> macOS ARM64 JVM  -> ARM64 machine code
//   Linux x86_64 -> Linux x86_64 JVM -> x86_64 machine code
//   Windows x64  -> Windows x64 JVM  -> x86_64 machine code`,
    rubric: ['Clearly answers JVM is platform-dependent', 'Explains bytecode portability (WORA)'],
    tags: ['JVM', 'Fundamentals', 'Trap'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-JVM-021',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What does **`String.class.getClassLoader()`** print in Java 17?',
    hint: 'Which ClassLoader loads **`java.base`** core classes like `java.lang.String`?',
    mentalModel:
      '`java.lang.String` is loaded by the **Bootstrap ClassLoader**, which is implemented in **native C/C++** inside HotSpot — so OpenJDK represents it as **`null`** in Java code!',
    answerMarkdown: 'Prints **`null`**, representing the native C++ **Bootstrap ClassLoader**.',
    codeSnippet: `System.out.println(String.class.getClassLoader()); // null (Bootstrap ClassLoader!)`,
    options: [
      { id: 'A', text: '`AppClassLoader`' },
      { id: 'B', text: '`PlatformClassLoader`' },
      { id: 'C', text: '`null` (representing the native Bootstrap ClassLoader)' },
      { id: 'D', text: 'Throws `SecurityException`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Bootstrap ClassLoader is represented as null'],
    tags: ['JVM', 'ClassLoader', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-JVM-022',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the difference between **`ClassNotFoundException`** and **`NoClassDefFoundError`**?',
    hint: '**Checked exception** (dynamic `Class.forName(...)` at runtime) vs **unchecked `Error`** (present at **compile time**, **MISSING or failed static init at runtime!**).',
    mentalModel:
      'Huge real-world debugging question! **`ClassNotFoundException`** (checked `Exception`) occurs when you explicitly try to load a class by string name at runtime (e.g., **`Class.forName("com.bad.Driver")`**) and it’s not on the classpath. **`NoClassDefFoundError`** (unchecked `Error`) happens when the class **WAS present during compilation** (or loaded earlier), **but is missing from the runtime classpath** — OR its **`static {}` initializer threw an error earlier**, poisoning it for every future reference!',
    answerMarkdown: '`ClassNotFoundException` is a **checked exception** from dynamic loading (`Class.forName`). `NoClassDefFoundError` is a **`LinkageError`** when a compile-time-known class is **missing at runtime** (or previously failed static initialization).',
    codeSnippet: `# 1. ClassNotFoundException (checked Exception) — dynamic load by string name:
#    Class.forName("com.mysql.cj.jdbc.MissingDriver");
#
# 2. NoClassDefFoundError (unchecked Error) — class existed at COMPILE time,
#    but is MISSING from the runtime classpath (or its static {} failed earlier!):
#    Compiled against Foo.class, then Foo.class deleted before running 'java App'!`,
    options: [
      { id: 'A', text: 'Both are identical unchecked errors' },
      { id: 'B', text: '`ClassNotFoundException` is a checked exception from dynamic loading; `NoClassDefFoundError` is an `Error` when a compiled class is missing (or failed init) at runtime' },
      { id: 'C', text: '`NoClassDefFoundError` happens only at compile time' },
      { id: 'D', text: '`ClassNotFoundException` means OutOfMemoryError in Metaspace' },
    ],
    correctAnswers: ['B'],
    rubric: ['Distinguishes ClassNotFoundException vs NoClassDefFoundError'],
    tags: ['JVM', 'ClassLoader', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-JVM-023',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Which JVM memory area does **NOT** trigger `OutOfMemoryError` or `StackOverflowError`?',
    hint: 'Which region holds **just one tiny instruction address** per thread?',
    mentalModel:
      'According to the JVM Specification, the **Program Counter (PC) Register** is the **only** Runtime Data Area with **no `OutOfMemoryError` condition defined** (it stores a single fixed-size bytecode address per thread)!',
    answerMarkdown: 'The **PC Register** — fixed size per thread; no OOM condition is specified.',
    codeSnippet: `// JVM Spec: PC Register is the ONLY Runtime Data Area that cannot throw OOM/StackOverflow!`,
    options: [
      { id: 'A', text: 'Heap' },
      { id: 'B', text: 'JVM Stack' },
      { id: 'C', text: 'Metaspace' },
      { id: 'D', text: 'Program Counter (PC) Register' },
    ],
    correctAnswers: ['D'],
    rubric: ['Identifies PC Register'],
    tags: ['JVM', 'Memory', 'MCQ'],
  }),
  q({
    questionId: 'CJ-JVM-024',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In HotSpot Java 8+, where does the **String Constant Pool** live?',
    hint: 'It was moved **OUT of PermGen** back in **Java 7** so unused interned strings can be **garbage-collected** normally!',
    mentalModel:
      'Many outdated blogs wrongly say “String Pool is in Metaspace”! **Nope — it moved from PermGen into the main *Heap* back in Java 7** (and stayed on the **Heap** in Java 8, 11, 17, 21!) so it can scale cleanly and be garbage-collected by G1/ZGC just like normal objects.',
    answerMarkdown: 'On the **main Java Heap** (moved out of PermGen in **Java 7** — NOT inside Metaspace!).',
    codeSnippet: `// Java <= 6: PermGen  |  Java 7+: MAIN HEAP (NOT Metaspace!)`,
    options: [
      { id: 'A', text: 'Metaspace' },
      { id: 'B', text: 'Main Java Heap (moved there in Java 7)' },
      { id: 'C', text: 'PC Register' },
      { id: 'D', text: 'Native Method Stack' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows String Pool lives on Heap (since Java 7), not Metaspace'],
    tags: ['JVM', 'Memory', 'MCQ', 'Trap'],
  }),
];
