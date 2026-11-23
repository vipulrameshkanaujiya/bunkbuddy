# BunkBuddy 2.0 — System Constraints & Invariants

> **Status:** Binding. These are non-negotiable architectural, algorithmic, security, and UI invariants.  
> **Source of Truth:** `master plan 3.0.1.md` (§11.4), `phase_wise_app_build_and_security_plan.md`, `security-rules.md`, `design-rules.md`.

---

## 1. What the AI & Engineering Team Must NEVER Do

1. **Never compute attendance math on the client:** `lib/attendance/engine.ts` is server-only. The UI never calculates percentages, safe skips, or deficits.
2. **Never introduce literal `0.76` or `76` in application code:** All eligibility calculations reference `ATTENDANCE_TARGET` from `lib/attendance/config.ts`. The UI card title is strictly `"Eligibility Line"`.
3. **Never remove or diminish the optimistic toggle guards:**
   - `lastLocalChangeRef` timestamp tracking.
   - 5,000ms incoming prop-sync ignore window.
   - 3,000ms deferred background refresh.
4. **Never store user data in `localStorage` or `sessionStorage`:** All user preferences, auth states, and records reside in the database (`users.preferences`).
   - *Sole Exception (D28):* An offline retry queue of pending attendance taps (`class_id`, `status`, `tapped_at`, `client_mutation_id`) stored in IndexedDB until sync or logout.
5. **Never reintroduce a `/verify` route or 6th navigation tab:** Bottom navigation has exactly 5 tabs max (`Home`, `Schedule`, `Attendance`, `Simulator`, `Profile`). Verification is handled via a centered modal dialog (`VerifyPopup`).
6. **Never add `'HELD'` to `classes.status`:** Permitted statuses are strictly `'SCHEDULED'`, `'CANCELLED'`, and `'PREDICTED'` (Decision D26).
7. **Never use "Phase 1/2/3/4" in UI copy or student-facing screens:** Use official MBBS professional year terminology strictly: `1st Prof`, `2nd Prof`, `3rd Prof`, and `Final Prof` (Decision D48).
8. **Never introduce unapproved color accents:** Strictly enforce Apple Monochrome liquid glass palette: zero `#007AFF` blue, zero orange backgrounds on buttons/badges, and zero red notification badges (use theme-accordant pure black/white counters, Decision D105/D108).
9. **Never ship third-party tracking or non-self-hosted assets:** No Google Analytics, no PostHog session replays, no external Google Fonts CDN. Fonts must be self-hosted.
10. **Never bypass Row-Level Security (RLS):** Never use `service_role` from client contexts. All queries must enforce `auth.uid()` tenant isolation.
11. **Never allow unreviewed AI or cloned schedules to alter attendance metrics:** Cloned and OCR-extracted classes remain `PREDICTED` with `needs_review = true` and are excluded from `U_future` calculations until an authorized human approves them.
12. **Never run unbounded database queries:** Enforce cursor-based pagination (default 50, max 200).
13. **Never expose raw database errors or stack traces to clients:** Log structured error codes to Sentry with `sendDefaultPii: false`.
14. **Never alter applied database migrations:** Database changes must strictly be fresh, incrementally numbered migrations.
15. **Never modify `lib/attendance/engine.ts` without passing unit and mutation tests:** Stryker mutation score must remain >= 85%.

---

## 2. Hard Invariants & Physical Rules

| Invariant | Specification | Enforced By |
|---|---|---|
| **Attendance Target** | `ATTENDANCE_TARGET = 0.76` (75% statutory + 1% safety buffer) | `lib/attendance/config.ts` + CI Magic Number Lint |
| **Eligibility Line Horizon** | `classes.date <= batches.term_end_date` | SQL queries & server engine |
| **Temporal Cutoff Boundary** | Sum daily classes only where `classes.date > baseline.cutoff_date` | `computeAttendanceSummary()` (Decision D45) |
| **Touch Targets** | Minimum 44×44px bounding box for all interactive elements | CSS rules & axe-core CI (WCAG 2.5.8) |
| **Navigation Layout** | Bottom bar locked to 5-column CSS grid (`repeat(5, 1fr) !important`) | CSS `.tab-bar` (Decision D50) |
| **Theme Ripple Reveal** | View Transitions API circular clip-path expansion (500ms `ease-in-out`) | `document.startViewTransition` (Decision D46) |
| **Week Strip Auto-Centering** | Current date centered with 2 flanking days left and 2 days right | `centerCurrentDateInCalendar()` (Decision D104) |
| **Email Immutability** | Student institutional email is fixed/non-editable (`readonly tabindex="-1"`) | Profile UI & Admin modal (Decision D105) |
| **Dispute Loop Bound** | Maximum 3 dispute rounds before automated escalation to Super Admin | `dispute_count <= 3` trigger in PostgreSQL |
