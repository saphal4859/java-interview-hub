# Java, Spring Boot & Microservices Interview Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fast, standalone React + Vite + TypeScript + Vercel Serverless interview preparation hub for Java, Spring Boot, Microservices, Kafka, Redis, SQL/PostgreSQL, DSA, and System Design (HLD & LLD), backed by a clean-slate 6-tab Google Sheet with optimistic `localStorage` caching and SM-2 spaced repetition.

**Architecture:** Shared pure TypeScript modules under `src/shared/` define types, the exact 8-track / 252-concept curriculum, Zod schemas, SM-2 scheduling, and Google Sheets row codecs used identically by both the React SPA and the Vercel `/api/*` serverless functions. The frontend boots instantly from `localStorage` (falling back seamlessly to Local Preview Mode when Sheet env vars are unset), applies mutations optimistically through a coalescing offline outbox, and syncs batched updates to Google Sheets API v4 via lightweight `google-auth-library` JWT calls.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4 (or v3), React Router, Lucide React, `react-markdown`, `remark-gfm`, `highlight.js` (Java/SQL/YAML/JSON/Bash only), `zod`, `google-auth-library`, Vercel Functions (`@vercel/node`), Vitest.

**Spec:** [interview-hub-design.md](file:///C:/Users/saisa/.gemini/antigravity/brain/471c52a0-a28c-429b-babb-3e3dcd5ff783/interview-hub-design.md)

## Global Constraints

- Completely standalone UI and brand — do **not** couple to or reference any prior Interview Academy UI/code, and omit legacy `localStorage` checklist importer. The spreadsheet `1zbU-5kZbkbXZ9DcTVs8JiUxHOOPbQcYn-sra6e4FvYU` is used strictly as storage.
- Never expose `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SHEETS_SPREADSHEET_ID`, or `APP_ACCESS_KEY` to client-side bundles (`VITE_*` must never hold secrets).
- Clean-slate 6-tab Google Sheets schema: `Tracks`, `Concepts`, `Questions`, `Progress`, `Notes`, `Sessions`. Row 1 is frozen headers. `/api/setup-sheet` creates missing tabs and seeds only when empty; it **never** deletes existing tabs or rows.
- Exact 8 tracks, 21 groups, and 252 concepts matching Appendix A of the spec, with deterministic slug IDs `<track_id>.<slug(group_name)>.<slug(title)>`.
- Preserved highlights: Kafka pipeline (`Order Service` → `Kafka · Order Topic` → `Payment Service`, `Inventory Service`, `Notification Service`), SQL highlight (`Focus on PostgreSQL for hands-on practice.`), DSA highlight (`You have already covered Two Sum, Contains Duplicate, Valid Anagram, Group Anagrams, and Top K Frequent Elements. Next: Product of Array Except Self.`).
- When `APP_ACCESS_KEY` is set, all `/api/*` routes except `GET /api/health` and `POST /api/auth` require a valid HttpOnly HMAC-signed session cookie.
- Flush on page hide uses `fetch('/api/sync', { method: 'POST', keepalive: true, credentials: 'same-origin' })` — never `sendBeacon`.
- Study Studio status badge is read-only (`New`, `Review`, `Mastered`); SM-2 buttons (`Again`, `Hard`, `Good`, `Easy`) + "Reset schedule" are the single control mutating question SM-2 state.
- Mock Mode scratchpad saves to `Sessions.notes_snapshot`; copying to `Notes.content_markdown` requires clicking an explicit "Append to My Notes" button.
- Support desktop and mobile (`~360px`) viewports cleanly with Light and Dark theme CSS tokens.
- Keep project inside `C:\Users\saisa\.gemini\antigravity\scratch\java-interview-hub`.

## Review Focus

1. **Malformed JSON inside Sheet cells** (`follow_ups_json`, `rubric_json`, `options_json`, `correct_answers_json`, `tags_json`, `design_stages_json`, `pipeline_json`, `checklist_json`) — parser must gracefully fall back to `[]` or `undefined` instead of crashing `/api/bootstrap` or the UI.
2. **Stale offline sync retry overwriting a newer edit from another device** — `/api/sync` must compare ISO `updated_at` timestamps and skip older incoming rows, reporting them in `skippedStale`.
3. **`GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` containing literal `\n` escapes or surrounding quotes** — `env.ts` must normalize escaped newlines and trim wrapping quotes cleanly before passing to `JWT`.
4. **Duplicate `concept_id` slugs or punctuation collisions** (e.g., `equals() and hashCode()`, `ROW_NUMBER, RANK, and DENSE_RANK`, `map() vs flatMap()`) — slug generator must collapse non-alphanumerics cleanly and a test must assert all 252 `concept_id` values are unique.
5. **Questionless concepts and empty `Questions` tab at first launch** — Roadmap, Study Studio, and Mock Mode must render cleanly with 0 questions in the live Sheet, and Active Recall must display a friendly empty state with a link to `/manage` rather than crashing or queueing undefined cards.

---

### Task 1: Project Scaffold, Shared Types, Slugify & 252-Concept Curriculum

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.config.ts`, `vercel.json`, `.env.example`, `.gitignore`, `index.html`
- Create: `src/shared/types.ts`
- Create: `src/shared/slug.ts`
- Create: `src/shared/curriculum.ts`
- Test: `tests/curriculum.test.ts`

**Interfaces:**
- Produces in `src/shared/types.ts`:
  - `Priority = 'HIGHEST' | 'HIGH'`
  - `DefaultMode = 'STUDY' | 'RECALL' | 'DESIGN' | 'DSA'`
  - `Difficulty = 'EASY' | 'MEDIUM' | 'HARD'`
  - `QuestionType = 'OPEN_ENDED' | 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'SYSTEM_DESIGN' | 'DSA_PATTERN'`
  - `ConceptStatus = 'TODO' | 'LEARNING' | 'MASTERED'`
  - `QuestionStatus = 'NEW' | 'REVIEW' | 'MASTERED'`
  - `Rating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY'`
  - `StudyMode = 'STUDY' | 'RECALL' | 'QUIZ' | 'MOCK'`
  - `RecordStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED'`
  - Interfaces: `PipelineDiagram`, `FollowUpItem`, `McqOption`, `DesignStage`, `Track`, `Concept`, `Question`, `ProgressRow`, `NoteRow`, `SessionRow`, `DashboardStats`, `BootstrapPayload`, `SyncPayload`, `SyncResponse`, `ImportResult`, `HealthResponse`
- Produces in `src/shared/slug.ts`:
  - `slugify(input: string): string`
  - `makeConceptId(trackId: string, groupName: string, title: string): string`
- Produces in `src/shared/curriculum.ts`:
  - `SEED_TRACKS: Track[]` (exact 8 tracks with highlights and Kafka `pipeline`)
  - `SEED_CONCEPTS: Concept[]` (exact 252 concepts in exact Appendix A order with `groupOrder`, `itemOrder`, `defaultMode`)

- [ ] **Step 1: Initialize project config files and install dependencies**
  Create `package.json` with scripts (`dev`, `build`, `preview`, `test`, `typecheck`), React 19, Vite, TypeScript, Tailwind CSS (`@tailwindcss/vite`), `react-router-dom`, `lucide-react`, `react-markdown`, `remark-gfm`, `highlight.js`, `zod`, `google-auth-library`, `@vercel/node`, `vitest`, `@types/react`, `@types/react-dom`, `@types/node`. Configure `vercel.json` with SPA rewrite excluding `/api/*`. Configure `.env.example` with the 4 env vars from the spec. Run `npm install`.

- [ ] **Step 2: Write failing test `tests/curriculum.test.ts`**
  Assert:
  - `SEED_TRACKS` has length `8` with exact IDs `['core-java','spring','microservices','kafka','redis','sql','dsa','system-design']`.
  - `SEED_CONCEPTS` has length `252` with per-track counts `{ 'core-java': 46, 'spring': 46, 'microservices': 30, 'kafka': 24, 'redis': 22, 'sql': 25, 'dsa': 17, 'system-design': 42 }`.
  - All 252 `conceptId` strings are strictly unique and match `/^[a-z0-9-]+(\.[a-z0-9-]+){2}$/`.
  - `slugify('equals() and hashCode()')` returns `'equals-and-hashcode'`; `slugify('ROW_NUMBER, RANK, and DENSE_RANK')` returns `'row-number-rank-and-dense-rank'`.
  - `defaultMode` assignment: `microservices` `"Practical architecture exercises"` (5), `system-design` `"HLD design practice"` (10) & `"LLD implementation practice"` (7) are `'DESIGN'`; all 17 `dsa` items are `'DSA'`; remaining 213 are `'STUDY'`.
  - Kafka `pipeline` matches `Order Service` → `Kafka · Order Topic` → 3 consumers; SQL and DSA `highlight` strings match spec verbatim.

- [ ] **Step 3: Run test to verify failure**
  Run: `npx vitest run tests/curriculum.test.ts` → Expected: FAIL (modules missing).

- [ ] **Step 4: Implement `src/shared/types.ts`, `src/shared/slug.ts`, and `src/shared/curriculum.ts`**
  Copy all 8 tracks, 21 groups, and 252 concept titles verbatim from Appendix A of the spec.

- [ ] **Step 5: Run test to verify pass**
  Run: `npx vitest run tests/curriculum.test.ts` → Expected: PASS.

- [ ] **Step 6: Initialize git and commit**
  ```bash
  git init && git add -A && git commit -m "chore: scaffold app and seed 8-track 252-concept curriculum"
  ```

---

### Task 2: SM-2 Scheduler, Zod Schemas, Design Stages & Starter Questions

**Files:**
- Create: `src/shared/sm2.ts`
- Create: `src/shared/schemas.ts`
- Create: `src/shared/designStages.ts`
- Create: `src/shared/seedQuestions.ts`
- Test: `tests/sm2.test.ts`
- Test: `tests/schemas.test.ts`

**Interfaces:**
- Produces in `src/shared/sm2.ts`:
  - `DEFAULT_EASE_FACTOR = 2.5`, `MIN_EASE_FACTOR = 1.3`
  - `reviewCard(current: Partial<ProgressRow> | undefined, itemKey: string, rating: Rating, nowIso?: string): ProgressRow`
  - `previewIntervals(current: Partial<ProgressRow> | undefined): Record<Rating, string>` (e.g., `{ AGAIN: '10m', HARD: '1d', GOOD: '1d', EASY: '4d' }`)
  - `resetSchedule(itemKey: string, bookmarked?: boolean, nowIso?: string): ProgressRow`
  - `isQuestionDue(progress: ProgressRow | undefined, nowMs?: number): boolean`
- Produces in `src/shared/schemas.ts`:
  - `QuestionInputSchema`, `ProgressRowSchema`, `NoteRowSchema`, `SessionRowSchema`, `SyncPayloadSchema`, `ImportPayloadSchema`, `AuthPayloadSchema`
  - Exported `QuestionInput` inferred type
- Produces in `src/shared/designStages.ts`:
  - `DEFAULT_DESIGN_STAGES: DesignStage[]` (4 stages: Clarify, Approach, Edge Cases, Trade-offs)
  - `DEFAULT_DSA_STAGES: DesignStage[]` (5 stages: Brute Force, Optimize, Complexity, Clean Java Code, Edge Cases)
  - `getStagesForItem(question: Question | undefined, concept: Concept | undefined): DesignStage[]`
- Produces in `src/shared/seedQuestions.ts`:
  - `SEED_QUESTIONS: Question[]` (8 high-quality Java/Spring/Microservices/Kafka/Redis/SQL/DSA/System Design starter questions referencing real `conceptId`s from `SEED_CONCEPTS`, covering `OPEN_ENDED`, `SINGLE_CHOICE`, `SYSTEM_DESIGN`, and `DSA_PATTERN`)

- [ ] **Step 1: Write failing tests `tests/sm2.test.ts` and `tests/schemas.test.ts`**
  - `sm2.test.ts`:
    - First `GOOD` → `intervalDays=1, repetitions=1, status='REVIEW', easeFactor=2.5`
    - Second `GOOD` → `intervalDays=6, repetitions=2, status='REVIEW'`
    - Third `GOOD` → `intervalDays=15, repetitions=3, status='MASTERED'`
    - `AGAIN` resets `repetitions=0, intervalDays=0`, sets `dueAt = now + 10 min`, clamps `easeFactor >= 1.3`
    - `HARD` on new card → `1d`; on `intervalDays=10` → `12d`, reduces ease by `0.15` (clamped at `1.3`)
    - `EASY` on new → `4d`; second → `10d`; increases ease by `0.15`
    - `resetSchedule` sets `status='NEW', confidence=0, repetitions=0, intervalDays=0, dueAt=''`, preserving `bookmarked`
    - `isQuestionDue`: unscheduled `NEW` card with empty `dueAt` is due; future `dueAt` is not due; past `dueAt` is due
    - `previewIntervals` returns compact readable labels (`10m`, `1d`, `6d`, `15d`, etc.)
  - `schemas.test.ts`:
    - Valid `OPEN_ENDED`, `SINGLE_CHOICE`, `SYSTEM_DESIGN`, and `DSA_PATTERN` payloads pass `QuestionInputSchema`
    - Invalid `difficulty`, missing `question`, or `SINGLE_CHOICE` without `options`/`correctAnswers` fail with field-level issues
    - Every entry in `SEED_QUESTIONS` resolves to a real `trackId` and `conceptId` in `SEED_CONCEPTS`

- [ ] **Step 2: Run tests to verify failure**
  Run: `npx vitest run tests/sm2.test.ts tests/schemas.test.ts` → Expected: FAIL.

- [ ] **Step 3: Implement `sm2.ts`, `schemas.ts`, `designStages.ts`, and `seedQuestions.ts`**

- [ ] **Step 4: Run tests to verify pass**
  Run: `npx vitest run tests/sm2.test.ts tests/schemas.test.ts` → Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/shared/ tests/sm2.test.ts tests/schemas.test.ts && git commit -m "feat: add SM-2 scheduler, Zod schemas, stages, and starter questions"
  ```

---

### Task 3: Sheets Row Codec, Stats Calculator & Last-Write-Wins Merge

**Files:**
- Create: `src/shared/sheetsCodec.ts`
- Test: `tests/sheetsCodec.test.ts`

**Interfaces:**
- Produces in `src/shared/sheetsCodec.ts`:
  - `SHEET_TABS` tuple: `['Tracks','Concepts','Questions','Progress','Notes','Sessions']`
  - `SHEET_HEADERS: Record<SheetTab, readonly string[]>` matching spec §6 columns verbatim
  - `safeJsonParse<T>(raw: string | undefined, fallback: T): T`
  - Row parsers (`parseTrackRow`, `parseConceptRow`, `parseQuestionRow`, `parseProgressRow`, `parseNoteRow`, `parseSessionRow`)
  - Row serializers (`serializeTrackRow`, `serializeConceptRow`, `serializeQuestionRow`, `serializeProgressRow`, `serializeNoteRow`, `serializeSessionRow`)
  - `pickNewerRecord<T extends { updatedAt: string }>(existing: T | undefined, incoming: T): 'APPLY' | 'SKIP_STALE'`
  - `computeStats(sessions: SessionRow[], progressMap: Record<string, ProgressRow>, questions: Question[], now?: Date): DashboardStats`

- [ ] **Step 1: Write failing test `tests/sheetsCodec.test.ts`**
  Assert:
  - Round-trip serialize → parse preserves every field for all 6 tab types (including booleans, JSON arrays, empty optional strings, multiline markdown).
  - **Review Focus #1:** Malformed JSON in `follow_ups_json`, `rubric_json`, `options_json`, `correct_answers_json`, `tags_json`, `design_stages_json`, `pipeline_json`, `checklist_json` safely falls back to `[]` / `undefined` without throwing.
  - **Review Focus #2:** `pickNewerRecord` returns `'SKIP_STALE'` when `incoming.updatedAt < existing.updatedAt`, `'APPLY'` when newer or when `existing` is undefined.
  - `computeStats` accurately computes `streak` (consecutive UTC days ending today or yesterday), `todayCount`, `dueCount`, and `last14Days` length `14`.
  - Exact column counts match spec (`Tracks`: 9, `Concepts`: 8, `Questions`: 22, `Progress`: 11, `Notes`: 5, `Sessions`: 9).

- [ ] **Step 2: Run test to verify failure**
  Run: `npx vitest run tests/sheetsCodec.test.ts` → Expected: FAIL.

- [ ] **Step 3: Implement `src/shared/sheetsCodec.ts`**

- [ ] **Step 4: Run test to verify pass**
  Run: `npx vitest run tests/sheetsCodec.test.ts` → Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/shared/sheetsCodec.ts tests/sheetsCodec.test.ts && git commit -m "feat: add 6-tab Google Sheets row codec, merge rules, and stats calc"
  ```

---

### Task 4: Serverless API Routes & Security Layer (`api/*`)

**Files:**
- Create: `api/_lib/env.ts`
- Create: `api/_lib/auth.ts`
- Create: `api/_lib/sheetsClient.ts`
- Create: `api/health.ts`
- Create: `api/auth.ts`
- Create: `api/bootstrap.ts`
- Create: `api/sync.ts`
- Create: `api/questions/import.ts`
- Create: `api/setup-sheet.ts`
- Test: `tests/apiHelpers.test.ts`

**Interfaces:**
- Produces in `api/_lib/env.ts`:
  - `getEnvConfig(): { spreadsheetId: string; clientEmail: string; privateKey: string; accessKey: string; configured: boolean }`
  - `normalizePrivateKey(raw: string | undefined): string`
- Produces in `api/_lib/auth.ts`:
  - `COOKIE_NAME = 'jih_session'`
  - `verifyAccessKey(candidate: string, expected: string): boolean` (constant-time `crypto.timingSafeEqual`)
  - `createSessionToken(secret: string, expiresAtMs?: number): string`
  - `verifySessionToken(token: string | undefined, secret: string, nowMs?: number): boolean`
  - `buildSessionCookie(token: string, isProd: boolean): string`
  - `buildClearCookie(isProd: boolean): string`
  - `isRequestAuthorized(req: VercelRequest): boolean` (returns `true` immediately when `APP_ACCESS_KEY` is unset)
- Produces in `api/_lib/sheetsClient.ts`:
  - `SheetsClient` wrapping `google-auth-library` `JWT` + REST v4 `fetch`: `getSpreadsheetSheets()`, `batchCreateSheets(titles)`, `freezeHeaderRow(sheetId)`, `batchGetValues(ranges)`, `batchUpdateValues(data)`, `appendValues(range, rows)`
- Endpoints match spec §8 contract verbatim: `GET /api/health`, `POST/DELETE /api/auth`, `GET /api/bootstrap` (`?fresh=1`, 60s in-memory cache for static tracks/concepts/questions bypassed on `fresh=1`), `POST /api/sync`, `POST /api/questions/import` (`dryRun`, `mode: 'skip' | 'upsert'`), `POST /api/setup-sheet` (`includeStarterSamples`).

- [ ] **Step 1: Write failing test `tests/apiHelpers.test.ts`**
  Assert:
  - **Review Focus #3:** `normalizePrivateKey` strips wrapping double quotes and converts literal `\n` sequences into real newlines.
  - `verifyAccessKey` matches identical key, rejects wrong key and different-length key.
  - `createSessionToken` + `verifySessionToken` accepts valid token, rejects tampered signature, rejects expired token.
  - `buildSessionCookie` includes `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` only when `isProd=true`.

- [ ] **Step 2: Run test to verify failure**
  Run: `npx vitest run tests/apiHelpers.test.ts` → Expected: FAIL.

- [ ] **Step 3: Implement `api/_lib/*` and all 6 endpoint files**
  Ensure `/api/bootstrap` filters out `ARCHIVED` rows and returns `{ tracks, concepts, questions, progress, notes, recentSessions (last 20), stats, syncedAt }`.
  Ensure `/api/sync` checks column A keys, applies `pickNewerRecord`, batches updates via `batchUpdateValues`, appends new rows via `appendValues`, and returns `{ applied, skippedStale, syncedAt }`.
  Ensure `/api/setup-sheet` never deletes existing tabs or rows.
  Ensure `/api/health` never leaks spreadsheet ID, email, or keys.

- [ ] **Step 4: Run tests and typecheck**
  Run: `npx vitest run tests/apiHelpers.test.ts && npx tsc --noEmit` → Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**
  ```bash
  git add api/ tests/apiHelpers.test.ts && git commit -m "feat: add Vercel serverless Google Sheets API and HMAC cookie auth"
  ```

---

### Task 5: Client Storage, Coalescing Outbox, API Client & AppContext

**Files:**
- Create: `src/lib/storage.ts`
- Create: `src/lib/api.ts`
- Create: `src/store/AppContext.tsx`
- Test: `tests/storage.test.ts`

**Interfaces:**
- Produces in `src/lib/storage.ts`:
  - `CACHE_KEY = 'interview-hub-cache-v1'`
  - `OUTBOX_KEY = 'interview-hub-outbox-v1'`
  - `OutboxQueue = { progress: Record<string, ProgressRow>; notes: Record<string, NoteRow>; sessions: SessionRow[] }`
  - `coalesceOutbox(existing: OutboxQueue, patch: SyncPayload): OutboxQueue`
  - `loadCache(): BootstrapPayload | null`, `saveCache(payload: BootstrapPayload): void`
  - `loadOutbox(): OutboxQueue`, `saveOutbox(outbox: OutboxQueue): void`, `clearOutboxKeys(applied: OutboxQueue): void`
  - `loadTheme(): 'light' | 'dark'`, `saveTheme(theme: 'light' | 'dark'): void`
- Produces in `src/lib/api.ts`:
  - `fetchHealth()`, `submitPassphrase(key)`, `logoutSession()`, `fetchBootstrap(fresh?)`, `postSync(payload, keepalive?)`, `postImportQuestions(body)`, `postSetupSheet(includeStarterSamples)`
  - Custom `UnauthorizedError` thrown on HTTP `401`
- Produces in `src/store/AppContext.tsx`:
  - `AppProvider` + `useApp()` exposing:
    - Data: `tracks`, `concepts`, `questions`, `progressMap`, `notesMap`, `recentSessions`, `stats`
    - Status: `syncStatus` (`'idle' | 'syncing' | 'synced' | 'offline' | 'preview' | 'error'`), `pendingCount`, `lastSyncedAt`, `authRequired`, `isAuthenticated`, `lastError`
    - Actions: `setConceptStatus(conceptId, status)`, `rateQuestion(questionId, rating, durationSec?, notesSnapshot?)`, `resetQuestionSchedule(questionId)`, `toggleBookmark(itemKey, itemType)`, `saveNote(itemKey, itemType, contentMarkdown, checklist?)`, `appendToNote(itemKey, itemType, text)`, `logSession(session)`, `syncNow(fresh?)`, `unlock(key)`, `logout()`, `refreshAfterImport()`

- [ ] **Step 1: Write failing test `tests/storage.test.ts`**
  Assert:
  - `coalesceOutbox` collapses multiple rapid updates to the same `Progress.itemKey` and `Notes.itemKey`, keeping the latest `updatedAt` row.
  - `coalesceOutbox` preserves distinct keys and appends `sessions` without duplicating existing `sessionId`s.
  - Corrupted JSON in `localStorage` returns `null` / empty outbox instead of throwing.

- [ ] **Step 2: Run test to verify failure**
  Run: `npx vitest run tests/storage.test.ts` → Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/storage.ts`, `src/lib/api.ts`, and `src/store/AppContext.tsx`**
  - Instant hydration from `localStorage` cache (or `SEED_TRACKS` + `SEED_CONCEPTS` + `SEED_QUESTIONS` in Local Preview Mode when `/api/health` says `configured: false`).
  - Debounced 1.5s background flush to `/api/sync`.
  - Page hide (`visibilitychange` when hidden / `beforeunload`) flushes pending outbox using `fetch('/api/sync', { method: 'POST', keepalive: true, credentials: 'same-origin' })`.
  - Re-computes `stats` locally immediately on every optimistic mutation so readiness ring, due badge, and streak update instantaneously.

- [ ] **Step 4: Run tests to verify pass**
  Run: `npx vitest run tests/storage.test.ts` → Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/ src/store/ tests/storage.test.ts && git commit -m "feat: add localStorage cache, coalescing outbox, and AppContext store"
  ```

---

### Task 6: Design System, Shell, Shared Components & Roadmap Hub

**Files:**
- Create: `src/index.css`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/components/Layout.tsx`
- Create: `src/components/UnlockScreen.tsx`
- Create: `src/components/CodeBlock.tsx`
- Create: `src/components/MarkdownView.tsx`
- Create: `src/components/Sm2RatingBar.tsx`
- Create: `src/components/KafkaPipeline.tsx`
- Create: `src/components/QuestionAccordion.tsx`
- Create: `src/pages/RoadmapPage.tsx`

- [ ] **Step 1: Author design tokens & global styles in `src/index.css`**
  Clean, high-contrast Light and Dark themes (`:root` + `.dark` class) with crisp semantic variables (`--bg`, `--surface`, `--surface-2`, `--border`, `--text`, `--muted`, `--primary`, `--primary-fg`, `--success`, `--warning`, `--danger`, `--accent`), `Inter` + `JetBrains Mono` fonts, accessible focus rings, smooth transitions, and `highlight.js` token colors tuned for both themes.

- [ ] **Step 2: Build `Layout.tsx`, `UnlockScreen.tsx`, `CodeBlock.tsx`, `MarkdownView.tsx`, `Sm2RatingBar.tsx`, `KafkaPipeline.tsx`, and `QuestionAccordion.tsx`**
  - `CodeBlock.tsx`: registers only `java`, `sql`, `yaml`, `json`, `bash` from `highlight.js/lib/core` with copy button + feedback state.
  - `Sm2RatingBar.tsx`: displays 4 buttons (`Again / Hard / Good / Easy`) with exact `previewIntervals()` labels and keyboard hints (`1–4`).
  - `QuestionAccordion.tsx`: progressive disclosure layers (Mental Model, Structured Answer, Code Example, Follow-Up Traps, Interactive MCQ Check), supporting `defaultExpanded` or collapsed "Quiz myself" toggle.
  - `Layout.tsx`: responsive top nav with Roadmap / Study / Recall (live due badge) / Mock / Manage, theme toggle, sync status pill (`Synced`, `Syncing…`, `N pending`, `Local preview`, `Error`), mobile-friendly nav strip.

- [ ] **Step 3: Build `RoadmapPage.tsx`**
  - Hero readiness panel: SVG mastery ring (`mastered / 252`), today's reviewed count, streak, weakest `HIGHEST` priority track recommendation, primary CTA (`Start Daily Review (N due)` or `Open Study Studio`).
  - 8-track horizontal jump rail with progress rail and completion checkmarks.
  - Search input + filter chips (`All`, `Todo`, `Learning`, `Mastered`, `Has Questions`, `Bookmarked`).
  - Expandable track cards with priority badges, `KafkaPipeline` on `kafka`, highlight callouts on `sql` and `dsa`, group cards, 3-state concept toggle (`TODO → LEARNING → MASTERED`), linked question count badge (`X/Y mastered`), 1-click "Mark concept mastered" prompt when all linked questions are mastered, and click-through to `/study/:trackId/:itemId` or `/mock`.

- [ ] **Step 4: Wire routes in `src/App.tsx` (with placeholder stubs for Study/Recall/Mock/Manage if not yet built) and verify build**
  Run: `npx tsc --noEmit && npm run build` → Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**
  ```bash
  git add src/index.css src/main.tsx src/App.tsx src/components/ src/pages/RoadmapPage.tsx && git commit -m "feat: add design system, app shell, shared components, and Roadmap Hub"
  ```

---

### Task 7: Split-Pane Study Studio & Active Recall SM-2 Queue

**Files:**
- Create: `src/pages/StudyPage.tsx`
- Create: `src/pages/RecallPage.tsx`

- [ ] **Step 1: Build `src/pages/StudyPage.tsx` (`/study/:trackId?/:itemId?`)**
  - Responsive 3-pane layout: collapsible topic/question tree drawer on mobile; tabbed/stacked right pane below `lg`.
  - Left pane: track dropdown, search input, grouped list of concepts and linked questions with status dot + bookmark star.
  - Center pane: prompt card with badges, bookmark toggle, "Quiz myself" collapse-all toggle, `QuestionAccordion`, prev/next navigation. For questionless concepts: clean shell card with title/group, "Open Timed Mock" (for `DESIGN`/`DSA`), and "Add questions in Manage" shortcut.
  - Right pane: **read-only SM-2 status badge** (`New`, `Review`, `Mastered`) + due readout + "Reset schedule" link, `Sm2RatingBar` (for questions) OR 3-state Concept status toggle (for questionless concepts), debounced auto-saving "My Own Words" Markdown textarea, rubric self-check checkboxes persisted to `Notes.checklist_json`, quick buttons to Recall / Mock.

- [ ] **Step 2: Build `src/pages/RecallPage.tsx` (`/recall`)**
  - Compact filter strip: Track, Group, Difficulty, Scope (`Due only`, `Bookmarked`, `All active`).
  - Friendly empty state (Review Focus #5) when 0 questions match or `Questions` is empty, with direct link to `/manage` and Study Studio.
  - Distraction-free card stage: prompt, optional Hint toggle (`H`), optional "Jot your answer first" box, Reveal Answer (`Space`), `QuestionAccordion` answer layers + rubric checkboxes, `Sm2RatingBar` (`1–4`) with live next-interval previews.
  - Keyboard shortcuts safely disabled while focused inside `<input>` or `<textarea>`.
  - Session progress bar + completion summary screen with streak and "Review weak cards again" CTA.

- [ ] **Step 3: Typecheck & build**
  Run: `npx tsc --noEmit && npm run build` → Expected: PASS.

- [ ] **Step 4: Commit**
  ```bash
  git add src/pages/StudyPage.tsx src/pages/RecallPage.tsx && git commit -m "feat: add Split-Pane Study Studio and Active Recall SM-2 Queue"
  ```

---

### Task 8: Timed Mock Mode, Manage/Import Console & Verification

**Files:**
- Create: `src/pages/MockPage.tsx`
- Create: `src/pages/ManagePage.tsx`
- Create: `README.md` (concise setup + Vercel env vars + Sheet initialization guide)

- [ ] **Step 1: Build `src/pages/MockPage.tsx` (`/mock`)**
  - Prompt picker covering `SYSTEM_DESIGN`, `DSA_PATTERN`, design-flagged `OPEN_ENDED` questions **and** all `DESIGN`/`DSA` curriculum concepts (even without reference answers).
  - Countdown timer presets (`5m`, `15m`, `30m`, `45m`), Start/Pause/Reset, warning visual under 20% left.
  - Interactive thinking stage stepper using `getStagesForItem()` (HLD/LLD/Microservices 4-stage vs DSA 5-stage vs custom `design_stages_json`).
  - Live whiteboard outline scratchpad with word count.
  - **"Finish Round"** logs session + scratchpad snapshot to `Sessions.notes_snapshot` (never silently overwrites `Notes`).
  - Explicit **"Append to My Notes"** button calls `appendToNote`.
  - Collapsible **Recent Mock History** drawer showing `recentSessions` filtered to `MOCK` mode.
  - Reveal Follow-Up Curveball + Reveal Reference Answer/Rubric + `Sm2RatingBar` when backed by a question.

- [ ] **Step 2: Build `src/pages/ManagePage.tsx` (`/manage`)**
  - Connection status card (Live Sheets vs Local Preview Mode), last synced timestamp, **Sync Now** (`?fresh=1`).
  - Offline outbox viewer listing pending progress/notes/session count + **Retry Flush** button.
  - **One-Time Sheet Setup** card calling `POST /api/setup-sheet` with checkbox `"Include 8 starter sample questions (tagged STARTER-SAMPLE)"`.
  - **Bulk JSON Import** panel: paste JSON array matching `QuestionInputSchema` → **Validate (Dry Run)** preview table & per-row error diagnostics → **Import Mode** (`skip` / `upsert`) → **Import to Google Sheet**. Includes a copyable sample JSON template!
  - **Export Backup** button downloading JSON snapshot (`progress`, `notes`, `recentSessions`, `exportedAt`).

- [ ] **Step 3: Write concise `README.md`**
  Document local dev, running Vitest, deleting old tabs (optional), configuring the 4 env vars on Vercel, clicking "Run One-Time Sheet Setup" on `/manage`, and importing section-by-section JSON batches.

- [ ] **Step 4: Run full test suite, typecheck, and production build**
  Run: `npx vitest run && npx tsc --noEmit && npm run build` → Expected: ALL tests PASS, 0 TS errors, clean Vite production build.

- [ ] **Step 5: Visual & interactive verification in browser**
  Start Vite dev server, verify Roadmap Hub (8 tracks, 252 concepts, Kafka diagram, filters), Study Studio (3-pane layers, notes persistence, SM-2 ratings), Active Recall (hint/reveal/rating/due count decrement), Timed Mock (timer, stage stepper, Finish Round → Recent History, Append to Notes), Manage (dry-run JSON validation, export backup), dark/light theme toggle, and mobile `360px` layout. Fix any issues found.

- [ ] **Step 6: Final commit**
  ```bash
  git add src/pages/MockPage.tsx src/pages/ManagePage.tsx README.md && git commit -m "feat: add Timed Mock Mode, Manage/Import Console, and setup docs"
  ```
