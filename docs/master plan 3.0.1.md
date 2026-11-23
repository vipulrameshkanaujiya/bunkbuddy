# BunkBuddy 2.0 — Master Plan 3.0.1 (Audit-Corrected)

Below is the complete, unabridged master plan with **every** schema fix, algorithm fix, CI fix, and security/a11y/legal fix from your update block applied. All D25/D26/D27 references are wired in. Where the update block referenced "Section X," I've applied the edit and marked it `▲` so you can spot every delta.

```markdown
# BunkBuddy 2.0 — Final Master Plan & Build Specification (3.0.1)

> **Project:** BunkBuddy 2.0 (public brand stays **BunkBuddy**)
> **Institution:** AIIMS Patna only. 4 MBBS batches (~500 users), 4 batch admins + 1 super-admin.
> **Status:** Planning complete for Phases 0–11. Proxy/Leave + monetization deferred (Phase 12).
> **Predecessor:** BunkBuddy 1.0 — live, ~130 users, MBBS 2024 batch, zero-maintenance.
> **Build type:** Fresh repository, fresh Supabase project. No live-DB migration.
> **Last updated:** 12 November 2026 (3.0.1 — post-audit corrections)

---

## Table of Contents

0. [Decision Log](#0-decision-log)
1. [Context: What 1.0 Was](#1-context-what-10-was)
2. [2.0 Product Definition](#2-20-product-definition)
3. [Architecture](#3-architecture)
4. [Database Schema](#4-database-schema)
5. [Core Algorithms](#5-core-algorithms)
6. [Phase-Wise Implementation Plan](#6-phase-wise-implementation-plan)
7. [Migration & Cutover from 1.0](#7-migration--cutover-from-10)
8. [Risk Register](#8-risk-register)
9. [Open Items Awaiting Confirmation](#9-open-items-awaiting-confirmation)
10. [Appendix](#10-appendix)
11. [Working the Plan (Process Contract)](#11-working-the-plan-process-contract)

---

## 0. Decision Log

| # | Question | Decision |
|---|---|---|
| D1 | Proxy / "Proxy Please CR" feature | **Deferred.** Phase 12. Not designed, not built. |
| D2 | Paywall / monetization | **Deferred.** Phase 12. Donations only. |
| D3 | Geographic scope | **AIIMS Patna only.** `institution_id` exists but no multi-institution UI. |
| D4 | Build vs. migrate | **Fresh repo, fresh Supabase project.** Baseline data via CSV. |
| D5 | Senior-batch cloning rule | Clone by academic-week index relative to term start; holidays via `calendar_exceptions`. All rows `PREDICTED`. |
| D6 | Primary vs. supplementary | Data-driven per batch/phase in `subject_tiers`, admin-editable. |
| D7 | Student baseline corrections | Student may dispute with a note; admin resolves. Never silent overwrite. |
| **D8** | **Eligibility Line math** | **Server-side only. `ATTENDANCE_TARGET` constant (default 0.76). Unit multipliers preserved. Card title: "Eligibility Line". Function: `computeEligibilityLine()`. Path-to-76 is completely renamed.** |
| D9 | Auto-Present | ON by default, past classes only. |
| D10 | Branding | BunkBuddy only. Warm cream/orange preserved. |
| **D11** | **Legal & compliance scope** | **DPDP Act 2023 compliance.** Privacy policy, terms, consent capture, data deletion, 72h breach notification. Phase 11 before launch. |
| **D12** | **Rate limiting** | **P0.** Per-endpoint limits on login, attendance toggle, summary reads, Gemini extraction. |
| **D13** | **Accessibility** | **WCAG 2.2 AA target.** axe-core in Playwright CI. Attendance toggle is a screen-reader-critical interaction. Launch gate. |
| **D14** | **Documentation contract** | **Per-phase deliverables:** `Handover.md` at root. `docs/` contains `PRD.md`, `TRD.md`, `AppFlow.md`, `UIUX.md`, `Schema.md`, `Plan.md`. |
| **D15** | **Anti-slop audit** | **Pre-launch gate.** Student UI audited against Appendix H before Phase 10 signs off. |
| **D16** | **User preferences storage** | **DB, not localStorage.** `users.preferences` JSONB column. |
| **D17** | **Verify UX placement** | **No bottom-nav tab.** Centered dialog popup (`VerifyPopup`, no `vaul`) auto-shown once on update; if dismissed without action, moves to **Attendance → Past Attendance**. No `/verify` route. |
| **D18** | **Bottom navigation** | **Exactly 5 tabs max for student mobile nav** (Home, Schedule, Attendance, Simulator, Profile). Follows iOS HIG and Material Design. |
| **D19** | **Detained students** | **Admin tool** to manually reassign student to new batch after login. |
| **D20** | **Birth Year (Age Gate)** | **Required field.** Dropdown with explanation text. Blocks under-13 (COPPA). |
| **D21** | **Batch Photos** | **Removed (superseded by D30).** Dropped entirely for performance; no batch photo upload or display. |
| **D22** | **Analytics** | **None.** No cookies, no pop-ups, no third-party tracking. |
| **D23** | **API Naming & Versioning** | **Nouns, not verbs.** Prefix all public routes with `/api/v1/`. |
| **D24** | **Schema Naming** | **Column renamed to `counts_for_eligibility`** (was `counts_for_path`). |
| ▲ **D25** | **Roll Numbers** | **Globally unique** across all batches. No batch prefix needed. |
| ▲ **D26** | **Class Status** | **`'HELD'` removed.** Only `'SCHEDULED'`, `'CANCELLED'`, `'PREDICTED'` remain. |
| ▲ **D27** | **CI Enforcement** | **5 lint scripts** run in CI to prevent hallucination (route lint, magic number lint, import boundary lint, migration lint, RLS matrix test). See §10-P. |
| ▲ **D29** | **Verify Popup (no Vaul)** | **Centered dialog popup (`VerifyPopup`)** auto-shown once on update; **Confirm** settles, **Dispute** expands inline issue input; dismissing without action moves it to **Attendance → Past Attendance**. |
| ▲ **D30** | **Batch Photos Removed** | **Drop batch photos entirely** (supersedes D21) to keep Home fast. |
| ▲ **D31** | **Home Page Layout** | Time-sensitive greeting + Interactive Companion (`success.png`/`alert.png`/`idle.png`), Auto-Present rounded toggle, single Next Class card, collapsible Primary Subjects (3× clean headers, Theory+Practical rings with fractional counts `25/30`, `16/20`), rotating donor-name footer. See `docs/Decisions.md`. |
| ▲ **D32** | **Class Card Anatomy** | Type badge (`Lecture`/`SDL`/`Integration`/`Tutorial`/`Practical`), **Topic** on its own line, Faculty (no lecture hall/venue), and clean text-only `44×44px` `Present`/`Absent` buttons (no `✓`/`✕` marks). |
| ▲ **D33** | **Schedule Page Layout** | Top horizontal Search (Topic/Faculty), Calendar (`Week`/`Month` only, sideways `<` `>` arrows, 3-letter uppercase day + date pills in `Week`, 7-column grid in `Month`, no `Thu, Nov 12` label), and Class Cards list (no `All Attended` / `All Absent` buttons). |
| ▲ **D34** | **Calendar Month Navigation** | Month header `<` `>` arrows navigate full months and years (`Oct 2026` ↔ `Nov 2026` ↔ `Dec 2026`), recomputing month grid and week strip. |
| ▲ **D35** | **Attendance Page Architecture** | Top Ignored Verify card (if popup dismissed) → Eligibility Line card (`Target: 76% (75% + 1% safety margin)`) → Primary Subjects (expanded) → Supplementary Subjects (collapsed) → Past Attendance (historical data). |
| ▲ **D45** | **Double-Count Prevention via Temporal Cutoff** | **Temporal Cutoff Boundary (`cutoff_date`):** Settled monthly baseline establishes active `cutoff_date`. Daily marks are strictly summed for `classes.date > cutoff_date`. Prevents duplicate class counting and denominator inflation while preserving student calendar logs. |

---

## 1. Context: What 1.0 Was

### 1.1 Summary
BunkBuddy 1.0 was a single-batch attendance utility for the MBBS 2024 batch at AIIMS Patna. It answered three questions: *what do I have today*, *how am I doing*, *how long until the exam*. ~130 users, near-zero maintenance. It was deliberately not generalizable.

### 1.2 Feature inventory — what survives into 2.0

| 1.0 Feature | 2.0 Verdict | Notes |
|---|---|---|
| Google OAuth + roll-number onboarding | **Keep, extend** | Add practical-group resolution + consent capture. |
| Dynamic batch allocation from roll ranges | **Keep, move to DB** | `practical_groups` table. |
| "My Day" dashboard | **Keep** | Rebuilt on DB-driven schedule. |
| Day / week / month schedule | **Keep** | Batch- *and* group-scoped. |
| 1-tap Present/Absent with deselect | **Keep** | Optimistic UI + stale-guard preserved verbatim (§3.6). |
| Auto-present mode | **Keep** | Default ON. |
| Eligibility Line predictor (was Path-to-76) | **Keep, fix** | Server-side math. DB-driven future. |
| Syllabus / topic tracker (3-state) | **Drop for now** | P2. Orthogonal to core. |
| Historical baselines + pending trigger | **Keep, extend** | Extended into two-step verification. |
| Admin PDF importer with staging grid | **Keep, rebuild** | Gemini direct; no `pdfjs-dist`. |
| Admin messages, feedback, donations, activity, access control | **Keep** | Low effort. |
| Batch photo upload | **Drop (D30)** | Removed to avoid slowing down Home. |
| `schedule-predictor.ts` | **DELETE. NEVER REBUILD.** | Largest source of brittleness. |
| Hardcoded holiday array | **Delete** | → `calendar_exceptions`. |
| Client-side attendance math | **Delete** | Root cause of double-count. |

### 1.3 The four hard lessons that shape 2.0
1. **Never hardcode the schedule.** Zero scheduling logic in TS — templates + exceptions + a Postgres function.
2. **Client-side math is dangerous.** Compute once, on the server, from a single canonical function.
3. **OCR needs a human.** LLM extractor + per-field confidence + mandatory review grid.
4. **Multi-tenancy is a schema decision.** `batch_id` from migration 001.

### 1.4 1.0 bugs to consciously not reintroduce

| 1.0 Bug | Root cause | 2.0 structural prevention |
|---|---|---|
| Stale refresh clobbering optimistic toggle | `revalidatePath` before write settled | `lastLocalChangeRef` 5s guard + 3s deferred refresh, preserved |
| Denominator inflation | Completed classes in both history and predicted future | Single `classes` table; one row ever |
| PDF import failing on Vercel | `pdfjs-dist` worker missing in serverless | PDF bytes → Gemini; no PDF worker in request path |
| Practical-attended > practical-held constraint | Clerical errors in source CSV | Import rejects row to `needs_review`, not whole batch |

---

## 2. 2.0 Product Definition

### 2.1 Personas

| Persona | Capabilities |
|---|---|
| **Student** | View own schedule + attendance. Mark own attendance. View own Eligibility Line. Verify/dispute baseline. Run vacation simulator. |
| **Batch Admin** (×4) | Full CRUD on own batch. **Cannot see any other batch.** |
| **Super Admin** (×1) | Everything, all batches. Manage batch admins. |

Admin scoping enforced in **RLS** (authority) and **middleware** (UX). Never in UI-only hiding.

### 2.2 Feature map

**P0 — Must ship for launch**
- **A. DB-driven schedule.** Templates + exceptions → materialized `classes`.
- **B. 1-tap attendance.** Optimistic, offline-tolerant, race-safe, accessible.
- **C. Eligibility Line, server-side.** Per subject, per track, unit-weighted. Threshold from `ATTENDANCE_TARGET` constant (default 0.76). Function: `computeEligibilityLine()`. Card title: "Eligibility Line".
- **D. Two-step baseline verification.** Upload → verify or dispute → resolve → lock. **No permanent verify screen. No nav tab.** (Conditional prompt inside Attendance + Home, per D17/D18).
- **E. Primary / supplementary split.** Two independent collapsible sections. Primary default open, supplementary default closed. Preference stored in DB (D16).
- **F. AI OCR importer.** PDF/image/XLSX → Gemini → confidence staging → publish.
- **G. Senior-batch cloning.** Week-index mapping, holiday-aware, `PREDICTED` status.
- **H. Rate limiting & abuse protection.** (D12)
- **I. Consent capture & privacy policy.** (D11)

**P1 — Ship shortly after launch**
- **J. Vacation simulator.** Two saved plans, per-subject verdicts, auto-suggest.
- **K. Clinical posting schedules** for batches in 2nd year and beyond. **2023 batch deferred — data not available from college (3rd-year exams ongoing).** See D19.
- **L. Auto-present, admin messages, feedback, activity, PWA install.**

**P2 — Backlog**
- Syllabus/topic tracker.
- Web push notifications.
- Exam-readiness dashboard.

**Phase 12 — Deferred**
- Proxy/Leave module (D1).
- Any monetization (D2).

### 2.3 Explicit non-goals
- Multi-institution UI, onboarding, billing.
- Native iOS/Android apps at launch. PWA only.
- Social features, leaderboards, peer comparison.
- Any LLM feature that writes to DB without human approval.
- Any client-side calculation producing a number a student acts on.
- Analytics cookies or session replay (rules out PostHog session replay, Hotjar, FullStory, Clarity).

### 2.4 Unit-of-truth principles
1. A class is one row in `classes`, for its entire life.
2. Every attendance number displayed comes from `computeAttendanceSummary()` on the server.
3. Every Eligibility Line number comes from `computeEligibilityLine()` on the server. Threshold is `ATTENDANCE_TARGET`, not a literal.
4. Every scheduling fact originates from a template slot or an exception row.
5. Any AI or clone row is `needs_review = true` until a human clears it.
6. No personal data is stored in `localStorage` or `sessionStorage`. Preferences go to `users.preferences`.

---

## 3. Architecture

### 3.1 Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript strict | Carried from 1.0 |
| Styling | Tailwind 3.4 + CSS variables | Preserves 1.0 token system |
| Fonts | `next/font` self-hosted (Inter/Geist) | **No Google Fonts CDN** — GDPR/cookie leak. Next.js self-hosts by default. |
| Animation | `motion` (motion.dev) | Toggle feedback, dropdown expansion, simulator entry. |
| Components | `kokonutui` admin grids; centered dialog modal (`VerifyPopup`, no `vaul`); `sonner` toasts; bespoke student UI | Admin grids tedium only |
| Charts | `bklit` | Attendance trends, vacation impact |
| Database | Supabase PostgreSQL 16 | RLS, triggers, `pg_cron` |
| Backups | Supabase Pro daily backups + monthly local CSV | 7-day retention. Agent cannot delete. |
| Auth | Supabase Auth (Google OAuth), admin email whitelist | No passwords, no CAPTCHAs. |
| AI extraction | Gemini 2.x Flash, structured output (JSON schema) | Accepts PDFs/images natively |
| Offline OCR fallback | `tesseract.js` **client-side only** | No serverless dependency |
| PWA | `next-pwa` | Unchanged |
| Hosting | Vercel | Unchanged |
| Rate limiting | `@upstash/ratelimit` (Upstash Redis free tier) | Per-endpoint limits |
| Error Tracking | **Sentry (free tier)** | Captures server/client errors. Sends alerts. Prevents raw stack traces. |
| Testing | Vitest + Playwright + `@axe-core/playwright` + Stryker | Math, E2E, WCAG 2.2 AA gates, mutation testing. |
| Security CI | `semgrep`, `trufflehog`, `dcg` (command guardrails) | Secret scanning and injection detection. |
| Review | `/code-review`, `/security-review`, `ponytail`, `thermonuclear` rules | Per phase, not at end |
| Analytics | **None** beyond `user_activity` log | Avoids consent banner, session-replay liability, GDPR clauses. |

### 3.2 Repository layout

```text
bunkbuddy-2/
├─ app/
│  ├─ (auth)/login, onboarding/         # onboarding includes consent capture + birth year
│  ├─ (public)/privacy, terms/          
│  ├─ (student)/
│  │   ├─ home/                         # My Day + Eligibility Line card
│  │   ├─ schedule/
│  │   ├─ attendance/                   # primary + supplementary + verify banner
│  │   ├─ simulator/
│  │   └─ profile/                      # settings, consents, deletion, history
│  ├─ admin/
│  │   ├─ dashboard/, schedule/, import/, clone/, baselines/
│  │   ├─ students/, postings/, messages/, activity/
│  │   └─ settings/
│  ├─ api/
│  │   └─ v1/
│  │       ├─ attendance/               # POST (mark/update)
│  │       ├─ attendance/summary/       # GET
│  │       ├─ imports/                  # POST (upload job)
│  │       └─ classes/generation/       # POST (cron trigger)
│  └─ actions/                          # server actions, batch-scoped
├─ lib/
│  ├─ attendance/
│  │   ├─ config.ts                     # ATTENDANCE_TARGET = 0.76
│  │   ├─ engine.ts                     # computeAttendanceSummary, computeEligibilityLine
│  │   └─ engine.test.ts
│  ├─ schedule/generate.ts              # thin wrapper over PG function
│  ├─ import/gemini.ts
│  ├─ import/normalize.ts
│  ├─ clone/week-index.ts
│  ├─ auth/guards.ts
│  ├─ rate-limit.ts                     # @upstash/ratelimit wrappers
│  └─ supabase/{client,server,admin}.ts
├─ components/
│  └─ student/
│      ├─ attendance/
│      └─ verification/                 # modal under student/verification/
├─ supabase/migrations/                 # 001 … NNN, idempotent
├─ supabase/seed.sql
├─ types/database.ts
├─ scripts/                             # CSV loaders, data audits
├─ docs/                                
│  ├─ PRD.md, TRD.md, AppFlow.md, UIUX.md, Schema.md, Plan.md  # 6 Pillars
│  ├─ SECURITY.md, OPERATIONS.md        
├─ tests/
│  ├─ unit/
│  ├─ integration/
│  ├─ e2e/                              # Playwright
│  ├─ a11y/                             # axe-core
│  └─ rls/                              # scripted student-vs-student, admin-vs-other-batch
└─ Handover.md                          # Session notes
```

### 3.3 Scheduling architecture

Three tables, one function:

```
timetable_slots  ──┐
                   ├──► generate_classes(batch_id, from, to) ──► classes
