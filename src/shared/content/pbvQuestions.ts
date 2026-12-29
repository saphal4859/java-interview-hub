import type { Question } from '../types.js';

const TS = '2026-12-29T05:30:00.000Z';
const BATCH = 'CJ-PBV-15-V2';
const CONCEPT = 'core-java.java-fundamentals.java-pass-by-value';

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
    groupName: 'Java fundamentals',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['PassByValue'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PBV_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-PBV-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is Java pass-by-value or pass-by-reference? Explain with an example.',
    hint: 'Always answer directly first: 100% pass-by-value, even for objects — then explain the copied reference.',
    mentalModel:
      'Java is **always pass-by-value** — no exceptions. For primitives it copies the value itself; for objects it copies the *reference address*. Think of giving a friend a photocopy of your house address: they can paint your front door (mutate the object), but crossing out the address on their photocopy doesn’t move your house.',
    answerMarkdown: [
      'A lot of developers get tripped up because modifying an object inside a method *is* visible outside — making it look like pass-by-reference. Here’s what actually happens:',
      '1. The **object** sits on the Heap.',
      '2. Java copies the **reference value** (pointer) into the method’s parameter on the Stack.',
      '3. Calling `sb.append("!")` follows that copied pointer to the same Heap object — visible to the caller.',
      '4. Reassigning `sb = new StringBuilder("X")` only overwrites the local parameter copy — **not** visible to the caller.',
    ].join('\n'),
    codeSnippet: `void demo(int x, StringBuilder sb) {
    // 1. x is a COPY of caller's int (5). Changing x only edits demo()'s local slot:
    x = 99;
    System.out.println("Inside demo: x = " + x);          // 99

    // 2. sb is a COPY of the reference pointing to caller's SAME StringBuilder on Heap.
    //    Following that reference mutates the shared object -> caller SEES "hi!"
    sb.append("!");
    System.out.println("Inside demo after append: " + sb); // hi!

    // 3. Reassigning sb only changes demo()'s LOCAL variable copy to a new Heap object.
    //    Caller's original variable is NOT touched at all!
    sb = new StringBuilder("COMPLETELY_NEW");
    System.out.println("Inside demo after reassign: " + sb); // COMPLETELY_NEW
}

// Caller code:
int num = 5;
StringBuilder text = new StringBuilder("hi");
demo(num, text);

System.out.println("Caller num  = " + num);   // 5   (primitive copy untouched!)
System.out.println("Caller text = " + text);  // hi! (same object mutated, NOT replaced!)`,
    rubric: ['Clearly says Java is strictly pass-by-value', 'Explains copied reference vs object mutation'],
    tags: ['PassByValue', 'Memory'],
  }),
  q({
    questionId: 'CJ-PBV-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between pass-by-value and pass-by-reference?',
    hint: 'Compare copy vs variable alias — and what reassigning the parameter does.',
    mentalModel:
      'Pass-by-value sends a **copy** of what’s inside the caller’s variable, so reassigning the parameter never affects the caller. Pass-by-reference sends an **alias** to the caller’s actual variable slot (like `int&` in C++ or `ref` in C#), so reassigning it directly updates the caller’s variable too.',
    answerMarkdown: [
      '| Aspect | Pass-by-Value (Java) | Pass-by-Reference (C++ `&`, C# `ref`) |',
      '| :--- | :--- | :--- |',
      '| What gets passed | A **copy** of the value or reference | A direct **alias** to the caller’s variable |',
      '| Reassigning param | Changes **only** the local copy | Overwrites the **caller’s** variable |',
      '| `swap(a, b)` helper | Cannot swap caller variables | Swaps caller variables directly |',
      '| Readability/safety | No surprise rebinding | Easier to introduce hidden side effects |',
    ].join('\n'),
    rubric: ['Contrasts copy vs alias', 'Mentions reassignment effect on caller'],
    tags: ['PassByValue', 'Comparison'],
  }),
  q({
    questionId: 'CJ-PBV-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Java pass primitive data types to methods? Explain with an example.',
    hint: 'Trace the two separate stack frames holding independent copies of the value.',
    mentalModel:
      'Every method call gets its own stack frame. When you pass a primitive like `int count = 5`, Java literally copies the number `5` into the callee’s parameter slot — so any changes inside the method die when that stack frame finishes.',
    answerMarkdown: [
      'Primitives (`byte`, `short`, `int`, `long`, `float`, `double`, `char`, `boolean`) store their actual value directly. Because Java copies that value into the callee’s stack frame, the caller and callee work on completely independent copies.',
    ].join('\n'),
    codeSnippet: `void triple(int n) {
    // n lives in triple()'s own Stack frame.
    // It received a COPY of the number 5 — NOT a link to count!
    System.out.println("Before multiply (inside): n = " + n); // 5
    n = n * 3;
    System.out.println("After multiply  (inside): n = " + n); // 15
    // The moment triple() returns, its Stack frame (and n) are destroyed!
}

// Caller's Stack frame:
int count = 5;
triple(count);
System.out.println("After triple()  (caller): count = " + count); // Still 5!

// Step-by-step trace:
//   caller frame: [count = 5]
//   triple frame: [n = 5] -> [n = 15] -> frame popped!
//   caller frame: [count = 5] (never touched!)`,
    rubric: ['Mentions copying raw value across stack frames'],
    tags: ['PassByValue', 'Primitives'],
  }),
  q({
    questionId: 'CJ-PBV-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does Java pass objects to methods? Explain with an example.',
    hint: 'Keep the picture simple: 1 object on the Heap, 2 references on the Stack pointing to it.',
    mentalModel:
      'Java never copies the entire object — that would be slow and break identity. Instead, the object stays on the Heap and Java copies just the small **reference** pointing to it into the method parameter. So you end up with two local variables pointing to the exact same object.',
    answerMarkdown: [
      'That’s why reading or mutating fields (`b.value = 42`) affects the original object — both references lead to the same spot in Heap memory.',
    ].join('\n'),
    codeSnippet: `class Box {
    int value = 1;
}

void update(Box b) {
    // b holds a COPY of myBox's memory address (e.g., 0xABC1).
    // Both 'myBox' and 'b' point to the SINGLE Box object on the Heap!
    System.out.println("Inside before: b.value = " + b.value); // 1
    b.value = 42; // Follows address 0xABC1 and mutates the shared Heap object
    System.out.println("Inside after:  b.value = " + b.value); // 42
}

Box myBox = new Box();       // Heap object created at 0xABC1 (value = 1)
update(myBox);               // Copies address 0xABC1 into parameter b
System.out.println("Caller after: myBox.value = " + myBox.value); // 42!

// Mental picture:
//   caller frame: [myBox = 0xABC1] ──┐
//                                    ├──> Heap Box@0xABC1 { value: 1 -> 42 }
//   update frame: [b     = 0xABC1] ──┘`,
    rubric: ['Object stays on Heap', 'Reference is copied onto Stack'],
    tags: ['PassByValue', 'Heap'],
  }),
  q({
    questionId: 'CJ-PBV-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'If you pass an object to a method and modify its properties, will the original object be affected? Why?',
    hint: 'Yes — two copies of the same key still unlock the same house.',
    mentalModel:
      'Yes, it will. Even though the reference was passed by value, the copied reference still points to the exact same object on the Heap — so modifying any mutable field through it changes the single shared object the caller sees.',
    answerMarkdown: [
      'If you ever want to guarantee a method *cannot* mutate your object, either pass an **immutable** type (like a `record` with defensive copies) or pass an explicit copy into the method.',
    ].join('\n'),
    codeSnippet: `void rename(User u) {
    // Uses the dot operator (.) -> modifies the SHARED User object on the Heap
    u.setName("Updated");
    System.out.println("Inside rename(): " + u.getName()); // Updated
}

// Caller:
User alice = new User("Alice");
rename(alice);
System.out.println("In caller: " + alice.getName()); // Updated!

// Why? Both 'alice' and 'u' are copies of the same house key.
// Unlocking the door and repainting the living room affects the real house!`,
    rubric: ['Answers Yes', 'Explains shared Heap object'],
    tags: ['PassByValue', 'Mutability'],
  }),
  q({
    questionId: 'CJ-PBV-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'If you pass an object to a method and reassign the reference to a new object, will the original reference be affected? Why?',
    hint: 'Reassigning `param = new ...` only edits the callee’s local variable.',
    mentalModel:
      'No, the original reference won’t change. Reassigning the parameter only updates the callee’s local copy of the reference — the moment the method returns, its stack frame is discarded and the caller’s variable still points to the original object.',
    answerMarkdown: [
      'Remember: Java passes *what was inside* the caller’s variable, not a link to the caller’s variable itself. So `u = new User("X")` only repoints the local `u`.',
    ].join('\n'),
    codeSnippet: `void replace(User u) {
    // u originally held address 0x100 (pointing to "Alice").
    // Reassigning with '=' ONLY overwrites the LOCAL variable u with 0x200!
    u = new User("Brand New"); // Local u now points to 0x200
    System.out.println("Inside replace(): " + u.getName()); // Brand New
    // When replace() finishes, local u (0x200) is thrown away!
}

// Caller:
User original = new User("Alice"); // original holds 0x100
replace(original);
System.out.println("In caller: " + original.getName()); // Still Alice! (still 0x100!)`,
    rubric: ['Answers No', 'Explains local stack parameter reassignment'],
    tags: ['PassByValue', 'References'],
  }),
  q({
    questionId: 'CJ-PBV-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between modifying an object’s state and reassigning an object reference inside a method?',
    hint: 'Dot/index access (`ref.field = ...`) vs plain assignment (`ref = ...`).',
    mentalModel:
      'Using the dot operator (`.`) or array brackets (`[]`) reaches across the reference and changes the shared object on the Heap, which the caller **does** see. Using `=` on the parameter itself just changes which object your local variable points to, which the caller **never** sees.',
    answerMarkdown: [
      '| Action | Example | Where it happens | Visible to caller? |',
      '| :--- | :--- | :--- | :--- |',
      '| Modify object state | `user.setName("B")`, `arr[0] = 9` | Shared **Heap** object | **Yes** |',
      '| Reassign reference | `user = new User("B")`, `arr = new int[3]` | Local **Stack** variable | **No** |',
    ].join('\n'),
    rubric: ['Separates Heap mutation vs Stack variable rebinding'],
    tags: ['PassByValue', 'Memory'],
  }),
  q({
    questionId: 'CJ-PBV-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you swap two objects by passing them to a method in Java? Why or why not?',
    hint: 'Explain why `swap(a, b)` fails, then share the practical workaround (`Collections.swap` / array).',
    mentalModel:
      'No — you can’t swap the caller’s two object references through a helper method in Java. Because Java copies both references into `swap()`’s local parameters, swapping `a` and `b` only swaps those temporary copies. To swap visibly, you swap slots inside a container like a `List` or array (using `Collections.swap`).',
    answerMarkdown: [
      'When the `swap(a, b)` stack frame exits, those swapped local variables disappear and the caller’s variables haven’t moved an inch. In real Java code, if you need to swap two values:',
      '- Use **`Collections.swap(list, i, j)`** or swap two indices in an array `arr[i]` ↔ `arr[j]`.',
      '- Or return a small record/pair with the values in swapped order.',
    ].join('\n'),
    codeSnippet: `// WITHOUT understanding why swap() fails:
void swap(User a, User b) {
    System.out.println("Before swap (inside): a=" + a.getName() + ", b=" + b.getName());
    User tmp = a;
    a = b;     // Only swaps local parameter a
    b = tmp;   // Only swaps local parameter b
    System.out.println("After swap  (inside): a=" + a.getName() + ", b=" + b.getName());
}

User first = new User("Alice");
User second = new User("Bob");
swap(first, second);
System.out.println("Caller after swap(): first=" + first.getName() + ", second=" + second.getName());
// Output:
//   Before swap (inside): a=Alice, b=Bob
//   After swap  (inside): a=Bob, b=Alice
//   Caller after swap(): first=Alice, second=Bob  <-- NOT swapped!

// WITH working Java approach (swap inside a shared container):
List<User> users = new ArrayList<>(List.of(first, second));
Collections.swap(users, 0, 1); // Mutates the List slots on the Heap!
System.out.println("After Collections.swap: " + users.get(0).getName() + ", " + users.get(1).getName());
// Output: After Collections.swap: Bob, Alice`,
    rubric: ['Explains why reference swap fails', 'Gives container/return workaround'],
    tags: ['PassByValue', 'Swap'],
  }),
  q({
    questionId: 'CJ-PBV-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you pass a `String` object to a method and modify it? Why doesn’t the original `String` change?',
    hint: 'Call out BOTH reasons: `String` immutability AND pass-by-value.',
    mentalModel:
      'The original `String` never changes because of two facts working together: first, `String` is **immutable**, so methods like `toUpperCase()` or `+` always return a *brand-new* `String`; second, Java is **pass-by-value**, so assigning that new `String` back to the parameter only changes the local reference copy.',
    answerMarkdown: [
      'Even if someone writes `s = s.concat(" world")`, the caller’s `String` stays untouched because no method on `String` can ever mutate its underlying characters. If you genuinely want a method to modify text in place, pass a mutable `StringBuilder` (or simply return the new `String`).',
    ].join('\n'),
    codeSnippet: `void shout(String s) {
    // String is IMMUTABLE: toUpperCase() CANNOT edit "hello" in place!
    // Instead, it creates a brand-new String "HELLO" on the Heap.
    // Then '=' assigns "HELLO" ONLY to the local copy s (pass-by-value).
    s = s.toUpperCase();
    System.out.println("Inside shout(): " + s); // HELLO
}

String msg = "hello";
shout(msg);
System.out.println("In caller: " + msg); // Still "hello"!

// WITH mutable StringBuilder when you DO want in-place modification:
void shoutInPlace(StringBuilder sb) {
    String upper = sb.toString().toUpperCase();
    sb.replace(0, sb.length(), upper); // Mutates the shared Heap object!
}
StringBuilder buf = new StringBuilder("hello");
shoutInPlace(buf);
System.out.println("StringBuilder after: " + buf); // HELLO`,
    rubric: ['Mentions both immutability and pass-by-value'],
    tags: ['PassByValue', 'String', 'Immutability'],
  }),
  q({
    questionId: 'CJ-PBV-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens when you pass an `Integer` object to a method and try to change its value? Explain using immutability and autoboxing.',
    hint: 'Show what `n += 10` secretly compiles to under the hood.',
    mentalModel:
      'The original `Integer` stays the same. Because `Integer` is **immutable**, writing `n += 10` actually unboxes `n` to an `int`, adds `10`, autoboxes the result into a **brand-new `Integer`**, and assigns that new object to the local parameter — which doesn’t affect the caller’s variable.',
    answerMarkdown: [
      'Look at what `javac` actually generates for `n += 10`:',
      '```java',
      'n = Integer.valueOf(n.intValue() + 10);',
      '```',
      'If you actually need a mutable integer counter shared across method calls, use **`AtomicInteger`** (or return the updated value).',
    ].join('\n'),
    codeSnippet: `void addTen(Integer n) {
    // What you write:
    n += 10;
    // What javac ACTUALLY compiles that line into:
    //   1. int raw = n.intValue();             (unbox 20 -> primitive 20)
    //   2. int sum = raw + 10;                 (20 + 10 = 30)
    //   3. n = Integer.valueOf(sum);           (box NEW Integer(30) into LOCAL n!)
    System.out.println("Inside addTen(): n = " + n); // 30
}

Integer score = 20;
addTen(score);
System.out.println("In caller: score = " + score); // Still 20!

// WITH AtomicInteger if you truly want the caller to see the updated number:
void addTenMutable(AtomicInteger n) {
    n.addAndGet(10); // Mutates the shared Heap object in place!
}
AtomicInteger liveScore = new AtomicInteger(20);
addTenMutable(liveScore);
System.out.println("AtomicInteger after: " + liveScore.get()); // 30!`,
    followUps: [
      {
        q: 'What if you pass `AtomicInteger` instead?',
        a: '`n.addAndGet(10)` mutates the shared Heap object, so the caller **does** see `30`.',
      },
    ],
    rubric: ['Integer immutability', 'Shows unbox/add/rebox step', 'Local reference reassignment'],
    tags: ['PassByValue', 'Autoboxing', 'Immutability'],
  }),
  q({
    questionId: 'CJ-PBV-011',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Primitive scenario: `int a = 10;` is passed to a method that sets the parameter to `50`. What is `a` after the method call?',
    hint: 'Local primitives are copied directly by value.',
    mentalModel:
      'It stays `10`. Because `a` is a primitive, Java puts an independent copy of `10` into the method’s stack frame — changing that copy to `50` never touches `a` in the caller.',
    answerMarkdown: 'Once the method returns, its stack frame is popped and `a` is still `10`.',
    codeSnippet: `void change(int x) {
    System.out.println("Inside before: x = " + x); // 10 (copy of a)
    x = 50;                                        // edits ONLY x in change()'s frame
    System.out.println("Inside after:  x = " + x); // 50
}

int a = 10;
change(a);
System.out.println("Caller after:  a = " + a);     // Still 10! (a was never changed)`,
    options: [
      { id: 'A', text: '50' },
      { id: 'B', text: '10' },
      { id: 'C', text: '0' },
      { id: 'D', text: 'Compilation error' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers 10 and explains primitive copy'],
    tags: ['PassByValue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-PBV-012',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Object modification scenario: An `Employee` with salary `₹30,000` is passed to a method that sets its salary to `₹50,000`. What is the original object’s salary afterward?',
    hint: 'Both variables point to the single `Employee` instance on the Heap.',
    mentalModel:
      'It becomes `₹50,000`. Java copied the reference to the `Employee`, so both caller and callee point to the exact same object on the Heap — mutating `salary` through that reference changes the original object.',
    answerMarkdown: 'The reference was copied, **not** the `Employee` object itself.',
    codeSnippet: `void raise(Employee e) {
    // Both 'emp' and 'e' hold the same Heap address pointing to this Employee.
    System.out.println("Before raise: " + e.getSalary()); // 30000
    e.setSalary(50_000); // Modifies the SINGLE shared Employee object on the Heap
    System.out.println("After raise:  " + e.getSalary()); // 50000
}

Employee emp = new Employee(30_000);
raise(emp);
System.out.println("Caller sees salary = " + emp.getSalary()); // 50000!`,
    options: [
      { id: 'A', text: '₹30,000' },
      { id: 'B', text: '₹50,000' },
      { id: 'C', text: '₹80,000' },
      { id: 'D', text: 'null' },
    ],
    correctAnswers: ['B'],
    rubric: ['Answers ₹50,000 and explains shared Heap object'],
    tags: ['PassByValue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-PBV-013',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Object reassignment scenario: You pass `Student s1` to a method that assigns the parameter to a `new Student()`. Will `s1` point to the new object afterward?',
    hint: 'Think stack slot copy vs caller variable.',
    mentalModel:
      'No — `s1` will still point to the original `Student`. Assigning `param = new Student()` only changes the local parameter variable inside the method, never the caller’s `s1` reference.',
    answerMarkdown: 'Java passed a copy of the address stored in `s1`, not a reference to the variable `s1` itself.',
    codeSnippet: `void reassign(Student s) {
    System.out.println("Inside before: " + s.getName()); // Original
    // Repoints ONLY the local parameter s to a brand-new Student on the Heap!
    s = new Student("New");
    System.out.println("Inside after:  " + s.getName()); // New
}

Student s1 = new Student("Original");
reassign(s1);
// Caller's s1 still holds the original Heap reference!
System.out.println("Caller sees:   " + s1.getName());    // Original!`,
    rubric: ['Answers No', 'Explains local parameter copy'],
    tags: ['PassByValue', 'Scenario'],
  }),
  q({
    questionId: 'CJ-PBV-014',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Array scenario: You pass `{10, 20, 30}` to a method that sets `a[0] = 100` and then runs `a = new int[]{40, 50, 60}`. What does the original array contain?',
    hint: 'Arrays are objects! Split line 1 (Heap mutation) from line 2 (local reassignment).',
    mentalModel:
      'It contains `{100, 20, 30}`. Arrays in Java are objects: setting `a[0] = 100` mutates the **shared array on the Heap**, which the caller sees. Reassigning `a = new int[]{40, 50, 60}` only repoints the local copy, so the caller’s array reference stays on `{100, 20, 30}`.',
    answerMarkdown: 'This is a favorite interview trick because both behaviors happen back-to-back in two lines of code.',
    codeSnippet: `void modify(int[] a) {
    // Step 1: Element mutation using [] -> modifies the SHARED array on the Heap!
    a[0] = 100;
    System.out.println("Inside after a[0]=100: " + Arrays.toString(a)); // [100, 20, 30]

    // Step 2: Reassignment using '=' -> ONLY repoints local parameter 'a' to a NEW array!
    a = new int[]{40, 50, 60};
    System.out.println("Inside after reassign: " + Arrays.toString(a)); // [40, 50, 60]
}

int[] arr = {10, 20, 30};
modify(arr);
// Caller STILL points to the first array — which had index 0 changed to 100!
System.out.println("Caller sees:           " + Arrays.toString(arr)); // [100, 20, 30]`,
    options: [
      { id: 'A', text: '{10, 20, 30}' },
      { id: 'B', text: '{40, 50, 60}' },
      { id: 'C', text: '{100, 20, 30}' },
      { id: 'D', text: '{100, 50, 60}' },
    ],
    correctAnswers: ['C'],
    rubric: ['Answers {100, 20, 30}', 'Separates element mutation vs reference reassignment'],
    tags: ['PassByValue', 'Scenario', 'Arrays'],
  }),
  q({
    questionId: 'CJ-PBV-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Swap scenario: You pass `emp1` and `emp2` to `swap(a, b)` which swaps their references inside. Will `emp1` and `emp2` be swapped after the call?',
    hint: 'Trace the temporary stack frame disappearing on return.',
    mentalModel:
      'No — `emp1` and `emp2` remain unchanged. `a` and `b` are just local copies of those references inside `swap()`, so swapping them has zero effect once the method returns.',
    answerMarkdown: 'To swap objects visibly in Java, swap their positions inside a shared `List` (`Collections.swap`) or array, or return a pair/record with the new order.',
    codeSnippet: `void swap(Employee a, Employee b) {
    // Only swaps the local copies inside swap()'s Stack frame:
    Employee temp = a;
    a = b;
    b = temp;
    System.out.println("Inside swap: a=" + a.getName() + ", b=" + b.getName()); // Bob, Alice
}

Employee emp1 = new Employee("Alice");
Employee emp2 = new Employee("Bob");
swap(emp1, emp2);
// Caller's variables were NEVER touched!
System.out.println("Caller: emp1=" + emp1.getName() + ", emp2=" + emp2.getName()); // Alice, Bob

// Working alternative: swap slots inside a shared array or List
Employee[] pair = { emp1, emp2 };
Employee tmp = pair[0];
pair[0] = pair[1];
pair[1] = tmp;
System.out.println("Array swapped: " + pair[0].getName() + ", " + pair[1].getName()); // Bob, Alice`,
    rubric: ['Answers No', 'Explains temporary local reference swap'],
    tags: ['PassByValue', 'Scenario', 'Swap'],
  }),
];
