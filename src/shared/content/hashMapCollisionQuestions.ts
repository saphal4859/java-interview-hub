import type { Question } from '../types.js';

const TS = '2026-12-29T08:15:00.000Z';
const BATCH = 'CJ-HMC-14';
const CONCEPT = 'core-java.collections.hashmap-collision-handling';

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
    groupName: 'Collections',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['HashMap', 'Collisions', 'Collections'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const HASHMAP_COLLISION_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-HMC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a hash collision in Java’s `HashMap`?',
    hint: 'Two **unequal keys** landing in the **exact same bucket index** — either from identical `hashCode()` **or** identical masked bits `(n - 1) & hash`!',
    mentalModel:
      'A **hash collision** happens whenever **two different (non-equal) keys map to the exact same bucket index** inside `HashMap`’s backing array. Interviewers love hearing *both* ways this can happen: **(1)** both keys return the **exact same 32-bit `hashCode()`** (famous example: `"FB"` and `"Ea"` both return `2236`!), **or (2)** they have completely *different* `hashCode()` values, **but** after masking with `(table.length - 1) & hash`, they end up at the **same bucket index** (inevitable by the **Pigeonhole Principle** whenever you store more than 16 keys in a 16-bucket table!). Collisions are completely normal and safe — `HashMap` never loses data.',
    answerMarkdown: [
      '- **Definition:** Two distinct keys (`k1.equals(k2) == false`) map to the **same bucket index**.',
      '- **Two causes:**',
      '  1. Same raw `hashCode()` (e.g., `"FB".hashCode() == "Ea".hashCode() == 2236`).',
      '  2. Different `hashCode()`, same lower bits after `(n - 1) & hash` (e.g., `hash 3` and `hash 19` both land in bucket `3` when `n = 16`).',
      '- **Why unavoidable:** `hashCode()` is a 32-bit `int` (~4.3B values) squeezed into a tiny array (16, 32, 64 buckets) — **Pigeonhole Principle**!',
    ].join('\n'),
    codeSnippet: `// Cause 1: Two DIFFERENT Strings produce the EXACT SAME 32-bit hashCode()!
System.out.println("FB hashCode: " + "FB".hashCode()); // 2236
System.out.println("Ea hashCode: " + "Ea".hashCode()); // 2236 (identical!)
System.out.println("FB.equals(Ea): " + "FB".equals("Ea")); // false -> HASH COLLISION!

// Cause 2: DIFFERENT hashCodes, SAME bucket index after masking with (table.length - 1)!
int tableLength = 16; // mask = 16 - 1 = 15 (binary: 0000_1111)
int bucketA = (tableLength - 1) & 3;   // 3  (binary: 0011 -> last 4 bits = 3)
int bucketB = (tableLength - 1) & 19;  // 19 (binary: 1_0011 -> last 4 bits = 3!)
System.out.println("bucketA=" + bucketA + ", bucketB=" + bucketB); // Both 3!`,
    rubric: ['Defines collision as unequal keys in same bucket', 'Mentions both identical hashCode and modulo/mask collision'],
    tags: ['HashMap', 'Collisions'],
  }),
  q({
    questionId: 'CJ-HMC-002',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does `HashMap` handle collisions internally?',
    hint: '**Separate chaining** inside each bucket (`Node.next` tail-append) + **Java 8+ Red-Black Tree** (`TREEIFY_THRESHOLD = 8`, `MIN_TREEIFY_CAPACITY = 64`, `UNTREEIFY_THRESHOLD = 6`) + **hash perturbation** & **resizing (`2×`)**!',
    mentalModel:
      'Java’s `HashMap` tackles collisions on **three levels**: **(1) Prevention first:** spreads the upper 16 bits down with **`(h = key.hashCode()) ^ (h >>> 16)`** and doubles capacity when `size > capacity × 0.75` so buckets stay short. **(2) Separate chaining:** when keys still collide, `HashMap` links them inside the same bucket via `Node.next` (tail-inserted in Java 8+, fixing Java 7’s resize infinite-loop bug), checking `hash` + `==` / `equals()` so unequal keys coexist cleanly. **(3) Worst-case protection (Java 8+):** if one bucket reaches **8 entries AND capacity ≥ 64**, it upgrades that bucket’s linked list into a **Red-Black Tree (`TreeNode`)**, turning worst-case lookup from **`O(n)`** down to **`O(log n)`** (and shrinks back to a list at **6** entries)!',
    answerMarkdown: [
      '1. **Reduce collisions upfront:** Bit-spreading `(h ^ (h >>> 16))` + `2×` resizing at load factor `0.75`.',
      '2. **Chaining inside the bucket:** Stores colliding `Node`s together via `next` pointers (Java 8+ appends at the **tail**).',
      '3. **Equality disambiguation:** Compares `node.hash == hash && (node.key == key || key.equals(node.key))`.',
      '4. **Red-Black Tree upgrade (Java 8+):** Converts bucket when **size ≥ 8 AND capacity ≥ 64** (`O(log n)` worst case); reverts to list at **6**.',
    ].join('\n'),
    codeSnippet: `// Visual layout of colliding entries inside HashMap.table:
// table[3] -> Node(hash, "FB", 1) -> Node(hash, "Ea", 2) -> null   // Linked list (< 8)
// table[7] -> TreeNode (Red-Black Tree of 9 colliding keys)        // >= 8 & cap >= 64

// OpenJDK collision thresholds:
// TREEIFY_THRESHOLD    = 8;
// UNTREEIFY_THRESHOLD  = 6;
// MIN_TREEIFY_CAPACITY = 64;`,
    rubric: ['Covers bit spreading + resizing', 'Covers chaining (tail-append)', 'Covers 8/64/6 treeification thresholds'],
    tags: ['HashMap', 'Collisions', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a bucket in `HashMap`, and how are multiple entries stored in the same bucket?',
    hint: 'A **bucket** is one slot `table[i]` in `Node<K,V>[] table` — holding `null`, **1 `Node`**, a **linked list** (via `next`), or a **Red-Black Tree (`TreeNode`)**!',
    mentalModel:
      'Think of a **bucket** as a single slot **`table[index]`** inside `HashMap`’s internal array (`Node<K, V>[] table`). When there’s no collision, that slot points to **just one `Node`**. When multiple keys hash to that same `index`, that bucket becomes the head of a **linked list** — each `Node` stores a **`next` pointer** to the next colliding entry — and in Java 8+, if that single bucket grows to **8+ entries (with capacity ≥ 64)**, the slot points to the root of a **balanced Red-Black Tree (`TreeNode`)** instead (which *also* keeps doubly-linked `prev`/`next` links internally for fast iteration and untreeifying!).',
    answerMarkdown: [
      '- **Bucket = `table[index]`** inside `transient Node<K, V>[] table`.',
      '- **4 possible states of a bucket slot:**',
      '  1. `null` (empty)',
      '  2. Single `Node<K, V>` (`next == null`)',
      '  3. Singly-linked list of `Node<K, V>` (`node1 → node2 → ... → node7`)',
      '  4. Balanced Red-Black Tree root (`TreeNode<K, V>`) once bucket size ≥ 8 & capacity ≥ 64.',
    ].join('\n'),
    codeSnippet: `// A Node holds 1 entry AND a 'next' link for collisions in the same bucket:
static class Node<K, V> {
    final int hash;   // Cached spread hash
    final K key;
    V value;
    Node<K, V> next;  // Points to the NEXT colliding entry in this same bucket!
}

// 4 possible states of any bucket slot table[i]:
//   1. null                 -> empty bucket
//   2. Node (next == null)  -> single entry (ideal O(1) case!)
//   3. Node -> Node -> ...  -> singly linked list (2 to 8 colliding entries)
//   4. TreeNode (root)      -> Red-Black Tree (>= 8 entries AND table.length >= 64)
//      (TreeNode extends LinkedHashMap.Entry which extends Node,
//       so it fits right inside the exact same Node<K, V>[] table array!)`,
    rubric: ['Defines bucket as table[index]', 'Lists empty, single Node, linked list, and TreeNode states'],
    tags: ['HashMap', 'Buckets', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMC-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is separate chaining, and how does `HashMap` use it?',
    hint: 'Contrast **Separate Chaining** (each bucket holds a collection/chain of entries — Java `HashMap`) vs **Open Addressing / Linear Probing** (probe next empty array slot — Java `ThreadLocalMap` / Python `dict`).',
    mentalModel:
      '**Separate chaining** is the collision-resolution strategy where **each array slot (bucket) owns an independent chain of entries** (a linked list, or a Red-Black Tree in Java 8+ `HashMap`). Instead of hunting for another empty slot elsewhere in the array (which is called **open addressing** — used in `ThreadLocalMap` and Python’s `dict`), colliding keys simply stay parked at their own home bucket! Why does Java’s `HashMap` prefer separate chaining? Deletions are trivial (just unlink a node — no tombstone markers!), performance degrades gracefully even past load factor `0.75`, and upgrading a hot bucket to a Red-Black Tree guarantees **`O(log n)`** worst-case behavior.',
    answerMarkdown: [
      '| Strategy | How Collisions Are Stored | Pros / Cons | Java Example |',
      '| :--- | :--- | :--- | :--- |',
      '| **Separate Chaining** | Each bucket holds a **linked list / tree** of colliding entries | Clean deletes, graceful degradation, `O(log n)` w/ tree · extra `next` pointers | **`HashMap`**, `ConcurrentHashMap` |',
      '| **Open Addressing** (Linear/Quadratic Probing) | Places colliding entry in the **next free array slot** | Better CPU cache locality, zero node pointers · needs tombstones on delete, sensitive to high load factor | `ThreadLocal.ThreadLocalMap` |',
    ].join('\n'),
    codeSnippet: `// 1. SEPARATE CHAINING (used by HashMap & ConcurrentHashMap):
//    Colliding keys stay at their HOME bucket in a linked list / Red-Black Tree:
//      table[0]: null
//      table[1]: [kA]
//      table[2]: [kB] -> [kC] -> [kD]   <-- all hashed to bucket 2!
//      table[3]: [kE]
//    Pros: simple deletes (just unlink node), works smoothly past 0.75 load factor.
//
// 2. OPEN ADDRESSING / LINEAR PROBING (used by ThreadLocal.ThreadLocalMap):
//    No linked list! If bucket[2] is taken, kC probes forward to bucket[3]:
//      table[0]: null
//      table[1]: [kA]
//      table[2]: [kB]   <-- home bucket
//      table[3]: [kC]   <-- pushed into next free slot!
//    Pros: great CPU cache locality, zero Node wrapper allocations.`,
    rubric: ['Defines separate chaining accurately', 'Contrasts with open addressing (e.g., ThreadLocalMap)'],
    tags: ['HashMap', 'Collisions', 'Algorithms'],
  }),
  q({
    questionId: 'CJ-HMC-005',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Java 8 handle collisions using linked lists and balanced trees?',
    hint: 'Explain **why it starts as a linked list** (Poisson math: tiny overhead!), **when it upgrades to Red-Black Tree (`8` & `64`)**, **how the tree orders colliding keys** (`hash` → `Comparable` → `tieBreakOrder`), and **when it downgrades (`6`)**!',
    mentalModel:
      'Java 8 uses a smart **hybrid** inside each bucket: **linked list first, Red-Black Tree only if needed**. With a normal `hashCode()` under load factor `0.75`, the chance of a single bucket ever hitting **8 entries** follows a Poisson distribution and is **less than 1 in 10 million** (`0.00000006`) — so paying extra memory for tree pointers (`parent`, `left`, `right`, `prev`, `red`) on small buckets would be wasteful! Only when a bucket *genuinely* suffers heavy collisions (**size ≥ 8 AND `table.length ≥ 64`**) does `treeifyBin()` convert it to a **Red-Black Tree** — slashing worst-case lookup from **`O(n)`** down to **`O(log n)`**! To order two keys that have the *exact same hash*, the tree uses **`Comparable.compareTo()`** if the keys share the same `Comparable` class; otherwise it falls back to class-name comparison and **`System.identityHashCode()`** (`tieBreakOrder`). When deletions shrink the bucket to **6**, it untreeifies back to a lightweight linked list.',
    answerMarkdown: [
      '- **Phase 1 (< 8 nodes):** Tail-appended singly-linked list (minimal memory, super fast for 1–7 nodes).',
      '- **Phase 2 (≥ 8 nodes AND capacity ≥ 64):** Converted to **Red-Black Tree (`TreeNode`)** → **`O(log n)`** guaranteed worst case (was `O(n)` in Java 7!).',
      '- **Ordering inside the tree (when hashes match):**',
      '  1. Compare `hash` values first.',
      '  2. If equal hash and keys are `Comparable` (same class) → call `compareTo()`.',
      '  3. Otherwise → deterministic `tieBreakOrder()` (class name, then `System.identityHashCode()`).',
      '- **Phase 3 (shrinks to ≤ 6 nodes):** Reverts to linked list (`UNTREEIFY_THRESHOLD = 6`).',
    ].join('\n'),
    codeSnippet: `// TreeNode is roughly 2× larger than a plain Node (extra left/right/parent/prev/red fields),
// so Java 8 ONLY treeifies rare pathological buckets:
//   - Linked list (0..7 nodes):      low memory, fast linear scan
//   - Red-Black Tree (>= 8 & >= 64): O(log n) lookup protects against HashDoS!
//   - Untreeifies at <= 6 nodes:     hysteresis gap avoids repeated conversions!

// Tip: Implementing Comparable on custom HashMap keys speeds up treeified buckets!
record TxKey(long timestamp, String id) implements Comparable<TxKey> {
    @Override
    public int compareTo(TxKey other) {
        return Comparator.comparingLong(TxKey::timestamp)
                         .thenComparing(TxKey::id)
                         .compare(this, other);
    }
}`,
    rubric: ['Explains hybrid linked list -> Red-Black Tree + why list first', 'Covers 8/64/6 thresholds + Comparable tie-break ordering'],
    tags: ['HashMap', 'Collisions', 'Java8'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-HMC-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens when two different keys have the same `hashCode()` but different `equals()` results?',
    hint: '**Both entries coexist safely** in the same bucket (`size` increments by 2) — neither overwrites the other!',
    mentalModel:
      '**Both entries are stored safely in the same bucket (`map.size()` = 2)!** Sharing a `hashCode()` only sends both keys to the same slot in `table[]`. Because `equals()` returns **`false`**, `HashMap` knows they are distinct keys — so it appends the second `Node` behind the first in that bucket’s chain (or inserts it into the bucket’s Red-Black Tree if treeified) without overwriting anything.',
    answerMarkdown: [
      '- **Data loss?** **None** — both keys and their values remain intact.',
      '- **Overwrite?** **No** — overwriting happens *only* when `equals()` returns `true`.',
      '- **Storage:** Chained together inside the same bucket (linked list → Red-Black Tree at ≥ 8 nodes & capacity ≥ 64).',
    ].join('\n'),
    codeSnippet: `// "Aa" and "BB" both produce hashCode() == 2112, but "Aa".equals("BB") is false!
System.out.println("Aa hash: " + "Aa".hashCode()); // 2112
System.out.println("BB hash: " + "BB".hashCode()); // 2112

Map<String, String> map = new HashMap<>();
map.put("Aa", "Alpha"); // Placed in bucket for hash 2112
map.put("BB", "Beta");  // Same bucket -> equals("Aa") is FALSE -> chained next to "Aa"!

System.out.println("size: " + map.size());        // 2 (NO overwrite, NO data loss!)
System.out.println("Aa -> " + map.get("Aa"));     // "Alpha"
System.out.println("BB -> " + map.get("BB"));     // "Beta"

// Overwrite happens ONLY if equals() returns true!
map.put("Aa", "Gamma");
System.out.println("Aa after overwrite: " + map.get("Aa")); // "Gamma" (size still 2!)`,
    rubric: ['Confirms both stored with no overwrite', 'Explains equals() prevents overwriting'],
    tags: ['HashMap', 'Collisions', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMC-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If multiple keys have the same hash code, how does `HashMap` retrieve the correct value?',
    hint: 'Trace **`getNode()`**: bucket jump → check first node (`hash` + `==` / `equals()`) → walk linked list or binary-search **Red-Black Tree** until `equals()` returns **`true`**!',
    mentalModel:
      'On `map.get(key)`, `HashMap` computes the spread `hash` and jumps straight to `table[(n - 1) & hash]`. First, it checks the **bucket head node** as a fast path (`first.hash == hash && (first.key == key || key.equals(first.key))`). If that’s not the one, it checks whether the bucket is a **`TreeNode`** — if yes, it does an **`O(log n)`** tree search calling `equals()` at matching hashes; otherwise it walks the linked list node-by-node via `e.next` until **`e.hash == hash && (e.key == key || key.equals(e.key))`** matches, and returns `e.value` (or `null` if it hits the end).',
    answerMarkdown: [
      '1. Compute `hash = hash(key)` and jump to bucket `table[(n - 1) & hash]`.',
      '2. Check the **first node**: `node.hash == hash && (node.key == key || key.equals(node.key))`.',
      '3. If not found and `first instanceof TreeNode` → call `getTreeNode()` (**`O(log n)`**).',
      '4. Otherwise → walk `e = e.next` sequentially checking `hash` + `==` / `equals()` (**`O(k)`** for bucket length `k`).',
      '5. Return `node.value` on match, or `null` if no node matches.',
    ].join('\n'),
    codeSnippet: `// Inside OpenJDK HashMap.getNode(Object key):
int hash = hash(key);
Node<K, V> first = table[(table.length - 1) & hash];

if (first != null) {
    // Step 1: Fast path — check the very first node in the bucket!
    if (first.hash == hash && (first.key == key || (key != null && key.equals(first.key)))) {
        return first.value;
    }
    // Step 2: Bucket has more entries -> branch to Red-Black Tree OR linked list:
    if (first.next != null) {
        if (first instanceof TreeNode) {
            return ((TreeNode<K, V>) first).getTreeNode(hash, key).value; // O(log n)!
        }
        // Walk linked list sequentially until hash + == / equals() matches:
        for (Node<K, V> e = first.next; e != null; e = e.next) {
            if (e.hash == hash && (e.key == key || (key != null && key.equals(e.key)))) {
                return e.value;
            }
        }
    }
}
return null; // Not found`,
    rubric: ['Traces bucket jump + fast hash/==/equals check', 'Distinguishes linked-list walk vs TreeNode search'],
    tags: ['HashMap', 'Collisions', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens when the number of entries in a bucket exceeds the treeification threshold of 8?',
    hint: '**WAIT — do NOT jump straight to “it turns into a Red-Black Tree”!** Check **`table.length < MIN_TREEIFY_CAPACITY (64)`** first!',
    mentalModel:
      'I always call out the classic trap! Exceeding `TREEIFY_THRESHOLD` (i.e., **inserting the 9th entry** into a single bucket — since OpenJDK checks `binCount >= TREEIFY_THRESHOLD - 1`) invokes **`treeifyBin(tab, hash)`**, which checks **one more condition** first: **`if (tab.length < 64)`** (`MIN_TREEIFY_CAPACITY`), it does **NOT** build a Red-Black Tree — instead it calls **`resize()`** to **double the table capacity** (`16 → 32`, or `32 → 64`), hoping the colliding entries spread across separate buckets! Only when **`table.length >= 64` *AND* the bucket has ≥ 8 nodes** does it actually convert the bucket into a **Red-Black Tree (`O(log n)`)**!',
    answerMarkdown: [
      '- **Condition checked inside `treeifyBin()`:**',
      '  - **Case A (`table.length < 64`):** **Resizes (doubles)** the table instead of treeifying (`16 → 32 → 64`)!',
      '  - **Case B (`table.length >= 64` AND bucket has ≥ 8 nodes):** Converts the bucket’s linked list into a **Red-Black Tree (`TreeNode`)**!',
      '- **Exact trigger count:** Inserting the **9th node** into a list of 8 (`binCount` starts at `0`, checks `binCount >= 7`).',
    ].join('\n'),
    codeSnippet: `// Exact OpenJDK 8+ decision inside HashMap.putVal() and treeifyBin():
//
// In putVal():
//   if (binCount >= TREEIFY_THRESHOLD - 1)   // 0-indexed: triggers on the 9th colliding node!
//       treeifyBin(tab, hash);
//
// In treeifyBin(Node<K,V>[] tab, int hash):
//   if (tab == null || (n = tab.length) < MIN_TREEIFY_CAPACITY) // 64
//       resize();        // Table is small (< 64) -> DOUBLE capacity to spread keys out!
//   else
//       /* convert bucket linked list into a balanced Red-Black Tree! */;
//
// Trace example starting at capacity 16:
//   - 9th key hits bucket 3 -> cap 16 < 64 -> RESIZES to 32 (NOT a tree yet!)
//   - Still colliding at 32 -> cap 32 < 64 -> RESIZES to 64 (NOT a tree yet!)
//   - Still >= 8 keys in 1 bucket at 64 -> NOW converts to Red-Black Tree!`,
    rubric: ['Distinguishes capacity < 64 (resizes!) vs capacity >= 64 (treeifies!)', 'Notes 9th node triggers treeifyBin()'],
    tags: ['HashMap', 'Collisions', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: What happens if a bucket is converted into a Red-Black Tree and the number of entries later decreases?',
    hint: 'Converts **back to a linked list** at **`UNTREEIFY_THRESHOLD = 6`** (either during **resizing/splitting** OR inside **`removeTreeNode()`** when the tree becomes small!).',
    mentalModel:
      'It **automatically untreeifies (converts back to a plain singly-linked list)** so you stop paying tree-rebalancing and extra memory costs! There are **two exact places** OpenJDK checks for this: **(1) During `resize()` split:** when a treeified bucket splits into `lo` and `hi` sub-buckets, if either half ends up with **`<= 6` nodes (`UNTREEIFY_THRESHOLD`)**, that half is immediately converted back to a plain linked list. **(2) During `remove()`:** if the tree becomes too small (root/left/right structure collapses in `removeTreeNode()`), it untreeifies back to a list. The gap between **8 (treeify)** and **6 (untreeify)** provides **hysteresis**, preventing wasteful thrashing if callers repeatedly add and remove right at the boundary!',
    answerMarkdown: [
      '- **Converts back to linked list** when bucket size drops to **`<= 6` (`UNTREEIFY_THRESHOLD = 6`)**.',
      '- **Where it happens:**',
      '  1. Inside `TreeNode.split()` during **`resize()`** when either split half has `<= 6` nodes.',
      '  2. Inside `TreeNode.removeTreeNode()` when removals leave the tree too shallow/small.',
      '- **Why `6` instead of `7`?** **Hysteresis gap (`8` vs `6`)** stops rapid add/remove loops from thrashing between tree and list.',
    ].join('\n'),
    codeSnippet: `// Full lifecycle of ONE hot bucket (assuming table.length >= 64):
//
//   1 .. 8 colliding entries  -> Singly Linked List (Node)
//   9th colliding entry       -> TREEIFIES into Red-Black Tree (TreeNode) -> O(log n)
//   shrinks to 7 or 8 entries -> STAYS a Red-Black Tree (prevents thrashing!)
//   shrinks to <= 6 entries   -> UNTREEIFIES back into plain Linked List (Node)!
//
// Where untreeification happens in OpenJDK:
//   1. TreeNode.split() during resize() -> if loCount <= 6 or hiCount <= 6, untreeify that half
//   2. TreeNode.removeTreeNode()        -> if tree becomes small/shallow, untreeify!`,
    rubric: ['States UNTREEIFY_THRESHOLD = 6', 'Explains hysteresis gap (8 vs 6) + resize split / remove triggers'],
    tags: ['HashMap', 'Collisions', 'Scenario'],
  }),
  q({
    questionId: 'CJ-HMC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: If a custom key class always returns the same hash code (e.g., `return 1;`), how will it affect `HashMap` performance, and how can you fix it?',
    hint: '**Every single entry dumps into ONE bucket!** Java 7: **`O(n)`**! Java 8+: **`O(log n)`** (after resizing to 64 & treeifying) — still vastly slower + heavier memory! Fix: **hash all identity fields** (`Objects.hash` / **`record`**) and implement **`Comparable`** if collisions are unavoidable.',
    mentalModel:
      'Returning a constant like `return 1;` is **technically legal** under Java’s contract (equal objects *do* return the same hash!), **but completely destroys `HashMap`’s performance**: *every single key* piles into **bucket `1`**, leaving all other buckets totally empty! In **Java 7**, every `put()`/`get()` collapses to **`O(n)`** linear scan. In **Java 8+**, once capacity reaches `64`, that single bucket treeifies into a Red-Black Tree — saving you down to **`O(log n)`**, *but* you still pay **2× memory per node** (`TreeNode`), tree rebalancing overhead, and ~20 comparisons per lookup on 1M entries instead of **`1`**. **How to fix it?** **(1)** Compute `hashCode()` using the exact same **immutable business-key fields** used in `equals()` (prefer `Objects.hash(a, b)` or a **Java `record`**!). **(2)** Keep keys immutable. **(3)** Never leave IDE stub `return 1;` / `return 0;` in production!',
    answerMarkdown: [
      '- **Contract valid?** Technically *yes* (no exception thrown) — **functionally terrible!**',
      '- **Performance impact (1,000,000 keys):**',
      '  - **Well-distributed hash:** ~1 comparison (**`O(1)`**).',
      '  - **Constant hash (Java 8+):** ~20 tree comparisons (**`O(log n)`**) + ~2× `TreeNode` memory + slow tree balancing on inserts (and note: `HashMap` still **resizes** blindly to `64` first even though all keys stay in bucket `1`!).',
      '  - **Constant hash (Java 7):** Up to 1,000,000 comparisons (**`O(n)`**).',
      '- **How to fix:** Use **immutable key fields** in `hashCode()` matching `equals()` — e.g., **`Objects.hash(field1, field2)`** or a **Java `record`**.',
    ].join('\n'),
    codeSnippet: `// WITHOUT proper hashCode() — ALL entries collide into bucket 1!
class TerribleKey {
    final String tenantId;
    final long orderId;
    TerribleKey(String t, long o) { this.tenantId = t; this.orderId = o; }
    @Override public int hashCode() { return 1; } // Destroys O(1) lookup!
    @Override public boolean equals(Object o) {
        return o instanceof TerribleKey k && orderId == k.orderId && Objects.equals(tenantId, k.tenantId);
    }
}

// WITH Java record — well-distributed hashCode(), matching equals(), immutable!
record GoodKey(String tenantId, long orderId) {}`,
    rubric: ['Notes legally valid yet destroys O(1)', 'Contrasts Java 7 O(n) vs Java 8 O(log n) + TreeNode overhead', 'Shows Objects.hash / record fix'],
    tags: ['HashMap', 'Collisions', 'Performance', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-HMC-011',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Two keys collide into the same bucket in a Java 8+ `HashMap` with `capacity = 32`. You insert a **9th colliding key** into that exact bucket. What happens immediately?',
    hint: 'Check **`MIN_TREEIFY_CAPACITY`** (`64`) vs current capacity (`32`)!',
    mentalModel:
      'Even though `binCount` triggers `treeifyBin()`, **`table.length (32) < MIN_TREEIFY_CAPACITY (64)`**! So `HashMap` **resizes `32 → 64`** *instead of* building a Red-Black Tree right away. Only if a **10th colliding key** still leaves ≥ 8 nodes in one bucket *at capacity `64`* does it actually treeify!',
    answerMarkdown: 'Since `capacity (32) < 64`, `treeifyBin()` calls **`resize()`** to double the table from **`32` to `64`** instead of converting the bucket to a Red-Black Tree.',
    codeSnippet: `// Trace what happens when table.length == 32 and a 9th colliding key arrives:
//
//   TREEIFY_THRESHOLD    = 8
//   MIN_TREEIFY_CAPACITY = 64
//
//   Step 1: binCount triggers treeifyBin(tab, hash)
//   Step 2: treeifyBin checks: is tab.length (32) < 64?  YES!
//   Step 3: Calls resize() -> table doubles 32 -> 64! (NO Red-Black Tree built yet!)
//
//   Why? Doubling the table is cheaper and usually spreads colliding keys apart.
//   Only if the bucket STILL has >= 8 nodes when capacity >= 64 does it treeify!`,
    options: [
      { id: 'A', text: 'The bucket immediately becomes a Red-Black Tree' },
      { id: 'B', text: 'The table resizes from `32` to `64` instead of treeifying' },
      { id: 'C', text: 'The 9th key is rejected with `IllegalStateException`' },
      { id: 'D', text: 'The bucket switches to open addressing (linear probing)' },
    ],
    correctAnswers: ['B'],
    rubric: ['Applies MIN_TREEIFY_CAPACITY = 64 before treeifying'],
    tags: ['HashMap', 'Collisions', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-HMC-012',
    difficulty: 'HARD',
    questionType: 'SINGLE_CHOICE',
    question: 'Inside a **treeified** `HashMap` bucket, two custom keys are **NOT `Comparable`**, have the **exact same `hashCode()`**, and are **not equal**. How does the Red-Black Tree decide which key goes left vs right?',
    hint: 'It needs a consistent total order even when keys don’t implement `Comparable`!',
    mentalModel:
      'A classic deep-internals question! When `hash` ties and keys don’t implement `Comparable` (or `compareTo` returns `0`), OpenJDK calls **`tieBreakOrder(Object a, Object b)`**: first comparing **class names** (`a.getClass().getName().compareTo(...)`), and if both are the same class, comparing **`System.identityHashCode(a)` vs `System.identityHashCode(b)`**!',
    answerMarkdown: 'It calls **`tieBreakOrder(a, b)`**, which compares class names and then **`System.identityHashCode()`** to establish a deterministic left/right branch order.',
    codeSnippet: `// OpenJDK HashMap.TreeNode.tieBreakOrder(Object a, Object b):
// Used ONLY when two keys in a Red-Black Tree have:
//   (1) the exact same hash, AND
//   (2) are NOT Comparable (or compareTo() returned 0), AND
//   (3) are NOT equal according to equals()!
static int tieBreakOrder(Object a, Object b) {
    int d;
    if (a == null || b == null ||
        (d = a.getClass().getName().compareTo(b.getClass().getName())) == 0) {
        // Same class -> deterministic tie-break via JVM identity hash code:
        d = (System.identityHashCode(a) <= System.identityHashCode(b) ? -1 : 1);
    }
    return d;
}`,
    options: [
      { id: 'A', text: 'It throws `ClassCastException` because keys must implement `Comparable`' },
      { id: 'B', text: 'It falls back to `tieBreakOrder()` using class name and `System.identityHashCode()`' },
      { id: 'C', text: 'It places every non-`Comparable` key on the left child permanently' },
      { id: 'D', text: 'It immediately converts the bucket back to a linked list' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows tieBreakOrder uses class name + System.identityHashCode'],
    tags: ['HashMap', 'Collisions', 'MCQ', 'Internals'],
  }),
  q({
    questionId: 'CJ-HMC-013',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does `HashMap` compute `(h = key.hashCode()) ^ (h >>> 16)` before masking with `(table.length - 1)`?',
    hint: 'Think about which bits `(16 - 1) = 0b1111` actually looks at!',
    mentalModel:
      'When the table is small (like `16` slots), `(n - 1) & hash` inspects **only the lowest 4 bits**! XORing the top 16 bits down (`h ^ (h >>> 16)`) lets **changes in the upper half of `hashCode()` influence bucket placement**, dramatically reducing collisions for patterned keys.',
    answerMarkdown: 'Bit spreading mixes the **upper 16 bits into the lower 16 bits** so keys that differ only in their high bits don’t all collide into the same bucket when `table.length` is small.',
    codeSnippet: `// Example: two keys that differ ONLY in their UPPER 16 bits:
int keyA = 0x0001_0005; // Lower 4 bits = 0101 (5)
int keyB = 0x0002_0005; // Lower 4 bits = 0101 (5)
int mask = 16 - 1;      // 0x0000_000F (ONLY looks at the lowest 4 bits!)

// WITHOUT spreading (key ^ (key >>> 16)):
System.out.println("No spread A: " + (mask & keyA)); // 5
System.out.println("No spread B: " + (mask & keyB)); // 5  <-- COLLISION!

// WITH spreading (key ^ (key >>> 16)):
int spreadA = keyA ^ (keyA >>> 16);
int spreadB = keyB ^ (keyB >>> 16);
System.out.println("Spread A:    " + (mask & spreadA)); // 4
System.out.println("Spread B:    " + (mask & spreadB)); // 7  <-- SPREAD APART!`,
    options: [
      { id: 'A', text: 'To encrypt keys for security against memory dumps' },
      { id: 'B', text: 'To mix upper 16 bits into lower bits and reduce bucket collisions when `table.length` is small' },
      { id: 'C', text: 'To ensure `hashCode()` never returns `0`' },
      { id: 'D', text: 'To convert `hashCode()` into a 64-bit `long`' },
    ],
    correctAnswers: ['B'],
    rubric: ['Explains upper-bit mixing for small power-of-2 masks'],
    tags: ['HashMap', 'Collisions', 'MCQ', 'Hashing'],
  }),
  q({
    questionId: 'CJ-HMC-014',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which statement about `HashMap`’s **linked list → Red-Black Tree** conversion is **true**?',
    hint: 'Check *why* Java chose **`8`** for `TREEIFY_THRESHOLD`!',
    mentalModel:
      'Under a well-distributed `hashCode()` and default load factor `0.75`, bucket lengths follow a Poisson distribution (`λ ≈ 0.5`). The probability of reaching **8 entries** in one bucket is **`0.00000006`** (less than 1 in 10 million!) — so normal `HashMap`s almost *never* treeify; the Red-Black Tree acts purely as a **worst-case safety net** against poor hashes or HashDoS attacks!',
    answerMarkdown: 'With a good `hashCode()`, reaching 8 collisions in a bucket happens `< 1 in 10⁷` times (Poisson math). Treeification exists primarily as a **worst-case `O(log n)` safety net** against poor hashes or DoS attacks.',
    codeSnippet: `// Poisson probability of bucket length k at load factor 0.75 (from OpenJDK HashMap Javadoc):
//   k = 0:  0.60653066   (~60.7% empty)
//   k = 1:  0.30326533   (~30.3% single node)
//   k = 2:  0.07581633   (~7.6%)
//   k = 3:  0.01263606   (~1.3%)
//   k = 8:  0.00000006   (< 1 in 10,000,000!)
//
// Takeaway:
//   With a good hashCode(), buckets almost NEVER reach 8 entries!
//   Java 8's Red-Black Tree is a safety net against bad hashCode() or HashDoS attacks.`,
    options: [
      { id: 'A', text: 'Most production `HashMap` buckets treeify as soon as `size > 8`' },
      { id: 'B', text: 'With a good `hashCode()`, buckets rarely reach 8 — the tree is a worst-case `O(log n)` safety net' },
      { id: 'C', text: 'Red-Black Trees are faster than linked lists even for 2 entries' },
      { id: 'D', text: '`HashMap` uses a Red-Black Tree for every bucket starting from Java 11' },
    ],
    correctAnswers: ['B'],
    rubric: ['Understands Poisson rare-collision rationale behind threshold 8'],
    tags: ['HashMap', 'Collisions', 'MCQ', 'Internals'],
  }),
];