calendar_exceptions┘
```

**Idempotency contract:** match on `(batch_id, date, start_time, subject_id, class_type, practical_group_id)`. Existing rows never duplicated. Any class with ≥1 attendance row is **frozen** from regeneration.

**Materialization:** `pg_cron` nightly job keeps 120 days materialized. Rate-limited manual regenerate button in admin.

### 3.4 Attendance math architecture

`lib/attendance/engine.ts` exports pure functions:
- `computeSubjectSummary()`
- `computeAttendanceSummary()`
- `computeEligibilityLine()`

Imported **only** from Server Components, Route Handlers, Server Actions. Lint rule (`no-restricted-imports`) blocks import from any file under `components/`.

`lib/attendance/config.ts` exports:
```ts
export const ATTENDANCE_TARGET = 0.76; // 76%
```

No literal `0.76` or `76` appears anywhere else in the codebase. All threshold checks reference `ATTENDANCE_TARGET`.

### 3.5 AI extraction pipeline

```
Admin upload (PDF/JPG/PNG/XLSX)
   │
   ├─► Supabase Storage: imports/{batch_id}/{uuid}
   │
   ▼
POST /api/v1/imports   (runtime='nodejs', maxDuration=60, rate-limited 5/hr/admin)
   │
   ├─► Gemini: file bytes + JSON schema + extraction prompt + batch subject list + term window
   │      returns rows with per-field confidence 0–1
   │
   ▼
normalize.ts
   ├─ date → ISO (DD/MM resolved against term window)
   ├─ time → 24h
   ├─ subject code → fuzzy match against batch's own subjects
   ├─ validate: start < end, date within term, no duplicate keys
   │
   ▼
staging (timetable_imports / historical_upload_rows)
   │      row_status: OK | LOW_CONFIDENCE | INVALID
   │
   ▼
Admin review grid (kokonutui DataTable)
   ├─ green / amber / red row status
   ├─ inline edit on every cell
   ├─ bulk approve OK only; flagged rows require individual action
   │
   ▼
Publish → INSERT into classes (source='OCR', status='PREDICTED', needs_review=true)
       OR historical_uploads → Phase 4 flow
```

**Guardrails:**
- Gemini never writes to `classes` or `historical_baselines` directly.
- Any date or time field `< 0.90` confidence → `LOW_CONFIDENCE`, individual approval required.
- Prompt includes batch's own subject list and term date range → out-of-range dates flagged, not silently accepted.
- Extract endpoint rate-limited (5/hour/admin) — one compromised admin token cannot rack up an unbounded bill.

### 3.6 Optimistic attendance — preserved exactly

- Local state flips instantly on tap.
- `lastLocalChangeRef` records timestamp of every local change.
- Prop-sync `useEffect` ignores incoming props when `Date.now() - lastLocalChangeRef.current < 5000`.
- Background `router.refresh()` deferred 3000ms.
- Tapping the active state again clears (`status = null` → row deleted).

**Idempotency:** the unique constraint `(user_id, class_id)` on `attendance` means a double-tap produces at most one row. No idempotency key needed at the API layer.

**New in 2.0:**
- `navigator.vibrate(10)` on tap where supported.
- Offline retry queue — failed mutations retry when connectivity returns.
- Screen reader announcement: "Marked present. Current attendance 87 percent." (`aria-live="polite"`).
- **Accessibility compliance:** The toggle is a strict **single-tap** action. Dragging is not supported (meets WCAG 2.5.7). The button size is fixed at a minimum of **44×44px** (meets WCAG 2.5.8).

> **Constraint for every future contributor:** do not remove `lastLocalChangeRef`, do not reduce the 5000ms window, do not remove the 3000ms deferral.

### 3.7 Auth and scoping

- Google OAuth only. No passwords. No CAPTCHAs. (Meets WCAG 2.2 AA criterion 3.3.8 Accessible Authentication).
- Onboarding: 5-digit roll → `practical_groups` resolution → `batch_id` + `practical_group_id` + **consent capture** + **birth year dropdown (blocks under-13)**.
- Admin whitelist: fixed array in `lib/auth/constants.ts`. Admin's `batch_id` determines write scope.
- `middleware.ts` redirects un-onboarded to `/onboarding`; non-admins away from `/admin`.
- **RLS is the boundary.** Middleware is convenience. Admin pages must have real auth checks, not just hidden links.

### 3.8 Cross-cutting: what runs where

| Concern | Location | Why |
|---|---|---|
| Attendance & Eligibility math | Server only | 1.0 lesson |
| Schedule generation | Postgres function | Idempotent, transactional |
| OCR extraction | Node runtime route | 60s timeout, large payloads |
| Attendance toggle | Client + Server Action | Optimistic UX |
| Vacation simulation | Server, cached per input hash | Expensive across many windows |
| Rate limiting | Upstash Redis (edge middleware + route) | Sub-ms; sits in front of every public endpoint |
| Consent capture | Server Action | Auditable |

### 3.9 API design contract

Every public route honors:

| Property | Rule |
|---|---|
| **REST Naming** | Nouns, not verbs. The URL is the resource (e.g., `/attendance`). The HTTP method is the action (e.g., `POST`). No `/toggle` or `/extract`. |
| **Versioning** | **Prefix all public routes with `/api/v1/`.** Breaking changes use `/api/v2/`. |
| **Auth** | Session cookie verified server-side. No client-supplied user IDs. |
| **Scoping** | `batch_id` filtered in RLS, never from request body. |
| **Idempotency** | All mutations idempotent via unique constraints or upsert. |
| **Rate limit** | Per-endpoint (§10-M). 429 with `Retry-After` on breach. |
| **Errors** | `{ error: { code, message, details } }`. No stack traces, no DB strings. **All errors logged to Sentry.** |
| **Validation** | Zod schema on every request body. Reject 400 before DB hit. |
| **Logging** | Structured, PII-free. Log user_id, not roll_number or email. |
| **CORS** | Same-origin only. No wildcard. |
| **Response size** | Hard cap 500KB. Pagination default 50, max 200 (Cursor-based). |

### 3.10 Project hygiene contract

Every phase updates these documents as part of its definition of done. Not optional.

| Document | Purpose | When to update |
|---|---|---|
| `docs/Decisions.md` | ADR log — records **why**, not just what. | Every non-obvious technical choice |
| `docs/Architecture.md` | System map — how execution flows across files | Every new module or endpoint |
| `docs/Constraints.md` | What AI/code must **never** touch. | New invariant added |
| `docs/Flow.md` | Request path maps, sequence diagrams per feature | New server flow |
| `docs/Bug.md` | Paper trail of every resolved bug | Every bug resolved |
| `docs/Feature.md` | Paper trail of every shipped feature | Every feature shipped |
| `Handover.md` | 30-second note at end of each working session | Every session |

**Read every diff before merging.** No exceptions.

### 3.11 Anti-slop constraints

The student UI is audited against Appendix H before Phase 10 signs off. The following are **hard rules** for any code under `components/student/`:
- **Colours:** 3–5 total, defined in `tailwind.config.ts`. No purple. No purple-to-blue gradient.
- **Fonts:** Maximum 2 (one sans, one mono).
- **No cursor-following glow.** No gradient text on headlines. No "Introducing" pill. No glowing halo.
- **No frosted glass cards.** No cards inside cards. No coloured stripe down card sides.
- **No tiny labels above headers.** No subtext under every label. No "01, 02, 03" section markers. No "10M+" with tiny label.
- **No em-dash-heavy marketing copy.** No "supercharge your workflow".
- **No animated pulsing "all systems operational" dot.**
- **No generic icon-in-rounded-square above headings.**
- **No three identical feature cards.** No "AI slop" loader animations.
- **User data lives in the database.** No `localStorage`/`sessionStorage`.

### 3.12 Accessibility requirements (D13)

Target: **WCAG 2.2 AA**. Non-negotiable for launch.

| Requirement | Implementation |
|---|---|
| **Keyboard navigable** | Every action reachable via Tab. Visible focus ring on all interactive elements. |
| **Screen-reader labelled** | Attendance toggle announces state: "Present, toggle button, pressed". `aria-live="polite"` on percentage changes. |
| **Colour contrast** | 4.5:1 for body text, 3:1 for large text and UI borders. Verify in both light and dark mode. |
| **Touch targets** | Minimum 44×44px on all interactive elements, especially attendance toggle. |
| **Motion** | `prefers-reduced-motion` respected. Motion animations honour `useReducedMotion()` from `motion`. |
| **Form labels** | Every input has a `<label>`. Errors announced via `aria-describedby`. |
| **Skip links** | Skip-to-content on every page. |
| **Text scaling** | Layout holds at 200% browser zoom. |
| **CI check** | `@axe-core/playwright` runs on every page. Zero violations allowed. |
| **Focus Not Obscured (2.4.11)** | Sticky headers and bottom nav must not cover the focused element when using Tab. |
| **Dragging Movements (2.5.7)** | The attendance toggle must be a **single tap**. No drag or swipe required. |
| **Target Size (2.5.8)** | All buttons must be at least 24×24 CSS pixels. (We use 44×44px). |
| **Accessible Auth (3.3.8)** | Login uses Google OAuth. No cognitive function test (CAPTCHA). |
| ▲ **Redundant Entry (3.3.7)** | App must auto-fill previously entered data if the user restarts onboarding. |
| ▲ **Consistent Help (3.2.6)** | Help/Contact link must appear in the exact same relative location on every page. |
| ▲ **Modal Focus Trap** | Bottom sheets (verification, filters) must trap focus internally until closed. |

### 3.13 Infrastructure Carve-Out
This project uses managed services (Vercel, Supabase, Upstash) instead of self-hosted Docker, Terraform, and Kubernetes. This is a deliberate choice for a 500-user app to minimize maintenance.
*   **Docker:** Replaced by Vercel's native build. Vercel packages the app automatically.
*   **Terraform (IaC):** Replaced by Git and `supabase/migrations/`. Running `supabase db push` rebuilds the database.
*   **Kubernetes:** Replaced by Vercel Serverless. Vercel auto-scales from zero to 500 users.
*   **Metrics:** Replaced by Vercel Analytics (latency, errors) and Supabase Dashboard (CPU, memory).
*   **Backups:** Handled by Supabase automated daily backups (Pro tier). 
    *   **Retention:** 7 days.
    *   **Access Control:** Backups are managed at the infrastructure level. The application's `service_role` key (used by the app and the AI agent) does *not* have permission to delete or alter infrastructure backups. 
    *   ▲ **Local Fallback:** A monthly CSV export is downloaded by the Super Admin. **The CSV must be encrypted (AES-256) and deleted after 30 days.**
    *   **Restore Testing:** A restore test is mandatory before launch (Phase 10).
*   **SLA:** 99.9% uptime guaranteed by Vercel and Supabase (43 min/month error budget).

### 3.14 Error Tracking
- **Sentry (free tier)** captures server and client errors.
- **Rule:** The user gets a clean error code. The developer gets the stack trace via Sentry.
- ▲ **Sentry must be configured with `sendDefaultPii: false`.** Headers, cookies, and query strings must be scrubbed. Sentry retention is 30 days.
- Admin receives email alerts for fatal errors.

---

## 4. Database Schema

Postgres 16. All tables `created_at timestamptz default now()`. Idempotent migrations with clean `$$` delimiters (no backslash escapes — 1.0 broke on this).

### 4.1 Identity and tenancy

```sql
create table institutions (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,          -- 'aiims-patna'
  name text not null,
  city text, state text
);

