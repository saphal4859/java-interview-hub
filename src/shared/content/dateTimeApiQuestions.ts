import type { Question } from '../types.js';

const TS = '2026-12-29T11:30:00.000Z';
const BATCH = 'CJ-DTA-19';
const CONCEPT = 'core-java.java-8-features.date-and-time-api';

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
    groupName: 'Java 8+ features',
    codeSnippet: '',
    codeLang: 'java',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Java8', 'DateTime', 'java.time'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const DATE_TIME_API_QUESTIONS: Question[] = [
  q({
    questionId: 'CJ-DTA-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the Java 8 Date and Time API, and why was it introduced?',
    hint: 'The **`java.time` package (JSR-310, inspired by Joda-Time)** — replacing broken, mutable, thread-unsafe `Date`, `Calendar`, and `SimpleDateFormat`!',
    mentalModel:
      'Java 8 introduced the **`java.time` package** (specified by **JSR-310** and led by the creator of Joda-Time, Stephen Colebourne) to completely replace Java’s notorious legacy classes: `java.util.Date`, `Calendar`, and `SimpleDateFormat`. The old API was **mutable, NOT thread-safe** (`SimpleDateFormat` crashes or corrupts dates across threads!), confusing (`Date` started years at `1900` and months at `0`!), and terrible with time zones. **`java.time`** is **immutable, thread-safe, ISO-8601 compliant, fluent, and crystal-clear** — separating human dates (`LocalDate`), wall-clock times (`LocalTime`), machine timestamps (`Instant`), and time zones (`ZonedDateTime`) cleanly!',
    answerMarkdown: [
      '- **Package:** `java.time` (JSR-310, ISO-8601 based).',
      '- **Key types:** `LocalDate`, `LocalTime`, `LocalDateTime`, `ZonedDateTime`, `OffsetDateTime`, `Instant`, `Period`, `Duration`, `DateTimeFormatter`.',
      '- **Why introduced:** Legacy `Date`/`Calendar`/`SimpleDateFormat` were mutable, thread-unsafe, 0-indexed-month confusing, and lacked clean time-zone & DST handling.',
    ].join('\n'),
    codeSnippet: `// WITHOUT java.time (legacy pain — mutable, year offset 1900, month 0-indexed!):
Date legacy = new Date(126, 11, 29); // Year = 1900 + 126 = 2026, Month 11 = DECEMBER!
legacy.setMonth(0);                  // Mutates the object in place! (hidden shared-state bug)

// WITH java.time (immutable, thread-safe, 1-indexed months, crystal clear!):
LocalDate today = LocalDate.of(2026, Month.DECEMBER, 29); // or LocalDate.of(2026, 12, 29)
LocalDate nextWeek = today.plusDays(7);                   // Returns NEW object!
System.out.println(today);    // 2026-12-29 (unchanged!)
System.out.println(nextWeek); // 2027-01-05`,
    rubric: ['Names java.time / JSR-310', 'Explains flaws of Date/Calendar/SimpleDateFormat'],
    tags: ['DateTime', 'Java8', 'Fundamentals'],
  }),
  q({
    questionId: 'CJ-DTA-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the advantages of the new Date and Time API over the old `Date` and `Calendar` classes?',
    hint: 'Hit **immutability & thread-safety**, **1-indexed months**, **clear separation of concepts**, **fluent API**, and **proper timezone / DST support**!',
    mentalModel:
      'I contrast them across **six concrete wins** every backend developer feels immediately: **(1) Immutable & thread-safe** — `DateTimeFormatter` can safely be a `static final` constant across 1,000 threads (unlike `SimpleDateFormat`, which silently corrupted dates in prod!). **(2) Sane numbering:** months are **`1..12`** (January = `1`, not `0`!) and years are real years (`2026`, not `126`!). **(3) Explicit types:** separates *date-only*, *time-only*, *UTC timestamp*, and *zoned datetime*. **(4) Fluent calculations:** `.plusDays(7).minusMonths(1).withDayOfMonth(1)`. **(5) Rich time-zone & DST handling** via IANA zones (`Asia/Kolkata`, `America/New_York`). **(6) Nanosecond precision** (old `Date` only had milliseconds!).',
    answerMarkdown: [
      '| Aspect | Legacy (`Date`, `Calendar`, `SimpleDateFormat`) | Modern (`java.time`) |',
      '| :--- | :--- | :--- |',
      '| **Mutability** | Mutable (silent shared-state bugs!) | **Immutable** (every method returns a new instance) |',
      '| **Thread-safety** | **`SimpleDateFormat` is NOT thread-safe!** | **100% Thread-safe** (`DateTimeFormatter` reusable) |',
      '| **Month numbering** | **`0`-indexed** (`0` = Jan, `11` = Dec!) | **`1`-indexed** (`1` = Jan, `12` = Dec) |',
      '| **Precision** | Milliseconds only | **Nanoseconds** |',
      '| **Time zones / DST** | Confusing, error-prone | Clean `ZoneId`, `ZonedDateTime`, `OffsetDateTime` |',
      '| **API design** | Imperative `cal.add(...)` | Fluent `date.plusDays(7).withYear(2027)` |',
    ].join('\n'),
    codeSnippet: `// Thread-safe reusable formatter (unlike SimpleDateFormat which corrupts dates under load!)
private static final DateTimeFormatter ISO_DATE = DateTimeFormatter.ISO_LOCAL_DATE;

// Immutable fluent chaining — original 'base' stays completely untouched!
LocalDate base = LocalDate.of(2026, 12, 1);
LocalDate nextBilling = base
    .plusMonths(1)       // 2027-01-01
    .withDayOfMonth(15); // 2027-01-15

System.out.println("Original: " + base.format(ISO_DATE));        // 2026-12-01
System.out.println("Next:     " + nextBilling.format(ISO_DATE)); // 2027-01-15`,
    rubric: ['Covers immutability, thread-safe formatter, 1-indexed months, nanosecond precision, and time zones'],
    tags: ['DateTime', 'Comparison'],
  }),
  q({
    questionId: 'CJ-DTA-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `LocalDate`, `LocalTime`, and `LocalDateTime`?',
    hint: 'All three have **NO time zone**! **`LocalDate`** = date only · **`LocalTime`** = time only · **`LocalDateTime`** = date + time combined.',
    mentalModel:
      'The word **“Local”** means **NO time zone and NO UTC offset** — think of reading a wall calendar or wall clock without knowing *which country* you’re in! **`LocalDate`** stores **only year-month-day** (perfect for birthdays, holidays, invoice due dates). **`LocalTime`** stores **only hour-minute-second-nanosecond** (perfect for daily store opening hours like `09:00`–`21:00`). **`LocalDateTime`** combines **both** (fine for local alarms or scheduling before attaching a zone — *do NOT store server event timestamps in `LocalDateTime` without a time zone! Prefer **`Instant`** or **`OffsetDateTime`** for DB timestamps!*).',
    answerMarkdown: [
      '| Class | Stores | Time Zone? | Best Real-World Use |',
      '| :--- | :--- | :--- | :--- |',
      '| **`LocalDate`** | `YYYY-MM-DD` | No | Birthdays, public holidays, billing dates |',
      '| **`LocalTime`** | `HH:mm:ss.nnn` | No | Office hours, daily cron cutoffs |',
      '| **`LocalDateTime`** | `YYYY-MM-DDTHH:mm:ss.nnn` | No | Local calendar appointment (combine with `ZoneId`!) |',
    ].join('\n'),
    codeSnippet: `// None of the "Local*" classes carry a time zone or UTC offset!
LocalDate date = LocalDate.of(2026, 12, 29);        // Date only: 2026-12-29
LocalTime time = LocalTime.of(14, 30, 0);           // Time only: 14:30
LocalDateTime dt = LocalDateTime.of(date, time);    // Combined:  2026-12-29T14:30

// You can also extract parts easily:
System.out.println(dt.toLocalDate()); // 2026-12-29
System.out.println(dt.toLocalTime()); // 14:30

// Backend tip: for DB audit columns (created_at, updated_at), prefer Instant or OffsetDateTime!`,
    rubric: ['Distinguishes date, time, datetime + stresses none carry a time zone'],
    tags: ['DateTime', 'Comparison'],
  }),
  q({
    questionId: 'CJ-DTA-004',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ZonedDateTime` and `OffsetDateTime`?',
    hint: '**`OffsetDateTime`** stores a **fixed UTC offset (`+05:30`, `-04:00`) — NO DST rules!** **`ZonedDateTime`** stores a full **IANA `ZoneId` (`Asia/Kolkata`, `America/New_York`) — handles DST transitions automatically!**',
    mentalModel:
      'Think of **`OffsetDateTime`** as **`LocalDateTime` + a fixed numeric offset from UTC** (like `2026-12-29T10:00+05:30`). It represents an exact point on the timeline and maps cleanly to **PostgreSQL `TIMESTAMPTZ` and JSON ISO-8601 APIs**, *but it knows nothing about Daylight Saving Time (DST) rules*! **`ZonedDateTime`** adds the **full IANA region `ZoneId`** (like `America/New_York` or `Europe/London`), which carries **full historical & DST rules** — so adding 1 day across a spring-forward DST night automatically shifts from `-05:00` (EST) to `-04:00` (EDT)! Rule of thumb: **`OffsetDateTime`/`Instant` for APIs, Kafka events & databases**; **`ZonedDateTime` for user calendars, scheduling & DST math!**',
    answerMarkdown: [
      '| Aspect | `OffsetDateTime` | `ZonedDateTime` |',
      '| :--- | :--- | :--- |',
      '| **Zone info** | Fixed **`ZoneOffset`** (e.g., `+05:30`, `-04:00`) | Full **`ZoneId`** (e.g., `America/New_York`) |',
      '| **Handles DST rules?** | **No** (fixed offset forever) | **Yes** (auto-adjusts offset on DST!) |',
      '| **Best for** | **REST JSON payloads, DB `TIMESTAMPTZ`, Kafka events** | **User calendars, flight times, recurring reminders** |',
    ].join('\n'),
    codeSnippet: `// OffsetDateTime: fixed UTC offset (+05:30) — NO DST rules!
// Ideal for REST JSON payloads, Kafka events, and SQL TIMESTAMPTZ columns.
OffsetDateTime odt = OffsetDateTime.of(2026, 12, 29, 10, 0, 0, 0, ZoneOffset.of("+05:30"));
System.out.println(odt); // 2026-12-29T10:00+05:30

// ZonedDateTime: full IANA region rules — handles DST automatically!
ZoneId ny = ZoneId.of("America/New_York");
ZonedDateTime beforeDst = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ny); // -05:00 (EST)
ZonedDateTime afterDst  = beforeDst.plusDays(1);                         // -04:00 (EDT)!

System.out.println("Before DST: " + beforeDst); // 2026-03-07T12:00-05:00[America/New_York]
System.out.println("After DST:  " + afterDst);  // 2026-03-08T12:00-04:00[America/New_York]`,
    rubric: ['Fixed ZoneOffset vs full IANA ZoneId + DST handling', 'Backend use case guidance (DB/API vs calendar)'],
    tags: ['DateTime', 'TimeZones', 'Comparison'],
  }),
  q({
    questionId: 'CJ-DTA-005',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the purpose of the `Instant` class?',
    hint: 'A **machine-readable UTC timestamp** representing **exact nanoseconds since the Unix Epoch (`1970-01-01T00:00:00Z`)** — best default for logs, DB audit fields, and distributed events!',
    mentalModel:
      '**`Instant`** is a **single unambiguous point on the global UTC timeline** — stored as `(epochSecond, nano)` since `1970-01-01T00:00:00Z`! Because it has no local timezone ambiguity and no DST jumps, **`Instant.now()` is the gold standard in backend microservices** for: **`created_at` / `updated_at` DB columns**, **Kafka event timestamps**, **JWT expiry checks**, and **measuring elapsed time / logs**! Convert `Instant` to `ZonedDateTime` *only at the UI/display edge* using the user’s `ZoneId`.',
    answerMarkdown: [
      '- **Represents:** Exact point on the **UTC timeline** (`seconds` + `nanos` since `1970-01-01T00:00:00Z`).',
      '- **Best for:** Backend persistence (`TIMESTAMPTZ`), audit logs, distributed events, token TTLs.',
      '- **Conversion:** `instant.atZone(ZoneId.of("Asia/Kolkata"))` → `ZonedDateTime`.',
      '- **Limitation:** Does **not** support calendar units like `plusMonths()` or `plusYears()` (throws **`UnsupportedTemporalTypeException`** — convert to `ZonedDateTime` first!).',
    ].join('\n'),
    codeSnippet: `// Instant = unambiguous UTC machine timestamp (seconds + nanos since 1970-01-01T00:00:00Z)
Instant now = Instant.now();                          // e.g. 2026-12-29T06:18:43.123Z
long epochMillis = now.toEpochMilli();
Instant expiresAt = now.plus(Duration.ofMinutes(15)); // e.g. JWT expiry time

System.out.println("UTC now: " + now);
System.out.println("Expired? " + Instant.now().isAfter(expiresAt)); // false

// Convert UTC Instant to a human timezone ONLY at the display edge:
ZonedDateTime ist = now.atZone(ZoneId.of("Asia/Kolkata"));
System.out.println("IST display: " + ist);

// TRAP: Instant does NOT support calendar months/years:
// now.plus(1, ChronoUnit.MONTHS); // Throws UnsupportedTemporalTypeException!`,
    rubric: ['Explains UTC epoch point (seconds+nanos)', 'Mentions backend storage + no month/year arithmetic'],
    tags: ['DateTime', 'Instant'],
  }),
  q({
    questionId: 'CJ-DTA-006',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `Period` and `Duration`?',
    hint: '**`Period` = calendar/human date-based (`years, months, days`)** for `LocalDate`. **`Duration` = exact time/machine-based (`seconds, nanos`)** for `Instant`, `LocalTime`, `LocalDateTime`!',
    mentalModel:
      'Cleanest mental split in `java.time`: **`Period`** measures **human calendar units — years, months, and days** (ideal for ages, subscriptions, billing cycles, and **`LocalDate`** — respecting variable 28/30/31-day months and leap years!). **`Duration`** measures **exact elapsed machine time — hours, minutes, seconds, and nanoseconds** (ideal for timeouts, SLAs, **`Instant`**, **`LocalTime`**, and **`LocalDateTime`**!). Don’t mix them: calling **`Duration.between(localDate1, localDate2)` throws `UnsupportedTemporalTypeException`!**',
    answerMarkdown: [
      '| Aspect | `Period` | `Duration` |',
      '| :--- | :--- | :--- |',
      '| **Units** | **Years, Months, Days** (calendar-based) | **Seconds, Nanoseconds** (hours/mins/days = fixed 24h) |',
      '| **Works with** | **`LocalDate`** | **`Instant`**, `LocalTime`, `LocalDateTime`, `ZonedDateTime` |',
      '| **DST / Leap-year aware?** | **Yes** (`plus(Period.ofDays(1))` = next calendar day!) | Fixed 24h (`plus(Duration.ofDays(1))` = exact 86,400s!) |',
      '| **Typical use** | Age calculation, subscription term | HTTP timeouts, cache TTLs, latency |',
    ].join('\n'),
    codeSnippet: `// Period: HUMAN CALENDAR units (years, months, days) — use with LocalDate
Period age = Period.between(LocalDate.of(1998, 5, 10), LocalDate.of(2026, 12, 29));
System.out.printf("%dy %dm %dd%n", age.getYears(), age.getMonths(), age.getDays());
// Output: 28y 7m 19d

// Duration: EXACT ELAPSED TIME (hours, minutes, seconds, nanos) — use with Instant/LocalTime
Instant start = Instant.now();
// ... simulate work ...
Instant end = start.plusMillis(250);
Duration elapsed = Duration.between(start, end);
System.out.println("Latency ms: " + elapsed.toMillis()); // Latency ms: 250

// TRAP: Duration cannot measure LocalDate (no seconds/nanos field!)
// Duration.between(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 2));
// -> Throws UnsupportedTemporalTypeException!`,
    rubric: ['Distinguishes date-based Period vs time-based Duration + DST nuance + trap'],
    tags: ['DateTime', 'Period', 'Duration', 'Comparison'],
  }),
  q({
    questionId: 'CJ-DTA-007',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you format and parse dates using `DateTimeFormatter`?',
    hint: '**`DateTimeFormatter.ofPattern("...")`** — **immutable & thread-safe** (unlike `SimpleDateFormat`!). Watch the **`YYYY` (week-year) vs `yyyy` (calendar year)** bug!',
    mentalModel:
      'Create a **`static final DateTimeFormatter`** using **`DateTimeFormatter.ofPattern(...)`** (or built-in ISO constants like `ISO_LOCAL_DATE`, `ISO_OFFSET_DATE_TIME`) — because it is **100% immutable and thread-safe**, reusing one constant across all requests in Spring Boot is completely safe! Call **`date.format(formatter)`** to convert *Date → String*, and **`LocalDate.parse(str, formatter)`** to convert *String → Date*. **And always warn about the #1 formatting bug:** uppercase **`YYYY`** is *week-based year* (which turns Dec 29, 2026 into **`2027`** in some locales!) — **always use lowercase `yyyy`!**',
    answerMarkdown: [
      '- **Format (`Date → String`):** `date.format(formatter)` (or `formatter.format(date)`).',
      '- **Parse (`String → Date`):** `LocalDate.parse("29-12-2026", formatter)` (invalid text throws `DateTimeParseException`).',
      '- **Thread-safe:** Share as **`private static final`** (replaces thread-unsafe `SimpleDateFormat`!).',
      '- **Case traps:** `yyyy` (NOT `YYYY`!) · `MM` = month (`mm` = minutes!) · `HH` = 24-hour (`hh` = 12-hour!).',
    ].join('\n'),
    codeSnippet: `// Safe to declare once and share across ALL threads in your app!
// Pattern watch-outs:
//   yyyy = calendar year (NOT YYYY week-year!)
//   MM   = month 01..12  (mm = minutes 00..59!)
//   HH   = 24-hour 00..23 (hh = 12-hour 01..12!)
private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");

// 1. Format: LocalDateTime -> String
LocalDateTime dt = LocalDateTime.of(2026, 12, 29, 14, 30);
String text = dt.format(FMT);
System.out.println("Formatted: " + text);   // Formatted: 29-12-2026 14:30

// 2. Parse: String -> LocalDateTime
LocalDateTime parsed = LocalDateTime.parse("29-12-2026 14:30", FMT);
System.out.println("Parsed:    " + parsed); // Parsed:    2026-12-29T14:30

// Bad input throws DateTimeParseException (unchecked!)
// LocalDateTime.parse("not-a-date", FMT);`,
    rubric: ['Shows format() and parse() + thread-safety + yyyy/MM/HH case traps'],
    tags: ['DateTime', 'DateTimeFormatter', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-008',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Is the Java 8 Date and Time API immutable and thread-safe?',
    hint: '**YES — all core `java.time` classes are `final` and immutable!** Calling `plusDays(5)` **without assigning its return value** leaves the original date **unchanged**!',
    mentalModel:
      '**Yes — every core class in `java.time`** (`LocalDate`, `LocalTime`, `LocalDateTime`, `ZonedDateTime`, `OffsetDateTime`, `Instant`, `Period`, `Duration`, `DateTimeFormatter`, `ZoneId`) is **immutable and thread-safe**! You can safely store them inside `static final` constants, DTOs, records, caches, and concurrent threads with zero locking. **Classic gotcha:** calling **`date.plusDays(5);`** without assigning the result **does nothing** to `date` — you *must* capture the returned new object (`date = date.plusDays(5);`)!',
    answerMarkdown: [
      '- **Immutable?** **Yes** — no setter methods anywhere in `java.time`.',
      '- **Thread-safe?** **Yes** — safe to share freely across threads (including `DateTimeFormatter`!).',
      '- **Common bug:** Ignoring the return value (`d.plusDays(1);` is a no-op!).',
    ].join('\n'),
    codeSnippet: `LocalDate original = LocalDate.of(2026, 12, 29);

// BUG: calling plusDays() WITHOUT capturing the returned object does NOTHING!
original.plusDays(5);
System.out.println("Still unchanged: " + original); // 2026-12-29!

// FIX: always assign the returned immutable instance!
LocalDate updated = original.plusDays(5);
System.out.println("Updated:         " + updated);  // 2027-01-03
System.out.println("Original intact: " + original); // 2026-12-29`,
    rubric: ['Confirms immutable & thread-safe + warns about ignoring return value'],
    tags: ['DateTime', 'Immutability', 'Concurrency'],
  }),
  q({
    questionId: 'CJ-DTA-009',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you perform date and time calculations using `plus()`, `minus()`, and `with()` methods?',
    hint: '**`plus*()` / `minus*()`** add/subtract *relative* amounts; **`with*()`** sets an *absolute* field or applies a **`TemporalAdjuster`** (e.g., `lastDayOfMonth()`) — always returning a **new object**!',
    mentalModel:
      'Think of `plus()`/`minus()` as **relative shifts** (`plusDays(7)`, `minusMonths(1)`, `plus(Duration.ofHours(2))`), and **`with()`** as **replacing a specific component** (`withYear(2027)`, `withDayOfMonth(1)` — or passing a **`TemporalAdjuster`** like **`TemporalAdjusters.lastDayOfMonth()`** or **`next(DayOfWeek.MONDAY)`**!). Because everything is immutable, they chain fluently like Streams without ever mutating the original value.',
    answerMarkdown: [
      '- **`plus*()`:** Relative addition (`plusDays`, `plusWeeks`, `plusMonths`, `plus(Period/Duration)`).',
      '- **`minus*()`:** Relative subtraction (`minusHours`, `minusYears`).',
      '- **`with*()`:** Set exact component (`withDayOfMonth(1)`, `withHour(0)`) or apply **`TemporalAdjusters`** (`firstDayOfNextMonth()`, `lastDayOfMonth()`, `next(MONDAY)`).',
    ].join('\n'),
    codeSnippet: `LocalDate today = LocalDate.of(2026, 12, 29);

// Relative shifts (plus / minus):
LocalDate inTwoWeeks  = today.plusWeeks(2);    // 2027-01-12
LocalDate lastQuarter = today.minusMonths(3);  // 2026-09-29

// Absolute replacement (with*):
LocalDate monthStart  = today.withDayOfMonth(1); // 2026-12-01
LocalDate nextYear    = today.withYear(2027);    // 2027-12-29

// Smart calendar rules using TemporalAdjusters:
LocalDate monthEnd   = today.with(TemporalAdjusters.lastDayOfMonth());      // 2026-12-31
LocalDate nextMonday = today.with(TemporalAdjusters.next(DayOfWeek.MONDAY));// 2027-01-04
System.out.println(monthEnd + " | " + nextMonday);`,
    rubric: ['Distinguishes relative plus/minus vs absolute with + TemporalAdjusters'],
    tags: ['DateTime', 'API'],
  }),
  q({
    questionId: 'CJ-DTA-010',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between `ZoneId` and `ZoneOffset`?',
    hint: '**`ZoneOffset extends ZoneId`!** `ZoneOffset` = **fixed UTC delta** (`+05:30`, `Z`). `ZoneId` = **IANA geographical region** (`Asia/Kolkata`, `America/New_York`) carrying **DST & historical rules**!',
    mentalModel:
      '**`ZoneOffset` is actually a subclass of `ZoneId`**! **`ZoneOffset`** stores just a **fixed numeric offset from UTC** (like `Z`, `+05:30`, or `-04:00`) — it never changes for summer/winter. **`ZoneId`** represents an **IANA time-zone region** (like **`"America/New_York"`** or **`"Europe/London"`**), which maps to different offsets depending on the date because it knows **Daylight Saving Time (DST) and historical law changes**! (For example, `America/New_York` is `-05:00` in January and `-04:00` in July!)',
    answerMarkdown: [
      '| Aspect | `ZoneOffset` (subclass of `ZoneId`) | `ZoneId` |',
      '| :--- | :--- | :--- |',
      '| **Format** | Fixed delta (`+05:30`, `-04:00`, `Z`) | IANA region ID (`Asia/Kolkata`, `America/New_York`) |',
      '| **DST / historical rules?** | **No** (constant offset) | **Yes** (`ZoneRules` tracks DST!) |',
      '| **Used by** | `OffsetDateTime`, `OffsetTime` | `ZonedDateTime`, `Instant.atZone()` |',
    ].join('\n'),
    codeSnippet: `// ZoneOffset: FIXED numeric delta from UTC (extends ZoneId, NO DST rules)
ZoneOffset offset = ZoneOffset.of("+05:30");

// ZoneId: full IANA region carrying historical & DST offset rules
ZoneId istZone = ZoneId.of("Asia/Kolkata");       // Always +05:30 (no DST)
ZoneId nyZone  = ZoneId.of("America/New_York");   // Changes between -05:00 and -04:00!

Instant winter = Instant.parse("2026-01-15T00:00:00Z");
Instant summer = Instant.parse("2026-07-15T00:00:00Z");

System.out.println("NY winter offset: " + nyZone.getRules().getOffset(winter)); // -05:00 (EST)
System.out.println("NY summer offset: " + nyZone.getRules().getOffset(summer)); // -04:00 (EDT)
System.out.println("IST winter offset: " + istZone.getRules().getOffset(winter)); // +05:30`,
    rubric: ['Notes ZoneOffset extends ZoneId', 'Contrasts fixed delta vs IANA region/DST rules'],
    tags: ['DateTime', 'TimeZones', 'Comparison'],
  }),
  // Part 2: 5 Scenario-Based Questions
  q({
    questionId: 'CJ-DTA-011',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you calculate the **total number of days** between two dates using `ChronoUnit`?',
    hint: '**`ChronoUnit.DAYS.between(start, end)`** — explicitly contrast against **`Period.between().getDays()`** (which only returns the *remainder* days `0..30`, **NOT total days!**).',
    mentalModel:
      'Use **`long days = ChronoUnit.DAYS.between(start, end);`**! And drop the **huge interview trap** right after: **never use `Period.between(start, end).getDays()`** to count total days! Between `Jan 1` and `Mar 1`, `Period.between()` returns `P2M0D` — so **`.getDays()` returns `0`**, NOT **`59`**! `ChronoUnit.DAYS.between()` always gives the exact total elapsed days (negative if `end` is before `start`).',
    answerMarkdown: [
      '- **Total days:** `ChronoUnit.DAYS.between(startDate, endDate)` → returns `long`.',
      '- **Trap to avoid:** `Period.between(Jan1, Mar1).getDays()` returns **`0`** (remainder only!), NOT **`59`**!',
      '- **Sign:** Negative if `endDate` is before `startDate` (`Math.abs(...)` if you want unsigned distance).',
    ].join('\n'),
    codeSnippet: `LocalDate start = LocalDate.of(2026, 1, 1);
LocalDate end   = LocalDate.of(2026, 3, 1);

// CORRECT: ChronoUnit.DAYS.between() counts ALL elapsed days across months!
long totalDays = ChronoUnit.DAYS.between(start, end);
System.out.println("Total days (ChronoUnit): " + totalDays); // 59

// TRAP: Period.between().getDays() returns ONLY the days remainder!
Period p = Period.between(start, end);
System.out.println("Period object:           " + p);           // P2M (2 months, 0 days)
System.out.println("p.getDays() (WRONG!):    " + p.getDays()); // 0!`,
    rubric: ['Uses ChronoUnit.DAYS.between()', 'Warns against Period.between().getDays() trap'],
    tags: ['DateTime', 'ChronoUnit', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-012',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you find the date 30 days from today using `LocalDate`?',
    hint: '**`LocalDate.now().plusDays(30)`** — mention passing an explicit **`ZoneId`** (`LocalDate.now(ZoneId.of("Asia/Kolkata"))`) in cloud servers running in UTC!',
    mentalModel:
      'Simply call **`LocalDate future = LocalDate.now().plusDays(30);`** — it automatically handles month lengths (`28`/`29`/`30`/`31`), leap years, and year rollovers! And here’s a great **production cloud detail**: Docker containers and AWS/GCP servers almost always run in **UTC**, so if “today” means *Indian business date*, pass **`ZoneId`** explicitly: `LocalDate.now(ZoneId.of("Asia/Kolkata")).plusDays(30)` (and even better, inject a **`Clock`** bean in Spring so unit tests never flake!).',
    answerMarkdown: [
      '- **Basic:** `LocalDate.now().plusDays(30)`.',
      '- **Production best practice:** Pass explicit **`ZoneId`** (or inject `java.time.Clock` for deterministic unit tests!).',
    ].join('\n'),
    codeSnippet: `// Basic (uses JVM default timezone — risky in UTC Docker/Kubernetes pods!)
LocalDate in30Days = LocalDate.now().plusDays(30);

// Production-safe: pass explicit business ZoneId
LocalDate in30DaysIst = LocalDate.now(ZoneId.of("Asia/Kolkata")).plusDays(30);

// Best for unit tests: inject Clock so tests never flake at midnight!
Clock fixedClock = Clock.fixed(Instant.parse("2026-12-29T00:00:00Z"), ZoneOffset.UTC);
LocalDate deterministic = LocalDate.now(fixedClock).plusDays(30);
System.out.println(deterministic); // Always 2027-01-28!`,
    rubric: ['Uses plusDays(30)', 'Mentions explicit ZoneId / injectable Clock'],
    tags: ['DateTime', 'LocalDate', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DTA-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you convert a date-time from one time zone to another using `ZonedDateTime`?',
    hint: '**`withZoneSameInstant(targetZone)`** (**SAME moment in time**, clock adjusts!) — *NOT* `withZoneSameLocal()` (**keeps clock numbers**, changes the actual moment!).',
    mentalModel:
      'Use **`source.withZoneSameInstant(ZoneId.of("America/New_York"))`**! That preserves the **exact same instant on the UTC timeline** and adjusts the wall-clock hour (e.g., `18:30 IST` → `08:00 EST` in winter!). Contrast it explicitly with **`withZoneSameLocal(targetZone)`**, which *keeps* `18:30` as the clock digits while shifting the actual moment in time by 10.5 hours — a classic scheduling bug!',
    answerMarkdown: [
      '- **`withZoneSameInstant(targetZone)` ✅:** Converts to the **same exact moment** in the new time zone (wall-clock time shifts!).',
      '- **`withZoneSameLocal(targetZone)` ⚠️:** Keeps the **same wall-clock digits** and *changes* the actual instant.',
    ].join('\n'),
    codeSnippet: `ZonedDateTime istTime = ZonedDateTime.of(
    2026, 12, 29, 18, 30, 0, 0, ZoneId.of("Asia/Kolkata")
);

// RIGHT: withZoneSameInstant() keeps the SAME global moment and shifts the clock!
ZonedDateTime nyTime = istTime.withZoneSameInstant(ZoneId.of("America/New_York"));
System.out.println("IST: " + istTime); // 2026-12-29T18:30+05:30[Asia/Kolkata]
System.out.println("NY:  " + nyTime);  // 2026-12-29T08:00-05:00[America/New_York]
System.out.println("Same instant? " + istTime.toInstant().equals(nyTime.toInstant())); // true!

// WRONG for conversion: withZoneSameLocal() keeps 18:30 digits (DIFFERENT moment!)
ZonedDateTime shifted = istTime.withZoneSameLocal(ZoneId.of("America/New_York"));
System.out.println("Same local: " + shifted); // 2026-12-29T18:30-05:00[America/New_York]
System.out.println("Same instant? " + istTime.toInstant().equals(shifted.toInstant())); // false!`,
    rubric: ['Uses withZoneSameInstant()', 'Contrasts withZoneSameLocal()'],
    tags: ['DateTime', 'TimeZones', 'Scenario', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-014',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: How would you calculate an employee’s age from their date of birth using `Period`?',
    hint: '**`Period.between(dob, today).getYears()`** — add a guard checking **`dob.isAfter(today)`** and remember **leap-day (`Feb 29`)** handling!',
    mentalModel:
      'Use **`Period.between(dob, LocalDate.now(zone)).getYears()`**! `Period.between()` handles varying month lengths, leap years, and whether the birthday has already passed this year automatically (so someone born Dec 30 doesn’t turn a year older on Dec 29!). Always guard against `dob == null` or a future `dob` (`IllegalArgumentException`).',
    answerMarkdown: [
      '- **Formula:** `Period.between(dob, today).getYears()`.',
      '- **Validation:** Reject `dob == null` or `dob.isAfter(today)`.',
      '- **Full breakdown:** `p.getYears()`, `p.getMonths()`, `p.getDays()`.',
    ].join('\n'),
    codeSnippet: `int calculateAge(LocalDate dob, LocalDate today) {
    Objects.requireNonNull(dob, "dob must not be null");
    if (dob.isAfter(today)) {
        throw new IllegalArgumentException("Date of birth cannot be in the future");
    }
    return Period.between(dob, today).getYears();
}

LocalDate today = LocalDate.of(2026, 12, 29);
System.out.println(calculateAge(LocalDate.of(1995, 12, 28), today)); // 31 (birthday passed)
System.out.println(calculateAge(LocalDate.of(1995, 12, 30), today)); // 30 (birthday tomorrow!)

// Full breakdown (years, months, days):
Period full = Period.between(LocalDate.of(1995, 12, 30), today);
System.out.printf("%dy %dm %dd%n", full.getYears(), full.getMonths(), full.getDays()); // 30y 11m 29d`,
    rubric: ['Uses Period.between(dob, today).getYears()', 'Includes future-date / null guard'],
    tags: ['DateTime', 'Period', 'Scenario'],
  }),
  q({
    questionId: 'CJ-DTA-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Given a date in the format `dd-MM-yyyy`, how would you parse it into a `LocalDate` and format it into `yyyy-MM-dd`?',
    hint: 'Parse with **`DateTimeFormatter.ofPattern("dd-MM-yyyy")`** → format with **`DateTimeFormatter.ISO_LOCAL_DATE`** (`yyyy-MM-dd`) — note lowercase **`yyyy`**!',
    mentalModel:
      'Define a reusable **`static final DateTimeFormatter INPUT_FMT = DateTimeFormatter.ofPattern("dd-MM-yyyy")`** (remember: thread-safe!). Parse with **`LocalDate.parse(raw, INPUT_FMT)`**, then format with the built-in **`DateTimeFormatter.ISO_LOCAL_DATE`** (which is exact **`yyyy-MM-dd`** — or `.toString()`, since `LocalDate.toString()` outputs ISO-8601!). Also handle **`DateTimeParseException`** cleanly when parsing untrusted API input.',
    answerMarkdown: [
      '1. Parse: `LocalDate date = LocalDate.parse("29-12-2026", DateTimeFormatter.ofPattern("dd-MM-yyyy"));`',
      '2. Format: `String iso = date.format(DateTimeFormatter.ISO_LOCAL_DATE);` → **`"2026-12-29"`**.',
      '3. **Gotcha:** Always lowercase **`yyyy`** (never `YYYY`!) and uppercase **`MM`** (never `mm`!).',
    ].join('\n'),
    codeSnippet: `// Reusable, thread-safe formatters (always lowercase yyyy, uppercase MM!)
private static final DateTimeFormatter INPUT_FMT  = DateTimeFormatter.ofPattern("dd-MM-yyyy");
private static final DateTimeFormatter OUTPUT_FMT = DateTimeFormatter.ISO_LOCAL_DATE; // yyyy-MM-dd

String raw = "29-12-2026";
try {
    LocalDate date = LocalDate.parse(raw, INPUT_FMT);
    String iso = date.format(OUTPUT_FMT);
    System.out.println(raw + " -> " + iso); // 29-12-2026 -> 2026-12-29
} catch (DateTimeParseException e) {
    System.out.println("Invalid date input: " + raw);
}`,
    rubric: ['Parses dd-MM-yyyy into LocalDate', 'Formats to yyyy-MM-dd via ISO_LOCAL_DATE / ofPattern'],
    tags: ['DateTime', 'DateTimeFormatter', 'Scenario'],
  }),
  // 4 bonus high-yield interview-trap MCQs
  q({
    questionId: 'CJ-DTA-016',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What is the output of **`Period.between(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 3, 1)).getDays()`**?',
    hint: 'Compute the **`Period`** (`P?M?D`) FIRST — don’t confuse `.getDays()` with `ChronoUnit.DAYS.between()`!',
    mentalModel:
      'From `2026-01-01` to `2026-03-01` is **exact 2 months, 0 days** (`P2M`). So `.getDays()` returns **`0`**, **NOT `59`**! Always use `ChronoUnit.DAYS.between(start, end)` for total elapsed days.',
    answerMarkdown: 'Returns **`0`** (`P2M0D`). Use **`ChronoUnit.DAYS.between(start, end)`** to get **`59`** total days.',
    codeSnippet: `LocalDate start = LocalDate.of(2026, 1, 1);
LocalDate end   = LocalDate.of(2026, 3, 1);

Period p = Period.between(start, end);
System.out.println(p);                                  // P2M
System.out.println("p.getDays(): " + p.getDays());      // 0! (remainder only!)
System.out.println("Total days:  " + ChronoUnit.DAYS.between(start, end)); // 59!`,
    options: [
      { id: 'A', text: '`59`' },
      { id: 'B', text: '`60`' },
      { id: 'C', text: '`0`' },
      { id: 'D', text: '`2`' },
    ],
    correctAnswers: ['C'],
    rubric: ['Catches Period.getDays() remainder trap'],
    tags: ['DateTime', 'Period', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-017',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'Why is **`DateTimeFormatter.ofPattern("dd-MM-YYYY")`** (uppercase `YYYY`) a notorious **late-December production bug**?',
    hint: 'Check what `YYYY` means in `DateTimeFormatter` vs lowercase `yyyy`!',
    mentalModel:
      'One of the **most expensive real-world Java date bugs**! Uppercase **`YYYY`** is **week-based year**, NOT calendar year! For dates in the last week of December (like Dec 29, 2026 in US locale where that week contains Jan 1, 2027), **`"dd-MM-YYYY"` prints `"29-12-2027"`** — jumping **1 full year into the future!** Always use lowercase **`yyyy`**!',
    answerMarkdown: 'Uppercase **`YYYY`** is **week-based year**, causing late-December dates to format with **next year** (e.g., `2027` instead of `2026`). Always use lowercase **`yyyy`**!',
    codeSnippet: `LocalDate dec29 = LocalDate.of(2026, 12, 29);

// BUG: uppercase YYYY = week-based year (can jump Dec 29 into NEXT year!)
String wrong = DateTimeFormatter.ofPattern("dd-MM-YYYY", Locale.US).format(dec29);
System.out.println("WRONG (YYYY): " + wrong); // 29-12-2027!

// CORRECT: lowercase yyyy = calendar year!
String right = DateTimeFormatter.ofPattern("dd-MM-yyyy", Locale.US).format(dec29);
System.out.println("RIGHT (yyyy): " + right); // 29-12-2026!`,
    options: [
      { id: 'A', text: 'It prints a 2-digit year instead of 4 digits' },
      { id: 'B', text: '`YYYY` is the week-based year, which can jump late-December dates into the next year' },
      { id: 'C', text: 'It throws `IllegalArgumentException` in Java 17' },
      { id: 'D', text: 'It converts the date to UTC automatically' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows YYYY week-year vs yyyy calendar-year bug'],
    tags: ['DateTime', 'DateTimeFormatter', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-018',
    difficulty: 'MEDIUM',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens when you call **`LocalDate.parse("2026-02-30")`** vs **`DateTimeFormatter.ofPattern("dd-MM-yyyy").withResolverStyle(ResolverStyle.STRICT)`** on `"30-02-2026"`?',
    hint: 'By default (`ResolverStyle.SMART`), `ofPattern()` silently **clamps** Feb 30 → **Feb 28**!',
    mentalModel:
      'Sneaky validation trap! With `DateTimeFormatter.ofPattern(...)`, the default resolver style is **`SMART`**, which silently adjusts invalid dates like `"30-02-2026"` down to **`2026-02-28`** instead of rejecting them! To strictly reject impossible dates (like Feb 30), chain **`.withResolverStyle(ResolverStyle.STRICT)`** — **and use `uuuu` instead of `yyyy`** (since `STRICT` requires era `G` with `y`!).',
    answerMarkdown: 'Default `ResolverStyle.SMART` on `ofPattern()` **silently clamps `"30-02-2026"` to `2026-02-28`**. Use **`ResolverStyle.STRICT`** (with `uuuu`) to reject impossible dates!',
    codeSnippet: `// Default resolver is SMART: silently clamps impossible dates like Feb 30 -> Feb 28!
DateTimeFormatter smart = DateTimeFormatter.ofPattern("dd-MM-yyyy");
System.out.println(LocalDate.parse("30-02-2026", smart)); // 2026-02-28 (silently clamped!)

// STRICT rejects impossible dates (NOTE: use 'uuuu' instead of 'yyyy' with STRICT!)
DateTimeFormatter strict = DateTimeFormatter.ofPattern("dd-MM-uuuu")
    .withResolverStyle(ResolverStyle.STRICT);
try {
    LocalDate.parse("30-02-2026", strict);
} catch (DateTimeParseException e) {
    System.out.println("STRICT properly rejected Feb 30!");
}`,
    options: [
      { id: 'A', text: '`ofPattern()` defaults to `STRICT` and rejects Feb 30' },
      { id: 'B', text: '`ofPattern()` defaults to `SMART` and silently clamps `"30-02-2026"` to `2026-02-28`' },
      { id: 'C', text: 'Returns `null` on invalid dates' },
      { id: 'D', text: 'Rolls `"30-02-2026"` forward to `2026-03-02` by default' },
    ],
    correctAnswers: ['B'],
    rubric: ['Knows ResolverStyle.SMART clamping vs STRICT rejection'],
    tags: ['DateTime', 'DateTimeFormatter', 'MCQ', 'Trap'],
  }),
  q({
    questionId: 'CJ-DTA-019',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'What happens if you execute **`Duration.between(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 2))`**?',
    hint: 'Does `LocalDate` have **seconds/nanoseconds**?',
    mentalModel:
      '`Duration` works strictly on **time-based** temporals (with seconds/nanos). Because `LocalDate` has **no time component**, calling `Duration.between()` on two `LocalDate`s throws **`UnsupportedTemporalTypeException: Unsupported unit: Seconds`**! Use **`Period.between()`** or **`ChronoUnit.DAYS.between()`** instead.',
    answerMarkdown: 'Throws **`UnsupportedTemporalTypeException: Unsupported unit: Seconds`** — use `Period.between()` or `ChronoUnit.DAYS.between()` for `LocalDate`.',
    codeSnippet: `LocalDate d1 = LocalDate.of(2026, 1, 1);
LocalDate d2 = LocalDate.of(2026, 1, 2);

// Duration requires time units (seconds/nanos) -> fails on LocalDate at runtime!
// Duration.between(d1, d2); // Throws UnsupportedTemporalTypeException: Unsupported unit: Seconds

// Use Period.between() or ChronoUnit.DAYS.between() instead:
System.out.println(Period.between(d1, d2));            // P1D
System.out.println(ChronoUnit.DAYS.between(d1, d2));   // 1`,
    options: [
      { id: 'A', text: 'Returns `PT24H`' },
      { id: 'B', text: 'Returns `P1D`' },
      { id: 'C', text: 'Throws `UnsupportedTemporalTypeException`' },
      { id: 'D', text: 'Fails to compile' },
    ],
    correctAnswers: ['C'],
    rubric: ['Knows Duration.between fails on LocalDate at runtime'],
    tags: ['DateTime', 'Duration', 'MCQ', 'Trap'],
  }),
];
