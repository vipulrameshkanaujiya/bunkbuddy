# BunkBuddy 2.0 - Testing, Verification & Agent Workflow

**Status:** Binding. These are hard constraints.
**Source of Truth:** `MASTER_PLAN.md` (Section 3.4, 10-L)

## 1. Hard Rules
- **No Assumptions:** If the spec is vague, STOP and ask the user.
- **No Bloat:** Write the simplest, most naive working solution first. 100 lines is better than 1000.
- **TDD is Mandatory:** Write the failing test first (`/tdd`), then write the code to pass it. 
- **Mutation Testing:** Required for `lib/attendance/engine.ts`. Use Stryker to prove tests catch bugs.
- **Bisided Testing (RBAC):** Test that a student cannot hit admin endpoints or read other students' data by crafting requests.
- **A11y Gate:** Run `@axe-core/playwright` on every page. Zero violations allowed (WCAG 2.2 AA).
- **Self-Verification Loop:** Run the tests, read the output, and fix your own bugs before handing off.

## 2. Banned Patterns
- "Happy path" only testing. Test empty fields, weird input, script tags, and long strings.
- Mocking the database for integration tests. Use a local Supabase instance.
- Testing admin features by just hiding the button. Test the route directly as a non-admin.

## 3. Verification
- Unit tests for `computeEligibilityLine` covering all four verdict states (`ABOVE_LINE`, `BELOW_REACHABLE`, `ON_LINE`, `UNREACHABLE`).
- Playwright E2E test for the 1-tap attendance optimistic UI.
- Playwright test verifying the Verification Modal state machine (PENDING -> DISPUTED -> AWAITING_ACK -> SETTLED).