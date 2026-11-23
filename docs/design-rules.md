# BunkBuddy 2.0 - Design, UI & UX Rules

**Status:** Binding. These are hard constraints.
**Source of Truth:** `MASTER_PLAN.md` (Section 3.11, 3.12)

## 1. Hard Rules
- **Colours:** 3–5 total. Warm cream (`#FAF7F2`), Brown (`#0F0C09`), Orange (`#F5A623`), Green (Success), Red (Error). 
- **Fonts:** Maximum 2 (Inter/Geist). Self-hosted via `next/font`. No Google Fonts CDN.
- **Navigation:** Maximum 5 bottom tabs (Home, Schedule, Attendance, Simulator, Profile). No `/verify` tab. Verify is a centered dialog popup (no `vaul`).
- **Home Page (D30, D31):** No batch photos (removed for speed). Interactive Companion reacts to Present/Absent taps; Auto-present uses the rounded `SwitchMode` spring toggle; Next Class shows a single active/upcoming class card; Primary Subjects accordion (open by default) shows 3 subjects with clean headers (no status tags) and Theory & Practical rings with fractional class counts (`25/30`, `16/20`); Footer rotates donor names only.
- **Class Card & Schedule (D32, D33, D34, D36):** Class cards show `Lecture` / `SDL` / `Integration` / `Tutorial` / `Practical` type badge + **Topic** on a new line + Faculty (no lecture hall/venue), clean text-only `Present` / `Absent` buttons (no `✓` / `✕` marks), and **12-hour clock format** (`8:00 AM – 9:00 AM`, `2:00 PM – 3:00 PM`). Schedule puts Topic/Faculty Search on top, followed by `Week` / `Month` calendar (month header `<` `>` navigates full months/years; week sideways `<` `>` arrows step by single days `d ± 1`; no `Day` tab), and Class Cards.
- **Attendance Page (D35, D36, D37, D41, D45, D49):** Sits in the 3rd tab (`/attendance`). (1) Pending Verify card at top if update popup was dismissed with orange **`ATTENTION`** status badge (never "NEEDS CHECK"); (2) **Eligibility Line card** with clean title, clickable SVG info icon (`#btnEligiInfo`) opening Help & FAQ dialog, clean legend without `▲ Line: 76%` text, and **subject-wise predictive breakdown** (`Projected Skips & Required Attendance (76% Target)`, no "NMC" prefix); (3) Circular rings for all active subjects (Theory+Practical for lab preclinical, Theory+Posting for clinical); (4) **Past Attendance** organized in reverse chronological monthly order, collapsible by default without `• Sealed` labels; (5) **Double-Count Prevention Provision (D45):** Settled monthly baselines establish a strict temporal cutoff date (`cutoff_date`); canonical calculations only sum daily marked classes strictly after that date (`classes.date > cutoff_date`), eliminating denominator inflation while preserving student calendar logs.
- **Simulator Page (D38, D40):** Sits in the 4th tab (`/simulator`). Features dual simulation modes: (1) **Vacation Planner** (multi-day date picker with saved Plan 1, Plan 2, and Combined toggle, plus quick preset chips) and (2) **Quick Bunk** (instant +/- stepper counters per track + `[Skip Next 2 Days]` quick preset explaining 6-class impact). Text on buttons must be clean typography without emojis (e.g. `Simulate Leave Impact` without `⚡`). Features dynamic Verdict card with strict NMC 76% safety (`SAFE`, `TIGHT`, `UNSAFE` naming blocker subject), per-subject projected rings in pie chart form, smart auto-suggested leave windows, and official timetable disclaimer.
- **Profile Page (D39, D40, D41, D42, D43, D44, D46):** Sits in the 5th tab (`/profile`). Features: (1) Student identity with custom photo upload + "From Google" sync, streamlined to `Roll No. 24082` (batch redundant with roll number prefix) and single `1st Professional Year` badge (DOB/birthyear kept strictly in secure database for birthday announcements, not rendered on profile UI); (2) 3-state Theme switcher (`System`, `Light`, `Dark`) and **user-modifiable 12h/24h Time Format** (strictly event-isolated so time format toggling preserves active theme); (3) Attendance preferences including **Batch Birthday Broadcast toggle**; (4) Verification audit history (clean typography without raw `Settled` or `• Sealed` tags); (5) DPDP Act 2023 compliance (consent records, 30-day data deletion modal, plus **dedicated Privacy Policy and Terms of Service modal dialogs** `#privacyModal` and `#termsModal`); (6) **Supported by Community** formatted with small batch names (`Ananya 23' batch`, `Rohan 22' batch`, `Meera 23'`, `Someone (Anonymous)`, `Association of MBBS Students`) linking directly to the Help Center modal with scannable UPI QR (`bunkbuddy@aiims`), Copy UPI action, FAQ, Features, and GitHub link (no build number string in footer).
- **Theme Transitions (D46):** Employs the **View Transitions API (`document.startViewTransition`)** with an expanding circular `clip-path` ripple originating from the tapped toggle button over 500ms `ease-in-out` on `::view-transition-new(root)`. Includes header quick-toggle buttons with rotating Sun/Moon SVG icons, plus segmented control support in Profile. Respects `prefers-reduced-motion`.
- **Onboarding & Authentication (D47, D48):** Passwordless Google OAuth single sign-on (`#loginScreen`) with zero passwords or CAPTCHAs (WCAG 2.2 AA 3.3.8) and an instant evaluation bypass ("Explore as Demo Student"). 3-step progressive onboarding (`#onboardingScreen`): Step 1 dynamically resolves AIIMS roll numbers (`24` → MBBS Batch 2024 (1st Prof); `≤ 24062` Group A, `> 24062` Group B); Step 2 verifies statutory COPPA age (≥ 13) with batch birthday broadcast toggle (D42/D43); Step 3 gathers DPDP Act 2023 consent (referring to "attendance records" rather than simulations), initial 12h/24h time format, and auto-present toggle, terminating on a clean `[Complete]` action. State switcher `#simFlowSelect` enables evaluator previews with automatic tab-bar hiding.
- **Batch Birthday Broadcasts (D42, D48, D49):** Implemented as a **centered popup modal dialog (`#bdayModal`)** (just like `VerifyPopup`, never taking static space on the Home screen) titled simply `"Today is someone's Birthday"` (no emojis), equipped with a `Wish` button, `✕` close button, `Dismiss` button, and touch swipe-to-left dismissal gesture. Once dismissed, it stays hidden. Managed via a dedicated opt-in toggle in Profile under Attendance Preferences. Zero third-party branding (no "Telegram" mentions).
- **Production Animation Contract (D40):** During production implementation in Next.js, all animation-centric buttons, spring toggles, dialog modals, and collapsible accordion heights must use real spring/ease physics (e.g., Framer Motion / Motion One) with reduced-motion fallbacks.
- **Touch Targets:** Minimum 44×44px. Buttons must shrink slightly on press.
- **Animations:** Linear animations are banned. Use spring/ease (0.2s). Respect `prefers-reduced-motion`.
- **Empty States:** Never show a blank screen. Use skeleton loaders or blurred placeholders.
- **Optimistic UI:** Likes/saves/attendance must update instantly, syncing in the background.