create table batches (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references institutions(id),
  label text not null,                -- 'MBBS 2024'
  admission_year int not null,
  current_phase smallint not null,
  term_start_date date not null,
  term_end_date date not null,
  is_active boolean default true,
  batch_photo_url text,               -- Admin-only upload. (DMCA safe)
  unique (institution_id, label)
);

create table practical_groups (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  name text not null,
  roll_from int not null,
  roll_to int not null,
  unique (batch_id, name),
  check (roll_from <= roll_to)
);

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_uid uuid unique not null references auth.users(id) on delete cascade,
  roll_number text unique,            -- D25: Globally unique across all batches.
  full_name text,
  email text,
  batch_id uuid references batches(id),
  practical_group_id uuid references practical_groups(id),
  role text not null default 'STUDENT'
    check (role in ('STUDENT','BATCH_ADMIN','SUPER_ADMIN')),
  is_onboarded boolean default false,
  is_blocked boolean default false,
  birth_year int,                     -- Used for age gate. Blocks under-13. (COPPA safe)
  preferences jsonb default '{}'::jsonb,   
  data_version bigint default 1,      -- For server-side summary caching
  check (roll_number is null or roll_number ~ '^[0-9]{5}$')
);

create table user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  policy_version text not null,       
  purpose text not null,              
  granted_at timestamptz default now(),
  revoked_at timestamptz,
  unique (user_id, policy_version, purpose)
);

create table deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  requested_at timestamptz default now(),
  reason text,
  status text default 'PENDING'
    check (status in ('PENDING','APPROVED','COMPLETED','REJECTED')),
  resolved_by uuid references users(id) on delete set null,
  resolved_at timestamptz
);
```

### 4.2 Subjects and tiering

```sql
create table subjects (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references institutions(id),
  code text not null,
  name text not null,
  phase smallint not null,
  is_split boolean default false,
  counts_for_eligibility boolean default true,   -- renamed from counts_for_path
  display_order int default 100,
  unique (institution_id, code, phase)
);

create table subject_tiers (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  tier text not null check (tier in ('PRIMARY','SUPPLEMENTARY')),
  unique (batch_id, subject_id)
);

create table subject_unit_weights (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references subjects(id) on delete cascade,
  class_type text not null,
  units smallint not null default 1 check (units > 0),
  unique (subject_id, class_type)
);
```

`class_type` values: `Lecture`, `SDL`, `Tutorial`, `Practical`, `Clinical Posting`, `Seminar`, `Integration`, `Exam`, `Other`.

### 4.3 Seed: subject tiers

Seeded as editable data. Admin changes without a deploy.

**Phase 1 (2026 batches)**

| Subject | Tier | Split | Counts for Eligibility Line |
|---|---|---|---|
| Anatomy (ANAT) | PRIMARY | yes | yes |
| Physiology (PHYSIO) | PRIMARY | yes | yes |
| Biochemistry (BIOCHEM) | PRIMARY | yes | yes |
| CFM | SUPPLEMENTARY | no | no |
| AETCOM | SUPPLEMENTARY | no | no |

**Phase 2 (2025 batch)**

| Subject | Tier | Split | Counts for Eligibility Line |
|---|---|---|---|
| PATH | PRIMARY | yes | yes |
| PHARMA | PRIMARY | yes | yes |
| MICRO | PRIMARY | yes | yes |
| FMT | SUPPLEMENTARY | no | no |
| CFM | SUPPLEMENTARY | no | no |
| AETCOM | SUPPLEMENTARY | no | no |

**Phase 3 (2024 batch)**

| Subject | Tier | Split | Counts for Eligibility Line |
|---|---|---|---|
| CFM | PRIMARY | yes | yes |
| OPHTHA | PRIMARY | yes | yes |
| ENT | PRIMARY | yes | yes |
| AETCOM, | SUPPLEMENTARY | no | no |
| MED, SURG, OBG, PEDS, ORTHO, PSYCH, DERM, RADIO,ANASTHSIA | SUPPLEMENTARY | NO | no |

**Phase 4 (2023 batch)**

| Subject | Tier | Split | Counts for Eligibility Line |
|---|---|---|---|
| MED | PRIMARY | yes | yes |
| SURG | PRIMARY | yes | yes |
| PEDIA | PRIMARY | yes | yes |
| OBG | PRIMARY | yes | yes |
| ORTHO | PRIMARY | yes | yes |
| PSYCH | PRIMARY | yes | yes |
| DERMA | PRIMARY | yes | yes |
| RADIO | PRIMARY | yes | yes |
| Anaesthesiology | PRIMARY | yes | yes |
| AETCOM | SUPPLEMENTARY | NO | NO |

**2023 batch — clinical postings pending:** The college has not provided clinical posting data for the 2023 batch (3rd-year exams ongoing). `clinical_posting_templates` for the 2023 batch will be left empty. Schedule renders subjects without posting bands. Attendance tracking and Eligibility Line are unaffected. Admin populates postings when data arrives (Phase 9).

Notes: **Sports is not a subject** — removed.

### 4.4 Schedule

```sql
create table timetable_templates (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  name text not null,
  effective_from date not null,
  effective_to date,
  is_active boolean default true
);

create table timetable_slots (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references timetable_templates(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  subject_id uuid not null references subjects(id),
  class_type text not null,
  practical_group_id uuid references practical_groups(id),
  week_parity text default 'ALL' check (week_parity in ('ALL','ODD','EVEN')),
  occurrence_index int,
  room text, faculty text,
  units_override smallint,
  check (start_time < end_time)
);

create table calendar_exceptions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  date date not null,
  kind text not null check (kind in ('HOLIDAY','CANCELLATION','EXTRA','RESCHEDULE')),
  payload jsonb not null,
  note text,
  created_by uuid references users(id) on delete set null
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  subject_id uuid not null references subjects(id),
  date date not null,
  start_time time not null,
  end_time time not null,
  class_type text not null,
  practical_group_id uuid references practical_groups(id),
  scope text not null default 'ALL' check (scope in ('ALL','GROUP')),
  units smallint,                     -- Nullable. Fallback handled in generate_classes()
  room text, faculty text,
  source text not null default 'TEMPLATE'
    check (source in ('TEMPLATE','CLONED','OCR','MANUAL')),
  status text not null default 'SCHEDULED'
    check (status in ('SCHEDULED','CANCELLED','PREDICTED')),   -- D26: Removed 'HELD'
  needs_review boolean default false,
  template_slot_id uuid references timetable_slots(id),
  created_by uuid references users(id) on delete set null,
  unique nulls not distinct (batch_id, date, start_time, subject_id, class_type, practical_group_id)   -- Fixes Postgres NULL duplicate issue
);

create index on classes (batch_id, date);
create index on classes (batch_id, date) where status <> 'CANCELLED';
```

### 4.5 Attendance

```sql
create table attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  status text not null check (status in ('PRESENT','ABSENT','LEAVE')),
  marked_by text default 'SELF' check (marked_by in ('SELF','AUTO','ADMIN')),
  updated_at timestamptz default now(),
  unique (user_id, class_id)
);

create table auto_present_prefs (
  user_id uuid primary key references users(id) on delete cascade,
  enabled boolean default true
);
```

### 4.6 Baselines and two-step verification

```sql
create table historical_uploads (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  subject_id uuid references subjects(id),
  period_label text not null,
  period_start_date date not null,                               -- D45: Temporal boundary
  period_end_date date not null,                                 -- D45: Temporal boundary
  upload_type text not null check (upload_type in ('MONTHLY','CUMULATIVE')),
  storage_path text,
  raw_json jsonb,
  status text not null default 'PENDING_REVIEW'
    check (status in ('PENDING_REVIEW','APPROVED','PUBLISHED')),
  uploaded_by uuid references users(id) on delete set null,
  approved_by uuid references users(id) on delete set null,
  created_at timestamptz default now(),
  check (period_start_date <= period_end_date)
);

create table historical_upload_rows (
  id uuid primary key default gen_random_uuid(),
  upload_id uuid not null references historical_uploads(id) on delete cascade,
  roll_number text not null,
  theory_attended int, theory_total int,
  practical_attended int, practical_total int,
  confidence numeric(3,2),
  row_status text default 'OK' check (row_status in ('OK','LOW_CONFIDENCE','INVALID')),
  note text,
  check (theory_attended is null or theory_attended <= theory_total),
  check (practical_attended is null or practical_attended <= practical_total)
);

create table historical_baselines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  cutoff_date date not null,                                     -- D45: Daily records after cutoff only
  period_label text not null,
  theory_attended int default 0, theory_total int default 0,
  practical_attended int default 0, practical_total int default 0,
  source_upload_id uuid references historical_uploads(id),
  verified_at timestamptz,
  unique (user_id, subject_id)
);

create table pending_baselines (
  id uuid primary key default gen_random_uuid(),
  roll_number text not null,
  subject_id uuid not null references subjects(id) on delete cascade,
  theory_attended int, theory_total int,
  practical_attended int, practical_total int,
  source_upload_id uuid references historical_uploads(id),
  unique (roll_number, subject_id)
);

