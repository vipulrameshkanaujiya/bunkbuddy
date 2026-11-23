# BunkBuddy 2.0 - API Design & Integration Rules

**Status:** Binding. These are hard constraints.
**Source of Truth:** `MASTER_PLAN.md` (Section 3.9)

## 1. Hard Rules
- **Nouns, not verbs:** URLs represent resources (`/api/v1/attendance`, not `/api/v1/markAttendance`). The HTTP method defines the action.
- **Versioning:** All public routes must be prefixed with `/api/v1/`.
- **Idempotency:** All mutations must be idempotent (e.g., `(user_id, class_id)` unique constraint on attendance).
- **Rate Limits:** 429 response with `Retry-After` header on breach. (See Master Plan §10-M for specific limits).
- **Error Format:** `{ error: { code: string, message: string, details?: any } }`. Never expose stack traces.
- **Validation:** Zod schema on every request body. Reject 400 before hitting the database.

## 2. Banned Patterns
- Do not use verbs in URLs (`/getSummary`, `/toggle`).
- Do not return `200 OK` with an error payload in the body.
- Do not return unbounded lists. Use cursor-based pagination (default 50, max 200).
- Do not assume POST requests are idempotent without the database constraints to back it up.

## 3. Verification
- Verify POST `/api/v1/attendance` twice with the same payload. Ensure only one row is created.
- Hit the summary endpoint past the rate limit. Ensure a 429 is returned.
- Send invalid data (e.g., negative roll number). Ensure a 400 with a Zod error is returned, not a 500.