## 2. Banned Patterns (Anti-Slop)
- No purple anywhere. No purple-to-blue gradients.
- No cursor-following glows. No "Introducing" pill badges. No glowing halo behind hero.
- No frosted glass cards. No cards-inside-cards-inside-cards. No colored stripe down card sides.
- No tiny labels above headers. No "01, 02, 03" section markers. No "10M+" with tiny labels.
- No "supercharge your workflow" marketing copy. Plain, functional language only.
- **No Phase Terminology (D48):** Strictly banned: "Phase 1", "Phase 2", "Phase 3", "Phase 4" anywhere in student-facing UI, cards, badges, or copy. Use official professional year terminology strictly (`1st Professional Year` / `1st Prof`, `2nd Professional Year` / `2nd Prof`, etc.).
- **No External Third-Party App Comparisons (D48):** Banned mentioning "Telegram" or other external brand names in UI copy (e.g. use "batch birthday broadcasts" rather than "Telegram-style wishes").
- **Clean Button Copy (D48):** Banned bloated CTA labels like "Complete & Enter BunkBuddy 🎉". Keep buttons concise and clean: `Complete`.
- **Grounded Terminology (D48):** In onboarding and consent text, avoid calling calculations "simulations" where legal accuracy matters; use "attendance records".
- **Clean Auth Surface (D48):** Login screen must omit "2.0", batch year tags on demo buttons, and redundant SSO marketing paragraphs, keeping strictly essential auth actions and privacy links.

