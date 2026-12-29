# Backend Prep Hub — Java, Spring Boot & Microservices

Personal interview preparation hub featuring 8 tracks (252 concepts), layered progressive-disclosure answers, SM-2 spaced repetition, timed HLD/LLD/DSA mock rounds, and a two-way **Google Sheets** storage backend with instant `localStorage` caching.

## Learning Modes

1. **Roadmap (`/`)** — Mastery ring, streak, weakest `HIGHEST`-priority track focus, 8-track jump rail, Kafka event-flow diagram, search/filters, and 3-state concept toggles (`Todo` → `Learning` → `Mastered`).
2. **Study Studio (`/study`)** — 3-pane workspace with progressive accordion answers (Mental Model → Structured Answer → Code → Follow-up Traps → MCQ check), auto-saved personal notes, rubric checklist, and SM-2 ratings.
3. **Active Recall (`/recall`)** — Distraction-free SM-2 spaced repetition queue with Hint (`H`), attempt-first box, Reveal (`Space`), and confidence rating (`1–4`).
4. **Timed Mock (`/mock`)** — Countdown timer (`5m / 15m / 30m / 45m`), structured stage stepper (`Clarify → Approach → Edge Cases → Trade-offs` or 5-stage DSA flow), whiteboard outline scratchpad, curveball follow-up reveal, and session history.
5. **Manage & Sync (`/manage`)** — Sync status, one-time Google Sheet initializer, bulk JSON question importer (with dry-run validation), and JSON backup export.

## Local Development

```bash
npm install
npm run dev      # Starts Vite in Local Preview Mode (localStorage + 8 starter questions)
npm test         # Runs Vitest unit tests
npm run typecheck
npm run build
```

## Connecting Your Google Sheet (Vercel Deployment)

1. Push this directory to a GitHub repo and import it into Vercel.
2. (Optional) Delete the old tabs in your `interview-academy` Google Sheet if you want a completely clean spreadsheet.
3. Confirm the service account `interview-academy@testing-503102.iam.gserviceaccount.com` has **Editor** access on the spreadsheet.
4. Set these environment variables in Vercel (never prefix with `VITE_`):
   - `GOOGLE_SHEETS_SPREADSHEET_ID`
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (literal `\n` escapes are handled automatically)
   - `APP_ACCESS_KEY` *(optional passphrase protecting all API routes with an HttpOnly session cookie)*
5. Redeploy, open `/manage`, and click **Initialize Google Sheet**. It safely creates the 6 tabs (`Tracks`, `Concepts`, `Questions`, `Progress`, `Notes`, `Sessions`) with frozen headers and seeds all 8 tracks & 252 concepts without deleting anything.