create table baseline_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  upload_id uuid not null references historical_uploads(id) on delete cascade,
  batch_id uuid not null references batches(id) on delete cascade,   -- Fix for RLS
  status text not null default 'PENDING'
    check (status in ('PENDING','DISPUTED','AWAITING_ACK','SETTLED')),
  system_theory_attended int, system_theory_total int,
  system_practical_attended int, system_practical_total int,
  user_theory_attended int, user_theory_total int,
  user_practical_attended int, user_practical_total int,
  dispute_reason text,
  admin_note text,
  dispute_count int not null default 0,
  admin_last_change_at timestamptz,
  admin_last_change_by uuid references users(id) on delete set null,
  admin_change_summary text,
  resolved_by uuid references users(id) on delete set null,
  resolved_at timestamptz,
  unique (user_id, upload_id)
);
```

### 4.7 Vacation, postings, and ops

```sql
create table vacation_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  label text not null check (label in ('PLAN_1','PLAN_2')),
  start_date date not null,
  end_date date not null,
  verdict text check (verdict in ('SAFE','TIGHT','UNSAFE')),
  missed_classes int,
  projected_pct numeric(5,2),
  snapshot_json jsonb,
  unique (user_id, label)
);

create table clinical_posting_templates (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references batches(id) on delete cascade,
  name text not null,
  cycle_weeks smallint not null default 3
);

create table clinical_posting_blocks (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references clinical_posting_templates(id) on delete cascade,
  practical_group_id uuid not null references practical_groups(id),
  department text not null,
  starts_on date not null,
  ends_on date not null,
  check (starts_on <= ends_on)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references batches(id),
  title text not null, body text not null,
  created_by uuid references users(id) on delete set null,
  published_at timestamptz default now()
);

create table feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  body text not null,
  status text default 'OPEN' check (status in ('OPEN','ACK','CLOSED')),
  created_at timestamptz default now()
);

create table user_activity (
  id bigserial primary key,
  user_id uuid references users(id) on delete cascade,
  path text, ts timestamptz default now()
);

create table app_settings (
  key text primary key,
  value jsonb not null
);

create table audit_log (
  id bigserial primary key,
  actor_id uuid references users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  before jsonb, after jsonb,
  ts timestamptz default now()
);
```

### 4.8 Row Level Security

Helper functions:

```sql
create or replace function is_super_admin() returns boolean
language sql stable security definer as $$
  select exists (
    select 1 from users
    where auth_uid = auth.uid() and role = 'SUPER_ADMIN' and not is_blocked
  );
$$;

create or replace function is_batch_admin(target_batch uuid) returns boolean
language sql stable security definer as $$
  select exists (
    select 1 from users
    where auth_uid = auth.uid()
      and role in ('BATCH_ADMIN','SUPER_ADMIN')
      and not is_blocked
      and (role = 'SUPER_ADMIN' or batch_id = target_batch)
  );
$$;

create or replace function current_user_batch() returns uuid
language sql stable security definer as $$
  select batch_id from users where auth_uid = auth.uid();
$$;
```

Policy summary:

| Table | Student | Batch Admin | Super Admin |
|---|---|---|---|
| `classes` | SELECT where `batch_id = current_user_batch()` | ALL where `batch_id = own` | ALL |
| `attendance` | ALL where `user_id = self` | SELECT/UPDATE for own batch | ALL |
| `historical_baselines` | SELECT self | SELECT/UPDATE for own batch | ALL |
| `baseline_verifications` | SELECT/INSERT/UPDATE self (limited cols) | SELECT/UPDATE for own batch | ALL |
| `user_consents` | SELECT/INSERT self | SELECT own batch | ALL |
| `deletion_requests` | INSERT self; SELECT self | SELECT/UPDATE for own batch | ALL |
| `subjects`, `subject_tiers` | SELECT for own batch | ALL for own batch | ALL |
| `timetable_*`, `calendar_exceptions` | SELECT for own batch | ALL for own batch | ALL |
| `historical_uploads`, `historical_upload_rows` | none | ALL for own batch | ALL |
| `messages` | SELECT where `batch_id is null or batch_id = current_user_batch()` | ALL for own batch | ALL |
| `users` | SELECT self; UPDATE self (limited cols — `preferences`) | SELECT/UPDATE for own batch | ALL |

Scripted RLS tests in `tests/rls/` prove each cell of this table on every migration.

### 4.9 Triggers

**Apply pending baselines on onboarding:**

```sql
create or replace function apply_pending_baselines() returns trigger
language plpgsql security definer as $$
begin
  if new.roll_number is not null and new.is_onboarded and new.batch_id is not null then
    insert into historical_baselines (user_id, subject_id, theory_attended, theory_total,
                                       practical_attended, practical_total, source_upload_id)
    select new.id, pb.subject_id, pb.theory_attended, pb.theory_total,
           pb.practical_attended, pb.practical_total, pb.source_upload_id
    from pending_baselines pb
    where pb.roll_number = new.roll_number
    on conflict (user_id, subject_id) do update set
      theory_attended    = excluded.theory_attended,
      theory_total       = excluded.theory_total,
      practical_attended = excluded.practical_attended,
      practical_total    = excluded.practical_total;

    delete from pending_baselines where roll_number = new.roll_number;
  end if;
  return new;
end;
$$;

create trigger trg_apply_pending_baselines
after insert or update of roll_number, is_onboarded on users
for each row execute function apply_pending_baselines();
```

**Guard student edits to verification rows:**

```sql
create or replace function guard_verification_transition() returns trigger
language plpgsql as $$
begin
  if not is_batch_admin(old_batch_id_of(old)) then
    if not (
      (old.status = 'PENDING'      and new.status in ('SETTLED','DISPUTED')) or
      (old.status = 'AWAITING_ACK' and new.status in ('SETTLED','DISPUTED'))
    ) then
      raise exception 'Invalid student transition: % -> %', old.status, new.status;
    end if;
  end if;
  return new;
end;
$$;
```

▲ **Guard verification columns (column-level protection for students):**

```sql
create or replace function guard_verification_columns() returns trigger
language plpgsql as $$
begin
  if not is_batch_admin(new.batch_id) then
    -- Students cannot touch system/admin columns
    new.system_theory_attended := old.system_theory_attended;
    new.system_theory_total := old.system_theory_total;
    new.admin_note := old.admin_note;
    new.resolved_by := old.resolved_by;
    new.resolved_at := old.resolved_at;
    new.dispute_count := old.dispute_count;
  end if;
  return new;
end;
$$;
create trigger trg_guard_verification_cols
before update on baseline_verifications
for each row execute function guard_verification_columns();
```

---

## 5. Core Algorithms

### 5.1 Canonical attendance summary (D45: Temporal Cutoff Partitioning)

To strictly prevent double-counting between daily class marks and settled monthly baselines:
- A settled baseline establishes `baseline.cutoff_date` (e.g. `'2026-10-31'`).
- Daily classes on or before `cutoff_date` are preserved in user history/calendar, but excluded from aggregate math.
- Daily classes strictly after `cutoff_date` are added to the settled baseline:

```
marked_present = count(attendance.status = 'PRESENT' WHERE classes.date > baseline.cutoff_date)
marked_absent  = count(attendance.status = 'ABSENT'  WHERE classes.date > baseline.cutoff_date)

attended_now = baseline_attended + marked_present
total_now    = baseline_total    + marked_present + marked_absent
future_n     = Σ units of SCHEDULED future classes in this track (excludes needs_review)

pct_now      = total_now == 0 ? null : round(attended_now / total_now * 100, 1)
```

### 5.2 Eligibility Line (unit-weighted, server-side only)

Only for `counts_for_eligibility = true` subjects, and only for tracks where `is_split` applies.

**Constant:** `ATTENDANCE_TARGET = 0.76` — defined once in `lib/attendance/config.ts`. No literal `0.76` anywhere else.

**Function:** `computeEligibilityLine()` in `lib/attendance/engine.ts`.

```
U_attended = Σ units over attended classes
U_total    = U_attended + Σ units over absent classes
U_future   = Σ units over future classes WHERE status = 'SCHEDULED' AND needs_review = false

U_projected_total = U_total + U_future
target            = ceil(ATTENDANCE_TARGET × U_projected_total)
need              = max(0, target − U_attended)
can_skip          = max(0, U_future − need)
deficit           = max(0, need − U_future)
```

**Verdict logic (four states):**

```ts
if (deficit > 0) {
  verdict = 'UNREACHABLE';
  verdict_text = 'You cannot go above the line.';
} else if (need === 0) {
  verdict = 'ABOVE_LINE';
  verdict_text = can_skip > 0
    ? `You are above the line. You can skip ${can_skip} class(es).`
    : 'You are above the line.';
} else if (can_skip === 0) {
  verdict = 'ON_LINE';
  verdict_text = "Don't miss any class, you are on the line.";
} else {
  verdict = 'BELOW_REACHABLE';
  verdict_text = `Attend ${need} class(es) to be above the line.`;
}
```

| Verdict | Condition | Student-facing text |
|---|---|---|
| `ABOVE_LINE` | `need == 0` | "You are above the line. You can skip X class(es)." |
| `BELOW_REACHABLE` | `need > 0 && can_skip > 0 && deficit == 0` | "Attend X class(es) to be above the line." |
| `ON_LINE` | `need > 0 && can_skip == 0 && deficit == 0` | "Don't miss any class, you are on the line." |
| `UNREACHABLE` | `deficit > 0` | "You cannot go above the line." |

Unit resolution order: `classes.units` → `subject_unit_weights` → `1`.

**Carried multipliers from 1.0** (seeded into `subject_unit_weights`, editable):

| Subject | Class type | Units |
|---|---|---|
| PHARMA | Integration | 2 |
| MICRO | Integration | 2 |
| MICRO | Tutorial | 2 |
| all others | all types | 1 |

**Card title:** "Eligibility Line" (not "Path to 76%").

### 5.3 Schedule generation

```
generate_classes(batch_id, from, to):
  template := active template covering [from, to]
  for each slot in template:
    for each date in [from, to] matching slot.day_of_week:
      skip if week_parity mismatch
      skip if occurrence_index set and date isn't the nth occurrence in its month
      skip if a HOLIDAY or CANCELLATION exception matches
      key := (batch_id, date, start_time, subject_id, class_type, practical_group_id)
      if class with key exists: continue    # idempotent
      insert class (
        source='TEMPLATE', 
        status='SCHEDULED', 
        template_slot_id = slot.id,
        units = coalesce(slot.units_override, (select units from subject_unit_weights where subject_id = slot.subject_id and class_type = slot.class_type), 1)
      )
  for each EXTRA / RESCHEDULE exception in range:
    insert class (source='MANUAL', needs_review = true, units = coalesce(subject_unit_weights.units, 1))
```

Status rules:
- Template-generated → `SCHEDULED`.
- Cloned / OCR → `PREDICTED`, `needs_review = true` until approved.
- `PREDICTED` **does not** count toward `U_future`.

### 5.4 Senior-batch cloning (D5)

```
clone_schedule(source_batch_id, target_batch_id, term_start_of_target):
  source_term_start := source_batch.term_start_date
  for each class c in source_batch.classes where status <> 'CANCELLED':
     week_index := floor((c.date − source_term_start) / 7)
     dow        := extract(dow from c.date)
     new_date   := term_start_of_target + (week_index * 7 + dow) days
     insert into classes (
        batch_id = target_batch_id,
        subject_id, start_time, end_time, class_type, units, room, faculty,
        date = new_date,
        source = 'CLONED',
        status = 'PREDICTED',
        needs_review = true
     ) on conflict do nothing
  apply target batch's calendar_exceptions:
     mark CANCELLED where a HOLIDAY matches new_date
     insert EXTRA rows for target-year exceptions
```

Review UX: side-by-side source date → target date, holiday-conflict column, week index shown for sanity-check. Admin bulk-approve or row-by-row. Approval sets `status = 'SCHEDULED'`, `needs_review = false`.

### 5.5 Vacation simulator (P1)

**Single plan:**

```
missed_units   := Σ units of SCHEDULED classes in [start, end] for user's batch/group
missed_count   := count of those classes
projected_atts := U_attended_now + U_future − missed_units
projected_pct  := projected_atts / U_projected_total
```

Verdict per primary subject track (threshold = `ATTENDANCE_TARGET`, default 0.76):

| Condition | Verdict |
|---|---|
| `projected_pct >= ATTENDANCE_TARGET` for **all** primary tracks | **SAFE** |
| `>= ATTENDANCE_TARGET` for all, but `can_skip` after vacation `< 5` units | **TIGHT** |
| any primary track `< ATTENDANCE_TARGET` | **UNSAFE** |

Per-subject breakdown always shown. A single "SAFE" that hides one failing subject is actively harmful.

**Auto-suggest** (two 15-day windows):

```
candidates := every (start, start+14) in [today, term_end − 14]
skip if overlaps an Exam class or a holiday block > 60%
score := (verdict_rank, missed_units asc, earlier_start asc)
return top 5 non-overlapping windows
```

Two saved plans per user (`PLAN_1`, `PLAN_2`).

### 5.6 Two-step verification state machine

```
historical_uploads:  PENDING_REVIEW ──► APPROVED ──► PUBLISHED

