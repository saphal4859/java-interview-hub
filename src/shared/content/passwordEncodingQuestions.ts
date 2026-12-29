import type { Question } from '../types.js';

const TS = '2026-12-30T00:15:00.000Z';
const BATCH = 'SB-SEC-PWD-20';
const CONCEPT = 'spring.spring-security.password-encoding';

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
    groupName: 'Spring Security',
    codeSnippet: '',
    codeLang: 'java',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Spring Security', 'Password Encoding'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const PASSWORD_ENCODING_QUESTIONS: Question[] = [
  q({
    questionId: 'SB-SEC-PWD-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between encoding, encryption, and hashing?',
    answerMarkdown: `### Foundation: Never Mix These Three Up!

- **Encoding** (e.g., Base64, URL encoding): Converts format so data travels safely. **Easily reversible, no key needed.** ZERO security!
- **Encryption** (e.g., AES, RSA): Locks data with a **secret key** so you can **decrypt** it back later. Used for data you need to read again (e.g., credit cards, tokens).
- **Hashing** (e.g., BCrypt, Argon2, SHA-256): **One-way** math fingerprint. You can **never** get the original password back. Used for **passwords**!`,
    codeSnippet: `// Encoding   : Base64("secret") -> "c2VjcmV0"  (anyone can decode it!)
// Encryption : AES("secret", key) -> ciphertext (can decrypt with key)
// Hashing    : BCrypt("secret") -> "$2a$10$..." (ONE-WAY, cannot reverse!)`,
    codeLang: 'text',
    tags: ['Spring Security', 'Password Encoding', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-PWD-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Why must we never store passwords in plain text or even in fast hashes like MD5 or SHA-256?',
    answerMarkdown: `### Attackers Try Billions of Guesses Per Second

- **Plain text**: If your DB leaks, every user's password (which they reuse on email/banking!) is instantly exposed.
- **Fast hashes (MD5 / SHA-256)**: Designed for speed (file checksums). A modern GPU can test **billions** of MD5/SHA-256 guesses per second!
- **Adaptive slow hashes (BCrypt / Argon2)**: Intentionally **slow** and memory-hard, turning a 1-second crack into years.`,
    codeSnippet: `// WRONG: fast hash -> trivially cracked by GPU + rainbow tables
// SHA-256("password123") -> always same hash, billions/sec

// RIGHT: BCrypt -> salted + intentionally slow (~100ms per check)
PasswordEncoder encoder = new BCryptPasswordEncoder(12);
String hash = encoder.encode("password123");`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-PWD-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is a **salt** in password hashing, and why does BCrypt generate a different hash every time for the same password?',
    answerMarkdown: `### Preventing Rainbow Tables & Duplicate Detection

A **salt** is a unique random string added to a password **before** hashing.

- Without a salt: Two users with \`"password123"\` have the **exact same hash** — attackers spot them immediately and use precomputed **rainbow tables**.
- With a salt: \`BCrypt\` generates a **new random 16-byte salt** on every \`encode()\` call and **stores the salt inside the resulting hash string itself**! You don't need a separate \`salt\` column in your DB.`,
    codeSnippet: `BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

String h1 = encoder.encode("Pass@123");
String h2 = encoder.encode("Pass@123");
// h1.equals(h2) is FALSE (different random salts!)

// Yet BOTH return true with matches():
encoder.matches("Pass@123", h1); // true!
encoder.matches("Pass@123", h2); // true!`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-PWD-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the methods of Spring Security\'s `PasswordEncoder` interface?',
    answerMarkdown: `### Three Simple Methods

1. **\`encode(rawPassword)\`**: Hashes the plain-text password (used during signup / password reset).
2. **\`matches(rawPassword, encodedPassword)\`**: Hashes the login attempt using the salt inside \`encodedPassword\` and compares in **constant time** (prevents timing attacks).
3. **\`upgradeEncoding(encodedPassword)\`**: Optional (default \`false\`). Returns \`true\` if a stored hash uses an outdated cost factor and should be re-hashed on next login.`,
    codeSnippet: `// Signup: hash BEFORE saving to DB
user.setPassword(passwordEncoder.encode(req.rawPassword()));
userRepo.save(user);

// Login: NEVER call encode() and .equals()! Always use matches()!
boolean ok = passwordEncoder.matches(req.rawPassword(), user.getPassword());`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-PWD-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why does calling `passwordEncoder.encode(raw).equals(storedHash)` fail with BCrypt?',
    options: [
      { id: 'A', text: 'BCrypt only accepts uppercase passwords' },
      { id: 'B', text: 'Each encode() generates a new random salt, producing a different hash string' },
      { id: 'C', text: 'encode() encrypts using the current timestamp in milliseconds' },
      { id: 'D', text: 'storedHash is always Base64 encoded twice' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Always Use \`matches()\`

Because BCrypt generates a fresh random salt on every \`encode()\`, two calls with the same password yield different strings. \`matches(raw, storedHash)\` extracts the salt **from \`storedHash\`**, hashes \`raw\` with it, and compares safely.`,
    codeSnippet: `// WRONG: almost always false!
passwordEncoder.encode(raw).equals(storedHash);

// RIGHT: extracts salt from storedHash and compares in constant time
passwordEncoder.matches(raw, storedHash);`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'MCQ'],
  }),
  q({
    questionId: 'SB-SEC-PWD-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What do the parts of a BCrypt hash string `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy` mean?',
    answerMarkdown: `### Anatomy of a BCrypt Hash (Always 60 Characters)

- **\`$2a$\`** — Algorithm version (\`2a\` / \`2b\`).
- **\`10$\`** — **Cost factor** (work factor): means \`2^10 = 1,024\` rounds of hashing.
- **Next 22 chars** (\`N9qo8uLOickgx2ZMRZoMye\`) — Base64-encoded **random salt**.
- **Last 31 chars** (\`IjZAgcfl7p92ldGxad68LJZdL17lhWy\`) — The resulting **password hash**.

Remember: always size your DB password column to at least \`VARCHAR(60)\` (or \`VARCHAR(100+)\` if using \`{bcrypt}\`/\`{argon2}\` prefixes).`,
    codeSnippet: `$2a$  10$  N9qo8uLOickgx2ZMRZoMye  IjZAgcfl7p92ldGxad68LJZdL17lhWy
 |     |             |                            |
algo  cost       22-char salt               31-char hash`,
    codeLang: 'text',
    tags: ['Spring Security', 'Password Encoding', 'Foundation'],
  }),
  q({
    questionId: 'SB-SEC-PWD-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `DelegatingPasswordEncoder`, and why is it Spring Security\'s default recommendation?',
    answerMarkdown: `### Future-Proof Password Hashing

\`DelegatingPasswordEncoder\` stores a **prefix tag** in front of every hash, like \`{bcrypt}...\` or \`{argon2}...\`.

- **Encoding**: Uses the default algorithm (currently \`{bcrypt}\`).
- **Matching**: Reads the \`{id}\` prefix of the stored hash and picks the matching encoder automatically!

This lets you keep **old users working** with \`{bcrypt}\` while seamlessly migrating **new users and resets** to \`{argon2}\` without forcing everyone to reset their password.`,
    codeSnippet: `@Bean
PasswordEncoder passwordEncoder() {
    // Default is {bcrypt}, also knows how to verify {argon2}, {pbkdf2}, {scrypt}
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}

// Stored in DB:
// "{bcrypt}$2a$10$..."  -> verified by BCryptPasswordEncoder
// "{argon2}$argon2id$..." -> verified by Argon2PasswordEncoder`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Compare `BCrypt`, `Argon2`, `PBKDF2`, and `SCrypt` — which should you pick today?',
    answerMarkdown: `### Choosing the Right Password Hash

| Algorithm | Key Strength | Notes |
|---|---|---|
| **BCrypt** | Proven, widely supported | CPU-hard, **72-byte password limit**. Great default! |
| **Argon2id** | **OWASP #1 recommendation** | CPU **and memory-hard** (resists GPU/ASIC cracking best). |
| **PBKDF2** | FIPS compliant | Required in some government/banking audits; weaker vs GPUs. |
| **SCrypt** | Memory-hard | Good, though Argon2id is newer and preferred. |`,
    codeSnippet: `// Modern choice (Spring Security 6+) - requires BouncyCastle dependency
@Bean
PasswordEncoder passwordEncoder() {
    return Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
}

// Classic rock-solid choice (zero extra dependencies)
@Bean
PasswordEncoder bcryptEncoder() {
    return new BCryptPasswordEncoder(12); // ~200-300ms target per check
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the BCrypt 72-byte limit, and why is it an interview favorite?',
    answerMarkdown: `### Silent Truncation Hazard

Classic BCrypt only looks at the **first 72 bytes** of a password (bytes, not characters — emojis/UTF-8 take multiple bytes!).

- In older implementations, bytes 73+ were silently ignored (two long passwords sharing the same first 72 bytes matched!).
- Modern Spring Security \`BCryptPasswordEncoder\` validates password length (or you should enforce a max length like 72 bytes / pre-hash with SHA-256 carefully, or switch to **Argon2** which has no 72-byte limit).`,
    codeSnippet: `// Enforcing safe length on signup DTO
public record SignupRequest(
    @Email String email,
    @Size(min = 12, max = 72) String password
) {}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `cost factor` (strength) in `BCryptPasswordEncoder`, and how should you tune it?',
    answerMarkdown: `### Balancing Security vs CPU / DoS

Every **+1** to the cost factor **doubles** the CPU time:
- Default \`10\` -> \`2^10 = 1,024\` rounds (~70–100ms).
- \`12\` -> \`2^12 = 4,096\` rounds (~250–400ms).
- \`16\` -> **several seconds** per login — dangerous! A few concurrent logins will max out 100% CPU (self-inflicted DoS)!

**Rule of thumb:** Pick the highest cost that takes **~200–400ms** on your **production** hardware.`,
    codeSnippet: `// Too weak:   new BCryptPasswordEncoder(4)   -> brute-forced quickly
// Balanced:   new BCryptPasswordEncoder(12)  -> ~250ms per check
// Too slow:   new BCryptPasswordEncoder(16)  -> blocks CPU for seconds!`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **timing attack**, and how does `PasswordEncoder.matches()` prevent it?',
    answerMarkdown: `### Don't Leak How Many Characters Matched

Normal \`String.equals()\` returns \`false\` on the **very first wrong character**. Attackers measuring response time to microseconds can guess a secret character by character!

Spring Security uses **constant-time comparison** (\`MessageDigest.isEqual(...)\`) so checking a match that fails on byte 1 takes the exact same time as byte 31.`,
    codeSnippet: `// Inside Spring Security: constant-time byte comparison
boolean equal = MessageDigest.isEqual(expectedBytes, actualBytes);
// Always inspects every byte regardless of where a mismatch occurs`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does Spring Security prevent **user enumeration** timing attacks on login?',
    answerMarkdown: `### Don't Reveal Whether an Email Exists

Suppose a user tries to log in with \`nonexistent@example.com\`:
- If you return immediately without calling \`BCrypt\`, the response takes **5ms**.
- If the email exists, BCrypt runs and takes **250ms**.
- Attackers measure that gap to harvest valid user emails!

Spring Security's \`DaoAuthenticationProvider\` prevents this by running a **dummy BCrypt check** (\`userNotFoundEncodedPassword\`) even when the username doesn't exist.`,
    codeSnippet: `// Conceptual behavior inside DaoAuthenticationProvider
if (user == null) {
    // Runs BCrypt against a dummy hash so latency matches a real user!
    passwordEncoder.matches(presentedPassword, userNotFoundEncodedPassword);
    throw new BadCredentialsException("Invalid username or password");
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What does the error `"There is no PasswordEncoder mapped for the id \"null\""` mean?',
    answerMarkdown: `### Classic Beginner Error!

You are using \`DelegatingPasswordEncoder\` (the default), and the password stored in your DB or in-memory user has **no \`{id}\` prefix** (e.g., plain \`"secret"\` or a raw \`$2a$10$...\` hash without \`{bcrypt}\`).

### Fixes
1. Store passwords with the prefix: \`"{bcrypt}$2a$10$..."\` (by encoding via the \`DelegatingPasswordEncoder\` bean).
2. Or explicitly declare a \`BCryptPasswordEncoder\` bean if all DB hashes are raw BCrypt without \`{bcrypt}\`.`,
    codeSnippet: `// Fix A: Prefix stored hashes when using DelegatingPasswordEncoder
String dbHash = "{bcrypt}$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

// Fix B: Declare BCryptPasswordEncoder bean if legacy DB has raw "$2a$..." hashes
@Bean
PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is `NoOpPasswordEncoder`, and why must it NEVER be used in production?',
    answerMarkdown: `### Plain-Text Storage (Deprecated)

\`NoOpPasswordEncoder\` stores and compares passwords **in plain text** (\`raw.equals(stored)\`). It is \`@Deprecated\` and exists only for legacy examples or quick unit tests.

Even in tests, prefer \`BCryptPasswordEncoder(4)\` (fast but still real hashing) or \`{noop}\` only in throwaway local demos.`,
    codeSnippet: `// NEVER in production!
// PasswordEncoder bad = NoOpPasswordEncoder.getInstance();`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding'],
  }),
  q({
    questionId: 'SB-SEC-PWD-015',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your legacy database stores passwords as SHA-256 (or MD5), and you must migrate all users to BCrypt/Argon2 with ZERO downtime and without forcing password resets. How do you do it?',
    answerMarkdown: `### Progressive Re-Hashing on Login (Lazy Migration)

Use \`DelegatingPasswordEncoder\` + \`UserDetailsPasswordService\`:
1. Prefix existing legacy hashes in the DB with \`{SHA-256}\` (or \`{MD5}\`).
2. Configure \`DelegatingPasswordEncoder\` with \`{bcrypt}\` (or \`{argon2}\`) as the **default encoder** and register the legacy encoder in the map.
3. On each successful login, Spring Security calls \`upgradeEncoding()\` — sees \`{SHA-256}\` != default \`{bcrypt}\` — and automatically calls \`UserDetailsPasswordService.updatePassword(user, newBcryptHash)\`!`,
    codeSnippet: `@Service
class PasswordUpgradeService implements UserDetailsPasswordService {
    private final UserRepository userRepo;

    @Override
    public UserDetails updatePassword(UserDetails user, String newEncodedPassword) {
        User entity = userRepo.findByEmail(user.getUsername()).orElseThrow();
        entity.setPassword(newEncodedPassword); // now "{bcrypt}$2a$..."!
        userRepo.save(entity);
        return entity;
    }
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-PWD-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Every user signup fails with `DataIntegrityViolationException: value too long for type character varying(50)`. What happened?',
    answerMarkdown: `### Column Too Short for Hash

A raw BCrypt hash is **60 characters** long; with the \`{bcrypt}\` prefix it is **68 characters**. Argon2id hashes are often **95–120 characters**.

Expand the DB column to \`VARCHAR(255)\` so you never hit length limits when upgrading algorithms later.`,
    codeSnippet: `-- Migration fix: give plenty of room for {bcrypt}, {argon2}, etc.
ALTER TABLE users
  ALTER COLUMN password_hash TYPE VARCHAR(255);`,
    codeLang: 'sql',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-PWD-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A user sets their password to `"MyPass"`, you save it, and then every login returns `401 Bad Credentials`. Inspecting the DB shows `"{bcrypt}$2a$10$..."` changed TWICE on update. What bug happened?',
    answerMarkdown: `### Double-Encoding Bug

Someone called \`passwordEncoder.encode(user.getPassword())\` inside a general \`updateUser()\` method — so when updating the user's phone number or profile, their **already-hashed password got hashed a second time**!

### Fix
Only encode a password in dedicated **signup** / **change-password** / **reset-password** flows where a raw password DTO arrives.`,
    codeSnippet: `// BAD: re-hashes existing hash on profile update!
user.setPhone(req.phone());
user.setPassword(encoder.encode(user.getPassword()));

// GOOD: separate updateProfile() from changePassword()
void changePassword(User user, String rawNewPassword) {
    user.setPassword(encoder.encode(rawNewPassword));
    userRepo.save(user);
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-PWD-018',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your login endpoint CPU spikes to 100% during a small load test of 50 concurrent users. What in password encoding could cause this?',
    answerMarkdown: `### BCrypt Cost Factor Too High + Brute Force

1. Someone configured \`BCryptPasswordEncoder(15)\` or \`(16)\` — each login burns several seconds of CPU on a single thread, starving the whole server.
2. No **rate limiting** on \`/auth/login\`, allowing attackers to trigger thousands of expensive BCrypt hashes per second.

### Fix
Benchmark cost to **~200–350ms** (usually \`10\`–\`12\`) and add IP/account rate limiting on login.`,
    codeSnippet: `// Benchmark on target production container!
long start = System.currentTimeMillis();
new BCryptPasswordEncoder(12).encode("benchmark-pass");
System.out.println("Took ms: " + (System.currentTimeMillis() - start));`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-PWD-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How should you store and verify API keys or password-reset tokens in the database compared to user passwords?',
    answerMarkdown: `### High-Entropy Random Tokens vs Low-Entropy Passwords

- **User passwords** are short and guessable -> require **slow** salted hashing (**BCrypt / Argon2**).
- **API keys / reset tokens** are 256-bit cryptographically random strings -> cannot be brute-forced -> **fast SHA-256 hash** is safe and lets you look up the token directly by indexed hash in \`O(1)\`! Never store reset tokens or API keys in plain text.`,
    codeSnippet: `// Generating a 256-bit secure reset token
byte[] bytes = new byte[32];
new SecureRandom().nextBytes(bytes);
String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

// Store ONLY SHA-256(rawToken) in DB (send rawToken once via email/response)`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
  q({
    questionId: 'SB-SEC-PWD-020',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Spring Security unit test suite takes 45 seconds because it creates 200 test users with `BCryptPasswordEncoder(12)`. How do you speed up tests without weakening production security?',
    answerMarkdown: `### Profile-Based Test Encoder

- Production keeps \`BCryptPasswordEncoder(12)\` (or \`Argon2id\`).
- In the \`test\` profile, swap in a low-cost \`BCryptPasswordEncoder(4)\` (~1ms per hash) — still tests the **real hashing and \`matches()\` flow**, just 100x faster!`,
    codeSnippet: `@Configuration
@Profile("test")
class TestSecurityConfig {
    @Bean
    @Primary
    PasswordEncoder fastTestPasswordEncoder() {
        // Real BCrypt behavior, ~1ms per hash instead of ~300ms
        return new BCryptPasswordEncoder(4);
    }
}`,
    codeLang: 'java',
    tags: ['Spring Security', 'Password Encoding', 'Scenario'],
  }),
];
