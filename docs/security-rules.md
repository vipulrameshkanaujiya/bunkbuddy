# BunkBuddy 2.0 - Security, Privacy & Infrastructure Rules

**Status:** Binding. These are hard constraints.
**Source of Truth:** `MASTER_PLAN.md` (Section 3.7, 3.12, 3.13, 3.14, 4.8)

## 1. Hard Rules
- **RLS is the absolute boundary:** Every table with `batch_id` or `user_id` must have Row Level Security enabled. The UI never hides data that the API doesn't protect.
- **No User Data in Browser Storage:** Never use `localStorage` or `sessionStorage` for user data, tokens, or preferences. Use the database (`users.preferences`).
- **No Secrets in Client:** API keys (Supabase Service Role, Gemini, Sentry) live strictly in server-side environment variables (`.env.local`).
- **No CAPTCHAs:** Login is Google OAuth only. No cognitive tests (WCAG 2.2 AA 3.3.8 compliance).
- **No Third-Party Tracking:** No Google Analytics, no PostHog, no heatmaps. Only server-side `user_activity` logs.
- **Rate Limiting is Mandatory:** All public endpoints must be rate-limited via Upstash (`@upstash/ratelimit`).

## 3. Banned Patterns
- Do not bypass RLS using the `service_role` key on the client.
- Do not return raw database errors (e.g., `duplicate key value`) to the client. Use the standard error format and log to Sentry.
- Do not accept client-supplied `user_id` or `batch_id` in request bodies; always resolve them server-side from the session.

## 4. Verification
- Test RLS: Log in as Student A, attempt to fetch Student B's attendance by ID. Expect 403/Empty.
- Test Admin Silo: Log in as Batch 2024 Admin, attempt to edit a Batch 2023 class. Expect 403.
- Check Sentry: Force a 500 error. Ensure the user sees a generic message and the admin gets an alert.