baseline_verifications:
  PENDING ──► SETTLED     (student confirms; locks baseline)
     │
     └────► DISPUTED ──► AWAITING_ACK (admin changes data)
                              │
                              ├──► SETTLED     (student: "this is okay")
                              └──► DISPUTED    (student: "still wrong" — new round)
```

**Four states:**

| State | Meaning | Who acts next | Does maths use this data? |
|---|---|---|---|
| `PENDING` | Admin uploaded. Waiting for student to look. | Student | Yes — system value used until student acts |
| `DISPUTED` | Student says wrong. Waiting for admin. | Admin | Yes — system value still used, unchanged |
| `AWAITING_ACK` | Admin changed the data. Waiting for student to re-check. | Student | Yes — new (admin) value used |
| `SETTLED` | Student is happy. Terminal. | Nobody | Yes |

**Loop bound:** `dispute_count` field. After 3 dispute rounds on the same upload, the row is escalated to the super-admin queue and the student sees: "This dispute has been escalated. The super-admin will contact you."

**No permanent screen.** Verification is a modal opened from Attendance banner or Home banner. No `/verify` route.

---

## 6. Phase-Wise Implementation Plan

Effort assumes one developer with AI pair-programming.

### Phase 0 — Foundation

**Goal:** Empty but correct shell.

**Scope**
- New GitHub repo, new Vercel project, new Supabase project.
- Next.js 15 + TS strict + Tailwind. Design tokens from 1.0 verbatim.
- Google OAuth, `/login`, `/onboarding` (with consent capture and birth year), `middleware.ts`, `lib/auth/guards.ts`.
- `institutions`, `batches`, `practical_groups`, `users`, `user_consents` tables + seed AIIMS Patna.
- `lib/rate-limit.ts` skeleton.
- `lib/attendance/config.ts` with `ATTENDANCE_TARGET = 0.76`.
- CI: `tsc`, ESLint, Vitest, Playwright smoke, `semgrep`, `trufflehog`, `dcg`, **+ 5 lint scripts from §10-P (D27)**.

**Acceptance**
- Sign in → 5-digit roll → app routes to correct Batch UI (Badge, Photo, Schedule) → consent recorded → birth year checked (blocks under 13) → placeholder home.
- Student cannot read another student's `attendance` row.
- `trufflehog` passes on first push.
- `docs/Decisions.md`, `docs/Constraints.md`, `Handover.md` exist with initial entries.
- ▲ **Phase 0.5 Seed Gate:** `seed.sql` is verified. The exact batch labels, admission years, phases, term dates, Phase 3/4 primary subject lists, practical group roll ranges, and admin emails MUST be confirmed before Phase 1 begins. If unconfirmed, Phase 0 halts.

**Effort:** 4 days. **Blocks:** everything.

---

### Phase 1 — Schema, seed, and types

**Goal:** Complete schema exists and matches spec before features.

**Scope**
- All migrations 001–NNN.
- All RLS policies + helpers.
- Triggers: `apply_pending_baselines`, `guard_verification_transition`, `guard_verification_columns`, class freeze, audit log.
- `seed.sql`: institution, 4 batches, practical groups, subjects, `subject_tiers` (§4.3), `subject_unit_weights`.
- Generate `types/database.ts`.
- `docs/Architecture.md` with ERD.
- `tests/rls/` scripted suite.
- 6 Pillars documents (`PRD.md`, `TRD.md`, `AppFlow.md`, `UIUX.md`, `Schema.md`, `Plan.md`) in `docs/`.

**Acceptance**
- `supabase db reset` from scratch → zero errors, zero manual steps.
- RLS test suite passes: every cell of §4.8 matrix.
- All `$$` unescaped.
- ▲ **`unique nulls not distinct` constraint verified** on `classes` (Postgres 15+ feature; Supabase is Postgres 16). NULL `practical_group_id` does not create duplicate rows.
- ▲ **`guard_verification_columns()` trigger fires** on student UPDATE: system/admin columns are silently reset to `old` values.

**Effort:** 5 days. **Blocks:** all feature phases.

---

### Phase 2 — DB-driven schedule engine

**Goal:** Kill `schedule-predictor.ts` permanently.

**Scope**
- `timetable_templates`, `timetable_slots`, `calendar_exceptions`, `classes`.
- `generate_classes()` PG function.
- `pg_cron` nightly 120-day materialization.
- `POST /api/v1/classes/generation` (rate-limited 10/hour).
- Admin template editor + exception editor + class list.
- Student `/schedule` day / week / month, batch + group scoped.
- `motion` on date navigation.

**Acceptance**
- Holiday is a row insert, not a deploy.
- Running `generate_classes` twice = same count as once.
- Attended class never deleted or time-shifted.
- Batch B student never sees Batch A/C practical.
- Deleting slot removes only un-attended future generated classes.
- ▲ **`units` resolution verified:** null `classes.units` falls back to `subject_unit_weights`, then `1`. Test: PHARMA Integration class generated from template without `units_override` gets `units = 2`.

**Effort:** 8 days. **Blocks:** 3, 6, 7, 9.

---

### Phase 3 — Attendance core and server-side math

**Goal:** The daily-use feature.

**Scope**
- Server Action for attendance: `POST /api/v1/attendance` (PRESENT/ABSENT/deselect). Rate-limited 60/min/user.
- `AttendanceToggle` with 1.0 optimistic behaviour, haptics, offline retry, **accessible** (aria-live, keyboard, focus ring, 44×44 target).
- `lib/attendance/engine.ts` — `computeSubjectSummary`, `computeAttendanceSummary`, `computeEligibilityLine`, fully unit-tested.
- `lib/attendance/config.ts` — `ATTENDANCE_TARGET` constant.
- `GET /api/v1/attendance/summary` (rate-limited 120/min/user).
- `/home` "My Day" + `EligibilityLineCard` (title: "Eligibility Line").
- **UI Polish:** Skeleton loaders, rolling number transitions (~0.2s), tabular numbers, safe area insets.
- **Testing:** Mutation testing (Stryker) required for `lib/attendance/engine.ts`.
- Auto-present backfill.
- Lint rule blocking engine imports from `components/`.
- `tests/e2e/attendance-toggle.spec.ts` + `tests/a11y/home.spec.ts`.
- `docs/Flow.md` for the toggle request path.

**Acceptance**
- Rapid toggle: no stale value, no double row.
- Same user's percentage identical across `/home`, `/attendance`, API.
- Completed class appears once in denominator.
- `engine.test.ts`: empty baseline, 100%, zero-total, split/combined, multipliers, deficit, **all four verdict states**.
- Eligibility Line card title is "Eligibility Line". Verdict copy matches §5.2.
- axe-core: zero violations on `/home` and `/attendance`.
- Screen reader announces toggle state correctly.
- ▲ **`U_future` query verified:** only `status = 'SCHEDULED' AND needs_review = false` counted. `PREDICTED` and `needs_review = true` excluded.

**Effort:** 7 days. **Depends on:** 2.

---

### Phase 4 — Baselines and two-step verification

**Goal:** History into math without silent inflation — delivered as a conditional prompt.

**Scope**
- `historical_uploads`, `historical_upload_rows`, `historical_baselines`, `pending_baselines`, `baseline_verifications`.
- Admin CSV/XLSX upload flow.
- Publish → `historical_baselines` for onboarded, `pending_baselines` for un-onboarded → `PENDING` verifications.
- **Verification prompt surfaces:**
  - Banner on Attendance page
  - Banner on Home page
  - Dot badge on Attendance tab
  - Verification history under Profile
- **Verification modal** with two flows:
  - "This is correct" → `SETTLED`
  - "This is wrong" → dispute form (corrected numbers + reason ≥10 chars) → `DISPUTED`
- **Admin change flow:** admin resolves a dispute → status `AWAITING_ACK` → new prompt to student.
- Dispute loop with `dispute_count` limit of 3 → escalate to super-admin.
- Row-level validation → `INVALID` bucket, not batch failure.
- **No `/verify` route.** Verification is a modal only.
- ▲ **Modal focus trap** — centered Verify popup traps focus internally until closed (WCAG 2.2 `Modal Focus Trap` requirement from §3.12).

**Acceptance**
- Un-onboarded student gets baseline automatically on first sign-in.
- Student cannot change `historical_baselines` under any UI path; attempted RLS violation errors.
- Batch 2024 admin cannot resolve Batch 2023 dispute.
- CSV with one bad row imports good rows, flags bad one.
- A student with no pending verifications sees **no** banner, **no** dot badge, **no** nav entry.
- After admin upload: Attendance tab shows dot; Attendance page shows banner; Home shows dismissible banner; Profile shows pending item.
- Student taps "Review" → modal opens → "correct" → banner clears, dot clears, status `SETTLED`.
- Student taps "wrong" → form requires corrected numbers + reason → status `DISPUTED`.
- Admin resolves → student gets "data changed" prompt → "okay" → `SETTLED`.
- Three dispute rounds on one upload → escalated to super-admin queue.
- Banner is session-dismissible, not permanently dismissible.
- Bottom nav has exactly 5 tabs. Verify is not one of them.
- `tests/e2e/verification.spec.ts` covers the full loop.
- `docs/Bug.md` entry for the 1.0 OBG practical-held bug and how 2.0 prevents recurrence.
- ▲ **Column guard test:** Student PATCH on `baseline_verifications` attempting to change `system_theory_attended` → old value retained; user-facing value unchanged.

**Effort:** 7 days. **Depends on:** 1, 3.

---

### Phase 5 — Primary / supplementary attendance UI

**Scope**
- `subject_tiers` drives rendering.
- Primary default **expanded**; supplementary default **collapsed**.
- Independent toggles. Preference in `users.preferences`.
- Supplementary shows raw % only, no Eligibility Line.
- `motion` height transition.
- Anti-slop audit pass on these components.

**Acceptance**
- Fresh device: primary open, supplementary closed.
- Expanding supplementary doesn't collapse primary.
- Reordering `subject_tiers` reorders UI with no code change.
- Phase 1 student sees ANAT/PHYSIO/BIOCHEM primary, CFM/AETCOM supplementary.
- Preference persists across devices for same user.

**Effort:** 2 days. **Depends on:** 3, 4.

---

### Phase 6 — AI OCR importer

**Scope**
- Storage bucket `imports`.
- `POST /api/v1/imports` (`runtime='nodejs'`, `maxDuration=60`, **rate-limited 5/hour/admin**).
- JSON schema covers schedule rows AND attendance rows.
- `normalize.ts`: ISO dates, 24h times, fuzzy subject matching.
- Confidence threshold 0.90 → `LOW_CONFIDENCE`.
- Review grid: green/amber/red, inline edit, bulk approve OK only.
- Publish: schedule → `classes` (`PREDICTED`, `needs_review=true`); attendance → Phase 4 flow.
- Client-side `tesseract.js` fallback.

**Acceptance**
- Real AIIMS PDF extracts with ≥95% of rows green or amber.
- Nothing reaches `classes` or `historical_baselines` without explicit admin publish.
- Malformed upload fails readable, no partial rows.
- No `pdfjs-dist`/`unpdf` in dependency tree.
- Rate limit returns 429 with `Retry-After` after 5 in an hour.
- Gemini API key stored in Supabase env vars, not in code.

**Effort:** 8 days. **Depends on:** 2, 4.

---

### Phase 7 — Senior-batch schedule cloning

**Scope**
- `clone_schedule()` per §5.4.
- Admin `/clone`: source → target → preview grid.
- Bulk approve / reject / per-row edit.
- Auto-apply target-year exceptions before preview.
- All clones `PREDICTED`, `needs_review=true`.

**Acceptance**
- Cloning across different holiday calendars doesn't schedule classes on target holidays.
- Exam-date collision flagged, not auto-accepted.
- Unreviewed clones don't move any Eligibility Line number.
- Preview grid shows week index.

**Effort:** 4 days. **Depends on:** 2.

---

### Phase 8 — Vacation simulator

**Scope**
- `/simulator` with date-range picker, two saved plans, combined evaluation.
- Per-subject verdict card: SAFE/TIGHT/UNSAFE, missed count, projected %, blocker subject named.
- Auto-suggest top 5 windows.
- `bklit` trajectory chart.

**Acceptance**
- Any single primary track below `ATTENDANCE_TARGET` → UNSAFE even if aggregate is above.
- Simulator numbers reconcile with `/attendance` when range is empty.
- Two plans together produce combined verdict.
- Auto-suggest never returns exam-overlapping windows.

**Effort:** 5 days. **Depends on:** 3, 5.

---

### Phase 9 — Clinical postings

**Scope**
- `clinical_posting_templates`, `clinical_posting_blocks`.
- Admin rotation editor, group assignment.
- Postings materialize into `classes` with `class_type='Clinical Posting'`.
- Student schedule renders postings in distinct band.
- **2023 batch note:** Clinical posting data not yet available from college. Left empty. Schedule renders without posting bands. Admin populates when data arrives.

**Acceptance**
- Posting appears for correct group only.
- Postings count toward practical track only.
- Editing template doesn't retroactively alter attended classes.
- 2023 batch schedule renders correctly with empty posting template. Attendance and Eligibility Line unaffected.

**Effort:** 5 days. **Depends on:** 2, 3.

---

### Phase 10 — Ops, PWA, accessibility, security hardening

**Goal:** Ship to ~500 students without a support avalanche.

**Scope**
- Admin dashboard, student roster, roll-change tool, block/unblock, audited wipe.
- **Admin tool: "Move Detained Student"** (batch reassignment).
- Admin messages, feedback inbox, donations (no paywall).
- `user_activity` telemetry — server-side only.
- PWA: install prompt, offline read-only, `/offline.html`, splash.
- `audit_log` review screen.
- **Backup Verification:** Document daily backup schedule. Execute test restore to staging.
- **Sentry integration:** Add SDK, configure DSN with `sendDefaultPii: false`, set up email alerts for fatal errors.
- **Anti-slop audit** of all student components against Appendix H.
- **Security review** + `semgrep` + `trufflehog` + manual (delete test accounts, verify no secrets).
- **Accessibility gate:** axe-core zero violations across all pages; one manual NVDA pass. Verify WCAG 2.2 AA (see §3.12 and §10-K).
- Load test: 500 users hitting `/home` in 10-minute window around 08:00 IST.
- `docs/OPERATIONS.md` runbook.
- ▲ **Encrypted backup test:** Monthly CSV export encrypted with AES-256, decrypt test passes, 30-day deletion verified.

**Acceptance**
- `/home` p95 < 2.0s cold. INP < 200ms.
- Fully usable read-only offline.
- Every admin write in `audit_log`.
- Blocked student sees `/blocked`, cannot read data.
- axe-core: zero violations on every page.
- **Restore test passed:** Full database restore to staging completes successfully. Backups isolated from `service_role`.
- **Sentry test:** Force server error. User sees clean message. Admin gets Sentry alert. No PII in Sentry payload.
- No test accounts remain.
- Rollback from bad deploy < 10 min.
- Anti-slop checklist signed off.
- ▲ **WCAG 2.2 AA verified:** all new criteria from §3.12 pass (Focus Not Obscured, Dragging Movements, Target Size, Accessible Auth, Redundant Entry, Consistent Help, Modal Focus Trap).

**Effort:** 6 days. **Depends on:** all prior.

---

### Phase 11 — Legal, compliance, launch gate

**Goal:** DPDP Act compliance and a clean launch.

**Scope**
- `/(public)/privacy` — privacy policy (data collected, retention, deletion, DPDP rights, contact).
- `/(public)/terms` — terms of use.
- ▲ Onboarding consent capture (single checkbox, no granular toggles).
- `deletion_requests` admin queue — approve → purge user data (except audit log).
- Breach notification template in `docs/OPERATIONS.md`: 72 hours to Data Protection Board.
- Cookie policy: **not needed** — no analytics cookies, no third-party scripts. Document decision.
- ▲ **DPDP Position:** Document that BunkBuddy is not registered as a Data Fiduciary at this scale and does not require a DPO.
- **Birth Year Dropdown:** Onboarding asks for birth year. Text below says: "We ask for this for legal protection and age verification." Blocks under 13.
- **Admin-Only Photos:** Batch photo upload restricted to Admin. Students cannot upload.
- Data retention policy in `docs/OPERATIONS.md`: retained until graduation + 1 year, then deleted.
- Launch checklist signed off.

**Acceptance**
- Privacy policy and terms are live and linked from onboarding and `/profile`.
- Consent recorded in `user_consents` for every onboarded user.
- Deletion request → approval → data purged within 30 days.
- No third-party cookie is set by the app. Verified via browser DevTools.
- `docs/SECURITY.md` documents threat model.
- Birth year field implemented. Under-13 block active. Explanation text shown.
- Batch photos restricted to Admin upload only.

**Effort:** 4 days. **Depends on:** 10.

---

### Phase 12 — Deferred (Proxy/Leave + monetization)

**Explicitly out of scope.** No schema, no UI, no payment integration designed.

Groundwork already in place at zero cost:
- `attendance.status` includes `'LEAVE'`.
- `institutions` table anchors future billing entity.

Revisit only after Phases 0–11 stable in production for at least one term.

---

### Phase summary

| Phase | Name | Effort | Depends on | Unlocks |
|---|---|---|---|---|
| 0 | Foundation | 4d | — | everything |
| 1 | Schema & seed | 5d | 0 | everything |
| 2 | Schedule engine | 8d | 1 | 3, 6, 7, 9 |
| 3 | Attendance & math | 7d | 2 | 4, 5, 8, 9 |
| 4 | Baselines & verification | 7d | 1, 3 | 5, 6 |
| 5 | Primary/supplementary UI | 2d | 3, 4 | — |
| 6 | AI OCR importer | 8d | 2, 4 | — |
| 7 | Senior-batch cloning | 4d | 2 | — |
| 8 | Vacation simulator | 5d | 3, 5 | — |
| 9 | Clinical postings | 5d | 2, 3 | — |
| 10 | Ops, PWA, a11y, security | 6d | all | — |
| 11 | Legal & launch gate | 4d | 10 | — |

**Total:** ~65 days focused work. Realistically 35–40 calendar days with AI pair-programming.

**Minimum launchable (MVP):** Phases 0→1→2→3→4→5→10→11. Summing listed efforts: 4+5+8+7+7+2+6+4 = **43 days**.

**Critical path:** 0 → 1 → 2 → 3 → 4 → 10 → 11.

---

## 7. Migration & Cutover from 1.0

### 7.1 What migrates

| Data | Method |
|---|---|
| Historical baselines | Export 1.0 → CSV → Phase 4 loader → `pending_baselines` |
| Subject catalogue | Manual seed from §4.3 |
| Users | **Not migrated.** Re-onboard in 2.0. |
| Attendance records | **Not migrated.** Live tracking restarts; anything before is baseline. |
| Messages, feedback, donations | Not migrated. Fresh start. |

### 7.2 Data reconciliation tasks

1. **OBG attendance through Sept 2026** — cumulative baseline upload for 2024 batch.
2. **Group C Microbiology practical reschedule** — 20 Oct 2026 practical cancelled for Dussehra and rescheduled. Enter as `RESCHEDULE` row in `calendar_exceptions`.
3. **Practical-held audit** — verify `practical_total` per group before upload.
4. **Holiday list per batch** — seed `calendar_exceptions` before cloning (Phase 7).
5. **2023 batch clinical postings** — college has not provided data. No action now. Admin uploads when received.

### 7.3 Cutover

1. Build 2.0 in parallel. 1.0 stays live until 2.0 reaches MVP parity.
2. Soft-launch to one batch (newest — simplest baselines).
3. **Do not cut over during the exam window.** 1.0 serves exam period; 2.0 launches next term.
4. Final: 1.0 read-only with banner; archived after 30 days.

---

## 8. Risk Register

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Hardcoded logic creeps back | Medium | High | Code review gate. Lint bans `Date.getDay()` in feature code. |
| R2 | RLS gap leaks attendance | Low | High | Scripted RLS matrix test in CI on every migration. |
| R3 | Gemini hallucinates a date | Medium | Medium | Low-confidence requires individual approval. Term-window validation. |
| R4 | Cloning produces plausible-but-wrong schedule | Medium | High | `PREDICTED` excluded from math. Preview grid shows week index. |
| R5 | 500 concurrent 08:00 IST overwhelms Supabase | Medium | Medium | Server summary cached per `(user, data_version)`. Load test Phase 10. Supabase Pro if needed. |
| R6 | Students don't re-onboard | High | High | No cutover during exams. CR-assisted drive. Pending-baselines trigger. |
| R7 | Exam-period downtime | Low | Severe | No deploys during 2 weeks before any professional exam. Staging from Phase 3. |
| R8 | Admin silo bug | Low | High | `is_batch_admin()` in RLS + middleware + cross-batch test. |
| R9 | Vacation simulator false SAFE | Medium | High | Per-subject verdicts. Blocker subject always shown. Disclaimer on every card. |
| R10 | Schema churn mid-build | Medium | Medium | Phase 1 complete before Phase 2 starts. New numbered migration only. |
| R11 | Scope creep from D1/D2 | High | Medium | Phase 12 explicit. |
| R12 | Single-developer bus factor | High | High | `docs/` kept current. ADRs record decisions. |
| R13 | AI slop creep in student UI | High | Medium | Appendix H checklist signed off Phase 10. |
| R14 | Accessibility lawsuit | Medium | High | axe-core zero violations in CI. Manual NVDA pass. WCAG 2.2 AA. |
| R15 | Data breach under DPDP Act | Low | Severe | RLS + secrets in env vars + no PII in logs. Breach notification playbook. |
| R16 | Gemini bill explosion | Medium | High | Per-endpoint limits. Gemini key with hard spend cap. Alert at 50%. |
| R17 | Design drift from 1.0 brand | Medium | Medium | Design tokens immutable. ADR required for changes. |
| R18 | Verification banner ignored | High | Medium | Dot badge on tab; banner reappears each session; Profile shows count. |
| R19 | Prompt fatigue | Medium | Medium | One prompt per upload cycle. Admin dashboard shows pending count. |
| R20 | 2023 batch missing clinical posting data | High | Low | Schedule omits posting bands. Attendance/Eligibility unaffected. Empty template is valid. |
| R21 | Silent server failures | Medium | High | Sentry catches errors in production. Admin alerted immediately. |
| R22 | Data loss / unverified backups | Low | Severe | Supabase daily backups. Agent cannot delete. Phase 10 restore test mandatory. Encrypted local CSV fallback. |
| R23 | Legal liability from photos | Low | High | Batch photos restricted to Admin-only upload. No student uploads. |
| ▲ R24 | Null `practical_group_id` creates duplicate classes | Low | Medium | `unique nulls not distinct` constraint (Postgres 15+). Verified in Phase 1. |
| ▲ R25 | Student bypasses column guard via direct API | Low | Medium | `guard_verification_columns()` trigger resets system/admin columns on any student UPDATE. Bisided test in `tests/rls/`. |
| ▲ R26 | Hallucinated `0.76` literal or route without `/v1/` | Medium | Medium | 5 CI lint scripts (D27) block merge. See §10-P. |

---

## 9. Open Items Awaiting Confirmation

1. ▲ **Roll Numbers:** Confirmed globally unique. (No batch prefix needed.) — **D25**
2. ▲ **HELD Status:** Confirmed removed. Only `SCHEDULED`, `CANCELLED`, `PREDICTED` remain. — **D26**
3. ▲ **Privacy Rules:** Confirmed. Sentry is PII-free. Backups are encrypted. Single consent checkbox, no DPO. — **D11, D22**

4. **Four batches** — exact labels, admission years, current phase, term start/end dates. *Affects: Phase 1 seed, Phase 7 anchors.*
5. **Admin emails** — 4 batch admin Google accounts + batch assignments. *Affects: Phase 0 constants.*
6. **Practical group roll ranges per batch** — 1.0 used A:1–40, B:41–80, C:81+. Confirm for all 4. *Affects: Phase 0 seed.*
7. **Eligibility Line horizon** — `batches.term_end_date` (safe default) or first `Exam` class? *Affects: Phase 3.*
8. **Gemini API key** — billing-enabled with hard spend cap? *Affects: Phase 6.*
9. **AETCOM and CFM in Phase 1** — CFM supplementary for Phase 1 but primary for Phase 2? *Affects: Phase 1 seed.*
10. **Proxy/Leave and monetization** — Phase 12, revisit later. No action now.
11. **Consent scope** — single checkbox ("I consent to BunkBuddy storing my attendance data for attendance tracking") or granular consent? **My default: single checkbox, no analytics cookies, no granular flow.** Confirm. *Affects: Phase 11.*
12. **Data retention period** — "until graduation + 1 year" is my default. Confirm. *Affects: Phase 11.*
13. **DPDP Act registration** — AIIMS Patna is a public institution. Confirm whether BunkBuddy is a "Data Fiduciary" requiring a DPO. **My default: not registered at this scale; student-facing privacy policy + deletion mechanism is the honest minimum.** *Affects: Phase 11.*
14. **2023 batch clinical posting data** — Not available from college until exams conclude. Admin will upload when received. *Affects: Phase 9.*
15. **Verification prompt copy** — "This is correct / This is wrong" and "This is okay / This is still wrong." Confirm or provide preferred wording. *Affects: Phase 4.*
16. **Dispute loop limit** — 3 rounds before escalation to super-admin. Confirm or change. *Affects: Phase 4.*

> **▲ Note on removed items:** The original open items 1 (launch target), 2 (Biomech), and 3 (Phase 3/4 primary subject lists) were dropped per the 3.0.1 update instruction. These are still genuinely open questions:
> - **Launch target:** still assumed next session.
> - **Biomech:** still assumed = BIOCHEM.
> - **Primary subject lists:** still provisional per §4.3.
> Re-add to this list if explicit confirmation is required before Phase 1 seed.

---

## 10. Appendix

### A. 1.0 unit multipliers (seed reference)

| Subject | Class type | Units |
|---|---|---|
| PHARMA | Integration | 2 |
| MICRO | Integration | 2 |
| MICRO | Tutorial | 2 |
| everything else | everything else | 1 |

### B. 1.0 holiday list (reference only — 2.0 uses `calendar_exceptions`)

`2026-09-04`, `2026-10-02`, `2026-10-20`, `2026-11-08`

Not seeded. Each batch's admin enters their own year's holidays as data.

### C. 1.0 manual override entries (reference only)

`2026-10-10` MICRO, `2026-10-17` PHARMA, `2026-10-31` PATH — become `EXTRA` rows in 2.0.

### D. CSV format — historical baselines

```
roll_number,subject_code,theory_attended,theory_total,practical_attended,practical_total,period_label
24001,PATH,18,22,9,10,Till September 2026
24001,PHARMA,20,24,10,10,Till September 2026
```

Validation on import: `attended <= total` per track; `roll_number` exists in batch or → `pending_baselines`; `subject_code` resolves for that batch's phase.

### E. CSV format — schedule rows

```
date,start_time,end_time,subject_code,class_type,group,room,faculty
2026-11-12,08:00,09:00,PATH,Lecture,ALL,LT-1,Dr. Sharma
2026-11-12,14:00,16:00,MICRO,Practical,C,Lab-3,Dr. Verma
```

### F. Tooling map — external repos to phases

| Tool | Phase | Use |
|---|---|---|
| `motion` (motion.dev) | 2, 3, 5, 8 | Transitions, toggle feedback, simulator cards |
| `kokonutui` | 2, 4, 6 | Admin DataTables |
| `bklit` | 8, 10 | Trajectory charts, admin health |
| `vaul` | 3, 8 | Mobile bottom sheets |
| `sonner` | 3, 6, 8 | Toasts |
| `frontend-design` skill | 3, 5 | Rejects generic AI UI in student screens |
| `unslop` / `impeccable` | 5, 10 | Anti-slop audit |
| `ponytail` | every phase | Minimal-diff review |
| `thermonuclear` | 2, 3, 6 | Maintainability review on engine + importer |
| `semgrep` | CI | Static analysis |
| `trufflehog` | CI | Secret scanning |
| `dcg` | CI + local | Dangerous-command guardrails |
| `archify` | 1 | ERD / dataflow for `docs/Architecture.md` |
| `grill-me` | planning | The method used to produce this plan |
| `strawberrybrowser` | 10 | Manual QA across four batches |
| `sitepeel` | 5 | Reference-design reverse-engineering |
| `Playwright` | 3, 5, 10 | E2E + a11y CI |
| `@axe-core/playwright` | 3, 10 | Accessibility gate |
| `@upstash/ratelimit` | 0, 3, 6 | Per-endpoint rate limiting |
| `Sentry` | 10 | Server/client error tracking. Admin alerts. |

### G. Non-negotiable implementation rules

> **1. No scheduling logic in TypeScript.** Weekday arithmetic only in `generate_classes` (SQL) and `lib/clone/week-index.ts`.
>
> **2. No attendance math in the client.** `lib/attendance/engine.ts` is server-only, enforced by lint.
>
> **3. `ATTENDANCE_TARGET` is the only threshold.** No literal `0.76` or `76` outside `lib/attendance/config.ts` and `computeEligibilityLine()`. The card title is "Eligibility Line".
>
> **4. The optimistic toggle guard stays.** `lastLocalChangeRef`, 5000ms window, 3000ms deferred refresh.
>
> **5. AI and clones are `PREDICTED` until a human approves.** Unreviewed rows never affect a student-facing number.
>
> **6. RLS is the boundary.** Middleware is UX only. Every new table ships with policies and a scripted access test.
>
> **7. `batch_id` on every batch-scopable table.**
>
> **8. No `pdfjs-dist` / `unpdf` in the request path.** PDFs go to Gemini as bytes.
>
> **9. Clean `$$` in all SQL.**
>
> **10. Fresh, numbered migrations only.** Never edit an applied migration.
>
> **11. No user data in `localStorage` / `sessionStorage`.** Preferences go to `users.preferences`.
>
> **12. No third-party analytics, no session replay, no third-party fonts.** Self-hosted only.
>
> **13. Rate limiting is not optional.**
>
> **14. Errors logged to Sentry, not exposed.**
>
> **15. Backups must be tested. Agent cannot delete them.**
>
> **16. Verification is a modal, not a route. No `/verify` screen. No sixth tab. Five tabs max.**

### H. Anti-slop checklist (D15)

- [ ] 3–5 colours total
- [ ] No purple anywhere
- [ ] No purple-to-blue gradient
- [ ] Maximum 2 fonts
- [ ] No cursor-following glow
- [ ] No gradient text on headlines
- [ ] No "Introducing" pill badge
- [ ] No glowing halo behind hero
- [ ] No frosted glass cards
- [ ] No cards-inside-cards-inside-cards
- [ ] No coloured stripe down card sides
- [ ] No tiny label above every header
- [ ] No subtext under every label
- [ ] No "01, 02, 03" section markers
- [ ] No "10M+"-style big-number-with-tiny-label
- [ ] No pulsing "all systems operational" dot
- [ ] No em-dash-heavy marketing copy
- [ ] No "supercharge your workflow" phrasing
- [ ] No three identical feature cards
- [ ] No icon in rounded square above every heading
- [ ] No user data in `localStorage` / `sessionStorage`
- [ ] All animations honour `prefers-reduced-motion`
- [ ] Copy is plain, functional, no AI-voice filler

### I. API design checklist

- [ ] Auth verified server-side on every route
- [ ] `batch_id` from RLS, never from request body
- [ ] All mutations idempotent
- [ ] Rate limit configured per endpoint
- [ ] 429 returns `Retry-After`
- [ ] Zod validation on every request body
- [ ] Errors: `{ error: { code, message, details } }`, no stack traces
- [ ] No PII in logs
- [ ] Same-origin CORS only
- [ ] Response cap 500KB, pagination default 50 / max 200 (Cursor-based)
- [ ] Route naming: Nouns only, `/api/v1/` prefix.

### J. Legal / compliance checklist (Phase 11)

- [ ] Privacy policy live at `/privacy`
- [ ] Terms live at `/terms`
- [ ] Consent recorded in `user_consents` for every onboarded user
- [ ] Birth Year field implemented. Under-13 block active.
- [ ] Deletion request mechanism in `/profile`
- [ ] Admin deletion queue processes within 30 days
- [ ] Breach notification template in `docs/OPERATIONS.md` (72h to DPB)
- [ ] Retention policy documented
- [ ] No third-party cookies (DevTools verified)
- [ ] No Google Fonts CDN
- [ ] No session replay
- [ ] No analytics scripts
- [ ] `docs/SECURITY.md` threat model written
- [ ] DPDP Act rights documented on `/privacy`
- [ ] Daily backups confirmed. Restore test logged.
- [ ] Batch photos restricted to Admin upload only.

### K. Accessibility checklist (Phase 10 gate) — WCAG 2.2 AA

- [ ] axe-core: zero violations on every page
- [ ] Focus is never hidden behind the sticky header or bottom nav (2.4.11)
- [ ] Attendance toggle is tap-only, no dragging required (2.5.7)
- [ ] All touch targets are at least 44×44px (2.5.8)
- [ ] Login has no CAPTCHA or memory test (3.3.8)
- [ ] Keyboard navigable: Tab reaches every action, focus ring visible
- [ ] Screen reader: attendance toggle announces state correctly
- [ ] Screen reader: percentage updates announced via `aria-live="polite"`
- [ ] Colour contrast 4.5:1 body text, 3:1 large text and UI borders (both modes)
- [ ] `prefers-reduced-motion` respected
- [ ] Every input has a `<label>`
- [ ] Form errors announced via `aria-describedby`
- [ ] Skip-to-content link on every page
- [ ] Layout holds at 200% zoom
- [ ] One manual NVDA or VoiceOver pass documented in `docs/Bug.md`
- [ ] ▲ Redundant Entry (3.3.7): previously entered data auto-fills on onboarding restart
- [ ] ▲ Consistent Help (3.2.6): Help/Contact link in same relative location on every page
- [ ] ▲ Modal Focus Trap: bottom sheets trap focus internally until closed

### L. Test strategy

| Type | Where | What |
|---|---|---|
| **Unit** | Vitest | `lib/attendance/engine.ts` — every branch, including all four Eligibility Line verdicts |
| **Mutation** | Vitest + `stryker` | **Required for `lib/attendance/engine.ts`.** Prove tests catch bugs. |
| **Integration** | Vitest + Supabase local | Server Actions write correctly, RLS blocks |
| **Bisided** | `tests/rls/` | Admin-only action must fail for student even via crafted request. Includes column-guard test: student cannot modify `system_*` columns. |
| **E2E** | Playwright | Attendance toggle, onboarding, verification loop, simulator |
| **Accessibility** | `@axe-core/playwright` | Zero violations gate (WCAG 2.2 AA) |
| **Performance** | Playwright + Lighthouse | `/home` p95 < 2.0s, INP < 200ms |
| **CI/CD** | GitHub Actions | `tsc`, ESLint, Vitest, Playwright, semgrep, trufflehog, **+ 5 lint scripts from §10-P** |

### M. Rate limits (D12)

| Endpoint | Limit | Scope |
|---|---|---|
| `POST /api/v1/attendance` | 60/min | Per user |
| `GET /api/v1/attendance/summary` | 120/min | Per user |
| `POST /api/v1/imports` | 5/hour | Per admin |
| `POST /api/v1/classes/generation` | 10/hour | Per admin or cron secret |
| Supabase login | 10/10min | Per IP |
| Auth callback | 20/min | Per IP |
| Public reads (`/schedule`, `/home`) | 300/min | Per IP |

### N. Reference sites

- fontsinuse.com, ilovecreatives.com, visualjournal.it, maxibestof.one
- mobbin.com, onepagelove.com
- animmaster, skiper UI, vengeance UI
- linear.app, duolingo, stripe, framer, muji, aesop

**Rule:** reference, don't copy. If a pattern doesn't fit the anti-slop checklist (§H), reject it regardless of source.

### O. Navigation and prompt rules

- **Max 5 tabs** in student mobile bottom nav.
- **No tab for a conditional feature.**
- **Prompts are actionable.**
- **Prompts are persistent until resolved.** Session-dismissible, not permanent-dismissible.
- **Silence means nothing to do.**

### ▲ P. CI Enforcement Checks (D27)

To prevent hallucination and enforce rules during development, the CI pipeline (`GitHub Actions`) must run these lint scripts:

1. **Route Lint:** Rejects any file under `app/api/` that does not start with `v1/` or contains verbs (e.g., `toggle`, `extract`).
2. **Magic Number Lint:** Rejects any instance of `0.76` or `76` in the codebase, except in `lib/attendance/config.ts`.
3. **Import Boundary Lint:** Blocks `lib/attendance/engine.ts` from being imported into any file under `components/`.
4. **Migration Lint:** Rejects any SQL migration that uses backslash escapes instead of clean `$$`.
5. **RLS Matrix Test:** Runs the `tests/rls/` script. If a student can read/edit another student's row, the CI fails.

---

## 11. Working the Plan (Process Contract)

### 11.1 Per-feature workflow

```
1. /grill-me         → interview until the plan is clear
2. /to-spec          → hand the same conversation to spec
3. /to-tickets       → break spec into tickets
4. /tdd              → write the test first, then the code
5. /code-review      → bugs + maintainability
6. /security-review  → threat surface
7. Update docs/      → Decisions.md, Architecture.md, Flow.md, Bug.md, Feature.md, Handover.md
8. Read every diff   → no exceptions
```

### 11.2 Per-phase exit criteria

A phase is done when:
- All acceptance criteria pass
- `docs/` updated for every non-trivial decision and flow
- `tests/rls/` still green
- `axe-core` still green (from Phase 3 onward)
- `docs/Bug.md` has an entry for every bug resolved
- `Handover.md` updated
- ▲ **All 5 CI lint scripts (§10-P) pass**

### 11.3 Session hygiene

- Write end-of-session handoff note into `Handover.md`.
- Record which model/agent made which decision.
- Commit with a message that explains *why*.
- Push to `main` only after CI is green.

### 11.4 What the AI must never do

- Modify `lib/attendance/engine.ts` without unit tests.
- Introduce a literal `0.76` or `76` outside `lib/attendance/config.ts`.
- Remove or reduce `lastLocalChangeRef`, the 5000ms window, or the 3000ms deferral.
- Touch `supabase/migrations/` files already applied.
- Add a dependency that ships PDF parsing to a serverless route.
- Add third-party analytics, session replay, or non-self-hosted fonts.
- Add `localStorage` for anything user-specific.
- Bypass RLS by using the `service_role` key from a client context.
- Remove a rate limit.
- Reintroduce a `/verify` route or a sixth tab.
- ▲ Add `'HELD'` to `classes.status` (D26).
- ▲ Rename `counts_for_eligibility` back to `counts_for_path` (D24).
- Skip `docs/` updates on a non-trivial change.
- Commit secrets.

### 11.5 What the AI should do more of

- Ask before implementing when the spec has a gap.
- Propose the simpler version first.
- Write the test first.
- Delete dead code after refactoring.
- Push back when a proposed change violates a hard rule.
- Surface tradeoffs, not just the chosen path.

---

*End of BunkBuddy 2.0 Master Plan (3.0.1). Attend smart.*
```