## 3. Verification
- Run Lighthouse. INP must be < 200ms.
- Run `unslop` or `impeccable` audit on the student components.
- Check the Attendance toggle with a screen reader (NVDA). It must announce "Present, toggle button, pressed".- **Bottom 5-Tab Navigation (D50):** The bottom mobile navigation bar (.tab-bar) is strictly locked to display: grid !important; grid-template-columns: repeat(5, 1fr) !important; with each tab button allocated equal 76px width across the 390px frame. Each tab button contains an outline SVG icon positioned directly above its text label (Home, Schedule, Attendance, Simulator, Profile), maintaining active state color elevation (stroke: var(--orange-text)) and a minimum 48px touch target. Never override .tab-bar display to lex.
- **Navbar Active Contrast (D51):** The active tab icon, label, and indicator pill must use --tab-active-color (#B45309 in light mode; glowing warm amber #F5A623 in dark mode). Never use --orange-text for icons or tab strokes as it resolves to black (#0F0C09).

### Schedule Week Strip Standard (Decision D52)
- The 5-day week calendar strip must **never** include sideways < or > arrow buttons.
- The 5 day pills (cal-day-pill) must span **edge-to-edge** across the container in a 5-column grid (grid-template-columns: repeat(5, 1fr) with 6px gap).
- Day switching must be accomplished via direct tap on any day pill or horizontal swipe gesture on mobile touch screens.
- Calendar month navigation is reserved exclusively for the top Month header (cal-nav).

### Admin Dashboard Standards (Decision D53)
- **Cohort Designations:** Strictly use `1st Proff (MBBS 2026)`, `2nd Proff (MBBS 2025)`, `3rd Proff (MBBS 2024)`, and `Final Proff (MBBS 2023)`. Never use "Phase 1/2/3/4".
- **Transparent Record Adjustments:** Every manual attendance edit executed by an admin must record an audit reason and surface an official notification popup (`#attAdjustmentModal`) on the student's next app opening.
- **Group Divider Hierarchy:** Practical cohorts (1st & 2nd Proff) configure Lab Batches A, B, C; Senior cohorts (3rd & Final Proff) configure Clinical Postings Units 1, 2, 3, 4. Always maintain a `FALLBACK` tier for irregular rolls and old students.
- **Safety Publish Lock:** OCR staging grids must keep the Publish button disabled until all flagged low-confidence rows (`⚠ Check`) are reviewed or approved.

### RLS & Admin Whitelist Rules (Decision D54)
- **Batch Admin Isolation:** A Batch Admin must never see the names, tabs, or data of any other batch. The cohort switcher `#adminCohortNav` must be strictly hidden (`display: none !important`), showing only the `#batchLockedBanner` for their assigned cohort.
- **Profile Whitelist Gating:** The Administration portal card (`#profileAdminCard`) in Profile must be hidden (`display: none !important`) for regular students. It must only render if the authenticated email is approved on the Super Admin's whitelist.
- **2nd Proff Dual Curriculum:** 2nd Proff must always provide toggles for BOTH `Practicals & Labs` and `Clinical Hospital Postings`.
- **Dynamic Postings:** 2nd, 3rd, and Final Proff must include an `+ Add Subject Posting / Group` control to dynamically configure departmental hospital rotations.

### Minimalist Surface Rules & Clutter Elimination (Decision D55)
- **Zero Redundant Subtitles:** Strip explanatory boilerplate paragraphs from headers (e.g. Group Divider, Profile settings). Action labels must be self-explanatory.
- **High-Density Student Cards:** Student list cards must avoid duplicate sub-badges (`.student-att-badges` Overall/Practical/Total) and verbose prefixes (`Roll No.`). Display only the clean roll number, email, single attendance percentage badge, and direct action buttons.
- **Focused Simulation Verdicts:** The simulation verdict card must display only actionable metrics (`Missed`, `Projected Average`, `Buffer Margin`). Do not render non-actionable estimates like elapsed hours ("Time").
- **No Unused Presets/Plan Pills:** Remove unused plan comparison pills and quick vacation chips from the simulator interface unless backed by live user calendar data.
- **Luminescent Dark Mode Navigation:** In `[data-theme="dark"]`, `--tab-active-color` must be set to luminous warm amber/gold (`#FBBF24`), guaranteeing a contrast ratio >11:1 against dark backgrounds so the active tab icon and text remain vividly visible.

### Event-Driven Surface Visibility Rules (Decision D56)
- **Zero-Modification Auto-Hide:** Modification sections (e.g. `Daily Lecture Swaps & Cancellations`) must remain **completely hidden** (`display: none`) when there are zero active swaps or cancellations. Never show empty cards or static lists of unswapped classes.
- **Dynamic Change Surfacing:** When an admin modifies or cancels a lecture, the section surfaces reactively with an `ACTIVE CHANGES` indicator and a `Restore` action. Once all modifications are restored, the section must automatically re-hide.
- **Zero-Stat Simulator Verdict Card:** The simulator verdict card must present only the status badge (`SAFE` / `TIGHT` / `UNSAFE`), headline verdict, and contextual explanation. Do not render statistical number grids beneath the verdict.
- **Exam Dates Minimalism:** The upcoming exams surface must show only official exam date ranges and direct scheduling actions. Do not display speculative class suspension warnings or study leave toggles.
- **Pure Student Identity Cards:** Student management cards in the admin portal must not display attendance percentage badges; cards must focus purely on student name, roll number, email address, and direct administrative controls.