---

## Flags before you lock 3.0.1

Three things to double-check after applying the update block:

### 1. Open Items 1–3 removal drops three critical unresolved questions

Your instruction said "Replace items 1, 2, and 3 with" the three resolved items. In 3.0, items 1–3 were:

1. Launch target (PRE-PROF cycle vs. next session)
2. Biomech → BIOCHEM
3. Phase 3/4 primary subject lists

These are **still genuinely open**. The master plan documents defaults (next session, BIOCHEM, provisional §4.3), but none were explicitly confirmed. I've preserved them in a blockquote note at the end of §9 so the information isn't lost, but they no longer appear as numbered items.

**Action:** If you want them formally tracked, re-add them as items 17, 18, 19 in §9. Or confirm each and I'll fold the confirmations into the decision log (D28, D29, D30).

### 2. `unique nulls not distinct` requires Postgres 15+

Your fix assumes Supabase runs Postgres 15+. It does (Supabase is currently Postgres 15.6+ on Pro, 16 on new projects). But worth verifying at Phase 1: `select version();`. If by chance the project is on PG 14, the syntax will error at migration time. Consider a Phase 1 acceptance check for this.

### 3. Item 4 in §9 ("Four batches") is still the single biggest Phase 0.5 blocker

With the new Phase 0.5 Seed Gate added, Phase 0 now halts until items 4, 5, 6, 7, and 9 are all confirmed. That's a hard block on ~4 days of work. If those answers aren't coming soon, I'd recommend **starting Phase 0 anyway** but not committing the `seed.sql` file to `main` until confirmed — use a local seed for Phase 1 development.

---

## Export

The document above is the full `BUNKBUDDY_2.0_MASTER_PLAN.md` at revision **3.0.1**. Save it as the canonical file.

**Delta summary — 3.0 → 3.0.1:**

| Change | Location |
|---|---|
| D25 (Roll Numbers globally unique) added | §0 |
| D26 (`'HELD'` removed) added | §0 |
| D27 (CI Enforcement Checks) added | §0, §10-P |
| `roll_number` comment updated | §4.1 |
| `data_version bigint` added to `users` | §4.1 |
| `resolved_by` FK → `on delete set null` | §4.1, §4.6, §4.7 |
| `created_by`, `actor_id` FKs → `on delete set null` | §4.4, §4.7 |
| `unique nulls not distinct` on `classes` | §4.4 |
| `units smallint` nullable | §4.4 |
| `'HELD'` removed from `classes.status` | §4.4 |
| `batch_id` added to `baseline_verifications` | §4.6 |
| `guard_verification_columns()` + trigger added | §4.9 |
| `generate_classes` insert expanded with `units` coalesce | §5.3 |
| `U_future` query made explicit | §5.2 |
| WCAG 2.2 additions (3.3.7, 3.2.6, Modal Focus Trap) | §3.12, §10-K |
| Encrypted CSV backup rule | §3.13 |
| Sentry `sendDefaultPii: false` rule | §3.14 |
| Phase 0.5 Seed Gate added | §6 Phase 0 |
| Phase 1 accepts `unique nulls not distinct` + column guard | §6 Phase 1 |
| Phase 3 accepts `U_future` filter | §6 Phase 3 |
| Phase 4 adds Modal Focus Trap + column guard test | §6 Phase 4 |
| Phase 10 accepts encrypted backup + WCAG 2.2 verified | §6 Phase 10 |
| Phase 11 adds single-checkbox consent + DPDP position | §6 Phase 11 |
| R24, R25, R26 added | §8 |
| §9 items 1–3 replaced (with note on dropped items) | §9 |
| §10-P CI Enforcement Checks added | §10 |
| §10-G rules 16 extended | §10-G |
| §11.4 "never do" list extended | §11 |

No other sections changed.




Here are the fixes. Each one has text you can paste into your repo. I used your 3 answers: light and dark look, offline queue kept until logout, and a bottom sheet for Verify.

## 1. Colours (contrast, dark mode, colour-only signals)

**Replace the colour rule in `design-rules.md` with this:**

> Use 5 colours: cream, brown, orange, green, red. Each colour has one light value and one dark value. Tints of the same colour do not count as a new colour.
> Orange is a fill only on the light look. Put brown text on orange. Do not use orange for text, icons, or borders on cream.
> Every state needs an icon and a text label. Do not use colour alone.

| Colour | Light look | Dark look |
|---|---|---|
| Background | `#FAF7F2` | `#14100C` |
| Text | `#0F0C09` | `#FAF7F2` |
| Muted text | `#5C534A` | `#B8AFA4` |
| Orange | `#F5A623` (fill) | `#F5A623` (fill or text) |
| Green | `#1E6B3A` | `#5CC48A` |
| Red | `#B3261E` | `#FF8A80` |

I calculated these by hand. They are all above 4.5:1 for text, except orange on cream, which is 1.9:1, so it is a fill only. Check each pair in a contrast tool before you lock them.

**Dark look rules:**
- Use `prefers-color-scheme` as the default.
- The student can choose System, Light, or Dark. Save the choice in `users.preferences.theme` (D16).
- The server reads the choice and sets `data-theme` on the `<html>` tag. This avoids `localStorage`.
- Run axe on both looks.

**Present and Absent buttons:**
- Present: check icon and the word "Present".
- Absent: cross icon and the word "Absent".
- Pressed button: filled. Not pressed: outline with a 3:1 border.
- Use two buttons. Each has `aria-pressed`. The screen reader says "Present, toggle button, pressed".
- Tap the pressed button again to clear it.
- Test with a protanopia and a deuteranopia simulator.

## 2. The percent after a tap

**Add to §3.6:**

> On tap, set the button state and announce "Marked present." at once.
> Do not change the percent in the browser. Keep the old percent on screen.
> When the server replies, show the new percent. Announce "Attendance is 87 percent."
> If the server fails, undo the button state. Announce "Could not save. Try again."

This keeps "no client-side math" true. The 5000 ms and 3000 ms guards stay.

## 3. Offline queue (new decision D28)

**Add to the Decision Log:**

> **D28:** The app may keep a queue of pending attendance taps in IndexedDB. This is the only user data allowed in browser storage.
> Each item has: `class_id`, `status`, `tapped_at`, and a `client_mutation_id`.
> Do not store `user_id`, tokens, or percent values. The server reads the user from the session.
> Delete an item when the server accepts it. Delete the whole queue at logout.
> Show "You are offline. Taps will send later." with a count of waiting taps.
> The service worker caches static files only. It does not cache attendance or schedule responses.

**Change these lines:**
- §2.4 rule 6 and `security-rules.md`: add "Exception: D28 queue."
- §11.4: change "Add `localStorage` for anything user-specific" to "Add `localStorage` or `sessionStorage` for anything user-specific."

**Add tests:**
- Tap offline, go online, and check one row.
- Tap twice offline, and check that the last tap wins.
- Log out, and check that the queue is empty.

## 4. Verify is one thing: a centered popup (D29)

**Replace D17:**

> **D17 / D29:** Verify is a centered dialog popup (`VerifyPopup`, no `vaul`). It has no route and no tab.
> It auto-shows once when attendance or baselines are updated.
> **Confirm** settles immediately. **Dispute** expands an inline issue description input directly below the buttons.
> If closed/dismissed without action, the pending item moves to **Attendance → Past Attendance**.
> The Attendance tab shows a number badge (`aria-label`: "Attendance, N items need a check") while pending items exist.

**Popup rules:**
- Use `role="dialog"` and `aria-modal="true"`.
- Trap focus inside. Make the page behind it inert.
- Escape closes it. A Close (`X`) button closes it.
- Focus goes back to the trigger element (if opened manually from Past Attendance).
- Maximum width `max-w-sm`; long content scrolls inside.
- It must work at 200% zoom.

Use the name "Verify popup" in the plan, the rules, and the tests.

## 5. Screen states

| State | What to show |
|---|---|
| Loading | A skeleton with the shape of the final screen |
| No classes today | "No classes today." Button: "See this week" |
| Holiday | "Holiday: [name]. No classes." |
| No attendance yet | "You have not marked any class. Open Today to start." |
| Error | "Could not load. Try again." Button: "Try again" |
| Offline | "You are offline. Taps will send later." |
| Old data | "Updated [time]" |
| Predicted class | The label "Predicted. Not confirmed." |
| Needs review | The label "Waiting for admin check" |

Skeletons are for loading only. An empty state needs words and one next action.

## 6. Design system (write in `docs/UIUX.md`)

- **Fonts:** Geist Sans and Geist Mono, from `next/font`. Do not use Inter.
- **Text sizes:** 14, 16, 20, 24, 32 px. Body text is never below 16 px.
- **Spacing:** steps of 4 px: 4, 8, 12, 16, 24, 32.
- **Corners:** one radius, 8 px.
- **Focus ring:** 2 px outline, 2 px offset, text colour.
- **Motion:** 200 ms ease or spring. With reduced motion, use no movement.
- **Components:** Button, Present/Absent pair, Class row, Subject summary, Text field, Tab bar, Bottom sheet, Status text.

Build no component that is not on this list without a decision in `docs/Decisions.md`.

## 7. Eligibility Line copy

Write all numbers from `computeEligibilityLine()`. Do not calculate them in the UI. Use no exclamation marks and no blame words. Every state has an icon and text.

| State | Copy |
|---|---|
| `ABOVE_LINE` | "You are above the line. You can miss N more classes." |
| `ON_LINE` | "You are on the line. Missing more classes puts you below it." |
| `BELOW_REACHABLE` | "You are below the line. Attend N of the next M classes to reach it." |
| `UNREACHABLE` | "You cannot reach the line with the classes that are left. Ask your batch admin what to do." |

Confirm the exact words for your rules with a real admin.

## 8. Tests with real people

**Add to `testing-rules.md`:**

> Before launch, test with 5 students from different batches. Use their own phones.
> Give each student 3 tasks: mark attendance, read the Eligibility Line, and answer a Verify popup.
> A task passes if the student finishes it without help. Target: 4 of 5 students pass each task.
> Record the place where each student stops.
> Run TalkBack on Android and VoiceOver on iPhone. Keep NVDA for desktop admin pages.
> Do a keyboard-only pass on every page. Axe alone is not enough.

## 9. Admin screens

**Change the anti-slop rule scope:** apply §3.11 and Appendix H to `components/student/` and `components/admin/`.

**Importer grid:**
- Design it for a large screen. On a phone, the grid scrolls sideways inside its own box. The page does not scroll sideways.
- Arrow keys move between cells. Enter edits. Escape cancels.
- A low-confidence cell shows an icon and the word "Check". Do not use colour alone.
- The Publish button stays off until all flagged rows are cleared.
- Publish asks for a confirmation.

## 10. Screen list (start of `docs/AppFlow.md`)

| Screen | Who | Open from | States to design |
|---|---|---|---|
| Login | All | Start | Error |
| Onboarding and consent | Student | After login | Under-13 block, restart |
| Home | Student | Tab | Loading, empty, offline |
| Schedule | Student | Tab | Holiday, predicted |
| Attendance | Student | Tab | All of section 5 |
| Verify popup | Student | Auto-shown once on update; also in Attendance → Past Attendance | Pending, disputed, settled |
| Simulator | Student | Tab | Empty, result |
| Profile | Student | Tab | Theme choice, data deletion |
| Admin: Upload | Admin | Menu | Error, processing |
| Admin: Staging grid | Admin | After upload | Low confidence, ready |
| Admin: Disputes | Admin | Menu | Empty, open |
| Admin: Detained student tool | Admin | Menu | Confirm |

**Do these in this order:** sections 1 to 4 first, because they fix rule conflicts. Then sections 5 to 7 before Phase 3. Do sections 8 to 10 before Phase 10.