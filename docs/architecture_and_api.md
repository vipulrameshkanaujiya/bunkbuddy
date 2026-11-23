# BunkBuddy 2.0 — System Architecture, Backend API & Security Governance

> **Document Type:** Master System Architecture & Security Manual
> **Compliance Baseline:** NMC Guidelines, DPDP Act 2023, Zero-Trust Architecture

---

## API Guidelines & Endpoints

# API Design & Integration Rules (SD143)

**Audience:** Coding agents (Cursor, Claude Code, Roo Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md`, `legal-security-rules.md`, `security.md`, `testing.md`, `backup.md`, `habit.md`, `user-data.md`, `database.md`, `tooling.md`, `document.md`. All eleven apply.

---

## 0. How to use this file

1. Read this file **before** designing a new API, writing a route handler, or integrating a third-party API.
2. Use the **SD143 Checklist** in §3 to guide your implementation.
3. Before you hand off work, run the **Pre-Ship Audit** in §6.
4. If an API request cannot be designed cleanly according to these rules, **stop and ask** the user. Do not build a messy, undocumented endpoint.

---

## 1. Hard rules (non-negotiable)

| # | Rule |
|---|------|
| 1 | **Nouns, not verbs.** URLs must represent resources (`/users`, not `/getUsers`). The HTTP method defines the action. |
| 2 | **Correct HTTP status codes.** `200` OK, `201` Created, `400` Bad Request, `401` Unauthorized, `403` Forbidden, `404` Not Found, `429` Too Many Requests, `500` Internal Server Error. Never return `200 OK` with an error payload. |
| 3 | **No stack traces.** Error responses must be structured, consistent, and never leak internal database details or server paths. |
| 4 | **Paginate all lists.** Every `GET` endpoint returning an array must have enforced pagination (cursor-based preferred). |
| 5 | **Version your API.** Public/external APIs must have a version prefix (e.g., `/api/v1/...`). Breaking changes require a new version. |
| 6 | **HTTPS only.** Every endpoint must be served over TLS. No exceptions. |

---

## 2. Banned patterns and what to do instead

| # | Banned | Do this instead |
|---|--------|-----------------|
| 7 | Verbs in the URL (`/createUser`, `/getOrders`) | Plural nouns (`/users`, `/orders`) + HTTP Methods (`POST`, `GET`) |
| 8 | Returning `200 OK` with `{"error": "Not found"}` in the body | Use the correct `404` or `400` status code |
| 9 | Exposing raw error objects (`{ error: err.stack }`) | Use a standard error format: `{ "error": { "code": "...", "message": "..." } }` |
| 10 | Returning an unbounded list of records (e.g., `SELECT * FROM users`) | Implement pagination (`?limit=20&cursor=abc`) and enforce a maximum limit |
| 11 | Modifying data via `GET` requests | Use `POST`, `PUT`, `PATCH`, or `DELETE` for mutations |
| 12 | Assuming POST requests are idempotent | Use an `Idempotency-Key` header for critical endpoints (e.g., payments, order creation) |
| 13 | Passing sensitive data in the URL (e.g., `?password=123`) | Pass sensitive data in the request body or headers over HTTPS |
| 14 | Making breaking changes to an existing API version | Introduce `/v2` and deprecate `/v1` gracefully (keep it working for a set period) |

---

## 3. The SD143 API Design Checklist

Every API you build must satisfy the following requirements.

### 3.1 Resource Naming & Routing
- [ ] URLs use plural nouns (`/users`, `/products`).
- [ ] Nested resources are used for relationships (`/users/{id}/orders`), but not deeper than 2 levels.
- [ ] Filtering and sorting are implemented via query parameters (`?status=active&sort=-created_at`).

### 3.2 HTTP Methods & Semantics
- [ ] `GET`: Read data (Safe, Idempotent).
- [ ] `POST`: Create data (Not Idempotent, unless using an Idempotency-Key).
- [ ] `PUT`: Full update (Idempotent).
- [ ] `PATCH`: Partial update (Idempotent).
- [ ] `DELETE`: Remove data (Idempotent).

### 3.3 Versioning & Deprecation
- [ ] Version is in the URL (`/api/v1/`) or the `Accept` header.
- [ ] Breaking changes (removing fields, changing types) trigger a new version.
- [ ] Deprecation warnings are sent in headers (`Deprecation: true`).

### 3.4 Error Handling (RFC 7807)
- [ ] Errors return the correct 4xx or 5xx status code.
- [ ] The payload is structured:
  ```json
  {
    "error": {
      "code": "validation_failed",
      "message": "Email is invalid",
      "details": [...]
    }
  }
  ```
- [ ] No stack traces or database queries are included.

### 3.5 Pagination, Filtering, and Sorting
- [ ] All list endpoints implement cursor-based or offset pagination.
- [ ] Default limit is set (e.g., 20), maximum limit is enforced (e.g., 100).
- [ ] Pagination response includes metadata (`next_cursor`, `total_count`).

### 3.6 Performance & Caching
- [ ] Avoid N+1 queries (see `database.md` §4.4).
- [ ] Use HTTP caching headers (`Cache-Control`, `ETag`) where appropriate.
- [ ] Rate limiting is applied to expensive endpoints (see `security.md` §1).

### 3.7 Security & Auth
- [ ] Every protected endpoint validates authentication (e.g., Bearer token).
- [ ] Row Level Security (RLS) or server-side authorization checks are enforced (see `security.md` §3).
- [ ] CORS is configured strictly (no `Access-Control-Allow-Origin: *` for authenticated endpoints).

---

## 4. Verification Requirements

These are not "best practice" notes — each one is a test that must be run and recorded.

| # | Requirement | How it's verified |
|---|-------------|-------------------|
| 15 | Correct status codes | Test edge cases: request a missing ID (expect 404), send bad data (expect 400), hit a rate limit (expect 429) |
| 16 | Pagination works | Request a list with `?limit=2` and verify the response returns exactly 2 items and a valid `next_cursor` |
| 17 | Auth boundaries | Request a protected endpoint without a token (expect 401) and with a user token to access another user's data (expect 403) |
| 18 | Error format | Force a 500 error. Confirm the response is JSON and does not contain stack traces or SQL syntax |
| 19 | Idempotency | Send the same `POST` request twice with the same `Idempotency-Key`. Confirm the data is only created once |
| 20 | HTTPS & CORS | Confirm HTTP redirects to HTTPS. Confirm invalid origins are blocked by CORS |

---

## 5. Cross-references

- **Authentication and rate limiting** — `security.md` §3.
- **Database queries, caching, and N+1 prevention** — `database.md` §4.
- **Testing API endpoints (integration/E2E)** — `testing.md` §4.1.

---

## 6. Pre-Ship Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not ship with any FAIL.**

**Design & Routing**
- [ ] URLs use nouns, not verbs.
- [ ] Nested resources are not deeper than 2 levels.
- [ ] Query parameters are used for filtering and sorting.

**Semantics & Errors**
- [ ] HTTP methods are used correctly (GET for reads, POST for creates, etc.).
- [ ] Correct status codes are returned (no 200 OK with an error payload).
- [ ] Errors follow a standard JSON structure (no stack traces).
- [ ] API is versioned (e.g., `/api/v1/`).
- [ ] Breaking changes are isolated to new versions.

**Performance & Security**
- [ ] All list endpoints are paginated with a max limit enforced.
- [ ] Rate limiting is active on expensive endpoints.
- [ ] Auth is enforced on all protected routes.
- [ ] CORS is configured strictly.

**Verification**
- [ ] Tested 400, 401, 403, 404, and 429 responses.
- [ ] Tested pagination limits and cursor generation.
- [ ] Tested idempotency on critical POST endpoints (if applicable).

---

## 7. Handoff note template

Copy and paste this into `Handover.md` at the end of your session:

> **API Design:** SD143 Checklist followed. Nouns used for URLs, versioned at `/v1/`.
> **Pagination:** Cursor-based pagination implemented on all list endpoints.
> **Error Handling:** RFC 7807 standard implemented. No stack traces exposed.
> **Security:** Rate limits active. Auth enforced. CORS restricted.
> **Verified by:** Postman/ThunderClient tests for 400, 401, 404, 429, and pagination limits.
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Database Architecture & PostgreSQL Schema

# Database, Caching & Agent Tooling Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md`, `legal-security-rules.md`, `security.md`, `testing.md`, `backup.md`, `habit.md`, `user-data.md`. All eight apply.

---

## 0. How to use this file

1. Read this file before writing database queries, implementing RAG (Retrieval-Augmented Generation), setting up caching layers, or integrating external tools.
2. Before you ship, run the **Pre-Ship Audit** in §6 and report pass/fail per item.
3. If a database or external tool lacks an MCP (Model Context Protocol), do not build a custom fragile integration. Use the CLI wrapper trick defined in §4.
4. Performance and cost are measured in milliseconds and dollars. Do not build naive database loops or unbounded LLM calls.

---

## 1. Hard rules (non-negotiable)

| # | Rule |
|---|------|
| 1 | **Use Filterable HNSW for vector search.** When querying vector databases, do not use post-filtering. Apply metadata filters *during* the HNSW (Hierarchical Navigable Small World) graph traversal for efficient, accurate results. |
| 2 | **Implement Semantic Caching.** Do not send duplicate or semantically similar queries to expensive LLM providers. Cache the embeddings/responses. |
| 3 | **Prevent Cache Penetration.** Implement negative caching for queries that return no results to protect the database from repeated empty lookups. |
| 4 | **Use Bloom Filters.** For high-volume "does this exist?" checks, use a Bloom filter before hitting the database. |
| 5 | **Rate limit everything.** Database queries, AI endpoints, and tool executions must have strict rate limits (see `security.md` §1). |
| 6 | **MCP > CLI > Custom API.** Prefer MCP for standard tool access. If the MCP lacks specific controls, wrap the CLI. Never build a custom, undocumented integration if a standard protocol exists. |

---

## 2. Banned patterns and what to do instead

| # | Banned | Do this instead |
|---|--------|-----------------|
| 7 | Vector search that fetches all vectors, then filters by metadata in application code (post-filtering) | Use a vector DB that supports **Filterable HNSW** (metadata filtering built into the index traversal) |
| 8 | Letting every user query hit the LLM API | Use **Semantic Caching** to serve similar queries from a cache, drastically reducing cost and latency |
| 9 | Caching only positive results (data that exists) | Implement **Negative Caching**. Cache the "not found" result so repeated bad requests don't hammer the database |
| 10 | Querying the database directly for existence checks (e.g., `SELECT 1 FROM users WHERE email = ?`) at high volume | Use a **Bloom filter** in memory to check existence in O(1) time before hitting the DB |
| 11 | Building a bespoke HTTP wrapper for an external tool when an MCP or CLI exists | Use the **CLI wrapper trick** (§4). MCP is best for authentication and discovery; CLI is best for complex, custom workflows and uses fewer tokens |
| 12 | Using an agent to manually scrape data from a UI when a CLI command exists | Give the agent the CLI command. It is faster, more reliable, and uses fewer tokens |

---

## 3. Implementation Requirements

### 3.1 Vector Databases & RAG
- If the app uses embeddings (RAG), the vector database must support **Filterable HNSW**.
- Do not fetch 10,000 vectors and filter them in JavaScript/Python. Pass the metadata filters directly into the vector search query.

### 3.2 Caching Architecture
- **Semantic Cache:** Store query embeddings and their LLM responses. If a new query's embedding has a high cosine similarity (e.g., >0.95) to a cached query, return the cached response.
- **Negative Cache:** When a database or API returns empty/404, store a `null` or `not_found` marker in the cache with a short TTL (Time To Live) to absorb spam/brute-force.
- **Bloom Filter:** Load a Bloom filter of existing keys (e.g., all active usernames) into memory. Check the filter before querying the primary DB.

### 3.3 Agent Tooling (MCP vs CLI)
- **MCP (Model Context Protocol):** The most robust option. It solves authentication, discovery, and distribution. Use this if available.
- **CLI:** Great for specific, custom, complex workflows. Uses fewer tokens.
- **The Trick:** If the tool lacks an MCP or the MCP doesn't support the controls you need, instruct the agent to use the tool's CLI. Write a small script wrapper if necessary, but rely on standard CLI commands rather than building a new API.

---

## 4. Verification Requirements

These are not "best practice" notes — each one is a test that must be run and recorded.

| # | Requirement | How it's verified |
|---|-------------|-------------------|
| 13 | Filterable HNSW | Inspect the vector DB query. Confirm metadata filters are passed to the DB engine, not applied in post-processing |
| 14 | Semantic Caching | Send the exact same prompt twice. Verify the second response is served from cache (latency should drop significantly) |
| 15 | Negative Caching | Request a non-existent record repeatedly. Verify the database does not get hit after the first attempt (check DB logs) |
| 16 | Bloom Filter | Confirm the Bloom filter is loaded and checked before the DB query. Verify no DB hits for known false positives |
| 17 | MCP/CLI Integration | Confirm the agent is using the MCP or CLI wrapper, not a custom UI scraper. Check token usage and execution time |

---

## 5. Cross-references

- **Rate limiting and abuse prevention** — `security.md` §3.
- **Testing performance budgets and load times** — `testing.md` §4.4.
- **Secrets management for API keys** — `security.md` §2.

---

## 6. Pre-Ship Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not ship with any FAIL.**

**Database & Search**
- [ ] Vector search uses Filterable HNSW (no naive post-filtering).
- [ ] Bloom filter is used for high-volume existence checks.
- [ ] Negative caching is implemented to prevent cache penetration.

**Caching & Cost**
- [ ] Semantic caching is active for LLM/expensive queries.
- [ ] Cache hit rates are monitored.
- [ ] Rate limits are configured for database and AI endpoints.

**Agent Tooling**
- [ ] The agent uses MCP where available.
- [ ] If MCP is unavailable or insufficient, the agent uses the CLI wrapper (not a custom fragile API).
- [ ] Token usage and execution times are optimized via CLI usage.

---

## 7. Handoff note template

Copy and paste this into `Handover.md` at the end of your session:

> **Database Architecture:** Vector search uses Filterable HNSW.
> **Caching:** Semantic cache (threshold 0.95) + Negative cache (TTL 5 mins) active.
> **Protection:** Bloom filter loaded for user existence checks.
> **Agent Tooling:** Used [MCP / CLI wrapper] to execute external actions. Token usage optimized.
> **Verified by:** DB log inspection (no cache penetration), latency tests (cache hits), and query analysis (HNSW filters).
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Security & Zero-Trust Architecture

# Security, SEO & Compliance Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md` (design/build) and `legal-security-rules.md` (legal/launch). All three apply.

---

## 0. How to use this file

1. Read this file before writing any code that touches data, auth, payments, or third-party APIs.
2. Before you ship, run the **Pre-Ship Audit** in §8 and report pass/fail per item.
3. If a rule can't be satisfied without a decision the user hasn't made, **stop and ask**. Do not stub it, guess, or quietly skip it.
4. Never treat "the AI handled security" as verification. Every item below is checked explicitly and the result recorded.
5. Run the scanners in §7 and attach their output to the handoff.

---

## 1. Hard rules: Security & Infrastructure

These are non-negotiable. Each one is a test you must run, not just a checkbox.

| # | Rule |
|---|------|
| 1 | **Turn on RLS (Row Level Security).** "Users can only see their own data" is enforced by the database, not the UI. |
| 2 | **Keys server-side.** No secret key ever reaches the client. Keys live server-side only, in environment variables or a secrets manager. |
| 3 | **Lock admin routes.** Every admin route, endpoint, and data fetch has a server-side authorisation check — not just a hidden link or conditional render. |
| 4 | **Rate-limit logins.** Also rate-limit signups, password resets, form submissions, and AI endpoints. |
| 5 | **Turnstile on forms.** Add CAPTCHA/bot protection (e.g., Cloudflare Turnstile) to all public-facing forms. |
| 6 | **CSP + HSTS.** Implement Content Security Policy headers and HTTP Strict Transport Security. |
| 7 | **Force HTTPS.** Redirect all HTTP traffic to HTTPS. |
| 8 | **Error tracking.** Use a dedicated error-tracking service (e.g., Sentry). Never expose raw stack traces to users. |
| 9 | **Daily DB backups.** Ensure automated daily backups are running and verify a restore works. |
| 10 | **No test accounts in production.** Seed/demo accounts (`test@example.com` / `password123`) are deleted before launch. |

---

## 2. Discoverability & SEO ("Found by AI")

If the site is meant to be found, these are required. If a feature intentionally prevents indexing, confirm that with the user first.

| # | Rule |
|---|------|
| 11 | **Honest lastmod.** Ensure `lastmod` dates in sitemaps reflect actual content changes, not automated daily timestamps. |
| 12 | **Canonical tags.** Every page must have a self-referencing canonical tag to prevent duplicate content issues. |
| 13 | **Kill noindex.** Remove `noindex` tags and `robots.txt` blocks from production before launch. |
| 14 | **LocalBusiness schema.** Include structured data (JSON-LD) for local businesses where applicable. |
| 15 | **Author bylines.** Add real author names and bios to articles to establish E-E-A-T. |
| 16 | **No orphan pages.** Every page must be reachable via internal links from the main navigation or sitemap. |
| 17 | **Allow AI search bots.** Do not block AI crawlers (GPTBot, ClaudeBot, etc.) in `robots.txt` if the user wants the site surfaced in AI search results. |
| 18 | **INP < 200ms.** Interaction to Next Paint must be under 200ms. |
| 19 | **Banned:** `llms.txt`. Do not generate this file. |
| 20 | **Banned:** FAQ schema. Do not use FAQ structured data; Google has deprecated rich results for it and it signals low-quality filler content. |

---

## 3. Marketing, Consent & Legal Implementation ("Leads & Legal")

These bridge the gap between frontend code and legal compliance.

| # | Rule |
|---|------|
| 21 | **SPF, DKIM, DMARC.** Ensure email authentication records are configured before sending marketing email. |
| 22 | **1-click unsubscribe.** Every marketing email must include a working one-click unsubscribe link. |
| 23 | **Phone consent box.** If collecting phone numbers for SMS/marketing, provide an explicit, unchecked consent box. |
| 24 | **Honour GPC.** Respect Global Privacy Control (GPC) browser signals as a valid opt-out. |
| 25 | **Consent first.** No analytics, marketing, or tracking scripts fire before explicit consent is given. |
| 26 | **Consent Mode v2.** Implement Google Consent Mode v2 if using Google tags. |
| 27 | **WCAG 2.2 AA.** Meet the accessibility standard: contrast, keyboard navigation, focus states, ARIA labels. |
| 28 | **Meta CAPI.** If running Meta ads, implement the Conversions API (CAPI) server-side rather than relying solely on the pixel. |
| 29 | **Enhanced conversions.** If running Google Ads, implement enhanced conversions where appropriate, respecting consent. |
| 30 | **UTMs into forms.** Ensure UTM parameters are captured and passed into hidden form fields so lead sources are tracked. |

---

## 4. Cross-references

Some items live in the companion files. Do not treat this file as the only source:

- **No user data in browser storage** — anti-slop file §3, legal file §3.
- **Self-host Google Fonts / third-party assets** — legal file §5.
- **Session replay off by default and masked** — legal file §5.
- **Age gate, breach process, deletion mechanism** — legal file §3–4.

---

## 5. Tooling

Run both before handoff and attach the output:

| Tool | Link | Purpose |
|------|------|---------|
| `npm audit` | Built-in | Check for vulnerable dependencies. Fix critical/high issues before ship. |
| Security guidance plugin (official Claude plugins) | https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance | Security guidance during development |
| OSS scanner | https://github.com/anthropics/oss-scanner | Automated scanning of the codebase |

**Rule:** Scanner output is evidence, not a verdict. A clean scan does not replace the manual verification in §6 — and a scan finding is never dismissed without a written reason.

---

## 6. Verification requirements

These are not "best practice" notes — each one is a test that must be run and recorded.

| # | Requirement | How it's verified |
|---|-------------|-------------------|
| 31 | Row Level Security | Log in as user A, request user B's record by ID / URL / API call. Expect empty or 403 |
| 32 | RLS coverage | List every user-data table and confirm each has policies for all four operations |
| 33 | Secrets isolation | Search the built client bundle for key patterns. Nothing found |
| 34 | Secret hygiene | Repo history and `.env` files checked; no credentials committed |
| 35 | Admin protection | Hit every admin route logged-out and as a non-admin. Both blocked server-side |
| 36 | Rate limiting & Turnstile | Hammer each limited endpoint past the threshold; confirm rejection. Confirm Turnstile blocks automated form submits |
| 37 | Headers & HTTPS | Verify CSP and HSTS headers exist; verify HTTP redirects to HTTPS |
| 38 | Test account removal | Query the production database for known test addresses and passwords; zero results |
| 39 | Error handling | Force failures (bad input, missing record, expired token) and confirm responses leak nothing |
| 40 | Deletion | Delete an account and confirm data is genuinely gone, not soft-hidden |
| 41 | Backups | Confirm daily backups are scheduled and test a restore |
| 42 | SEO & Discoverability | Check canonical tags, confirm `noindex` is gone, test INP < 200ms in Lighthouse |
| 43 | Consent & Tracking | Verify no tracking scripts fire before consent, GPC is honoured, UTMs capture in forms |

---

## 7. Pre-Ship Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not ship with any FAIL.**

**Security & Infrastructure**
- [ ] RLS enabled on every user-data table, with explicit policies for all operations.
- [ ] Verified as user A that user B's data is unreachable by ID, URL, and direct API call.
- [ ] No secret in the client bundle — searched the built output.
- [ ] No key hardcoded in source or committed to the repo.
- [ ] Paid APIs called only from the server.
- [ ] Every admin route and endpoint checks role server-side (tested logged-out and non-admin).
- [ ] Rate limiting active on login, signup, reset, and AI endpoints — verified to block.
- [ ] Turnstile active on all forms — verified to block.
- [ ] CSP and HSTS headers present.
- [ ] HTTPS forced.
- [ ] Error tracking configured; no raw stack traces exposed.
- [ ] Daily DB backups verified with a test restore.
- [ ] All test/demo accounts removed — confirmed by query.
- [ ] `npm audit` run; critical/high vulnerabilities fixed.
- [ ] Security guidance plugin and OSS scanner run.

**Discoverability & SEO**
- [ ] `lastmod` dates are honest.
- [ ] Canonical tags present and self-referencing.
- [ ] `noindex` removed from production.
- [ ] LocalBusiness schema included (if applicable).
- [ ] Author bylines present on articles.
- [ ] No orphan pages (all linked from nav or sitemap).
- [ ] AI search bots allowed (unless explicitly blocked by user).
- [ ] INP < 200ms verified.
- [ ] No `llms.txt` generated.
- [ ] No FAQ schema used.

**Marketing, Consent & Legal**
- [ ] SPF, DKIM, DMARC configured.
- [ ] 1-click unsubscribe present in emails.
- [ ] Phone consent box present and unchecked by default.
- [ ] GPC signals honoured.
- [ ] No tracking scripts fire before consent.
- [ ] Consent Mode v2 implemented (if using Google tags).
- [ ] WCAG 2.2 AA basics met (contrast, keyboard nav, focus states).
- [ ] Meta CAPI implemented server-side (if running Meta ads).
- [ ] Enhanced conversions implemented (if running Google Ads).
- [ ] UTMs captured in form hidden fields.

---

## 8. Handoff note template

> **Security model:** RLS on all user tables; server-side role checks on admin routes; secrets server-side only.
> **Verified by:** (list the tests run in §6 and their results)
> **Rate limits applied to:** …
> **Test accounts removed:** yes / no
> **Scanner results:** npm audit: … / security-guidance: … / oss-scanner: …
> **SEO status:** Canonicals present, noindex removed, INP …ms
> **Consent status:** GPC honoured, CMP active, UTMs capturing
> **Known gaps:** … (anything not covered, for human review)
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Infrastructure, Backup & Offline Storage

# Infrastructure, Resilience & Deployment Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md` (design), `legal-security-rules.md` (compliance), `security.md` (infrastructure security), `testing.md` (verification). All five apply.

---

## 0. How to use this file

1. Read this file before touching infrastructure, deployment pipelines, database configurations, or production environments.
2. Before you deploy or hand off, run the **Pre-Deploy Audit** in §6 and report pass/fail per item.
3. If a required infrastructure tool (e.g., Terraform, Docker) is missing from the project, **stop and ask** the user before proceeding.
4. Assume any command you run in production is destructive until proven safe.

---

## 1. The 3 Layers of Protection (Non-negotiable)

Your agent must operate within these three guardrails. If any are missing, you must alert the user immediately.

| #   | Layer                   | Rule                                                                                                                                                                                               |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Command Guard (dcg)** | A guard must block dangerous commands before they run. Do not attempt to bypass or disable command guards (e.g., database protection).                                                             |
| 2   | **Limited Keys**        | Use the principle of least privilege. Nothing the agent can access (env vars, tokens, credentials) should have the power to delete the entire database, infrastructure, or production environment. |
| 3   | **Unreachable Backups** | Backups must exist in a location the agent has zero access to (e.g., a separate cloud account, air-gapped, or an immutable storage bucket). Never delete or modify backups.                        |

---

## 2. The 7 Pillars of Resilience

Every project must implement these 7 layers. Here is how the agent must interact with each:

| # | Pillar | What it is | Agent Requirement |
|---|--------|------------|-------------------|
| 4 | **Git** | Version control checkpoints | Commit early, commit often. Write clear commit messages. Do not commit secrets. |
| 5 | **CI/CD** | Automated testing and deployment | Never merge or deploy without a green pipeline. CI tests every push; CD ships what passes. |
| 6 | **Docker** | Environment parity | Pack the app and dependencies so it runs the same on a laptop and the server. No "works on my machine." |
| 7 | **Terraform** | Infrastructure as Code (IaC) | Never provision infrastructure by clicking in a cloud console. Write the setup in code, run it, and get everything back. |
| 8 | **Kubernetes** | Self-healing orchestration | Do not manage individual pods manually. Define the desired state (e.g., "keep 3 copies running") and let the orchestrator maintain it. |
| 9 | **Metrics** | Observability | Expose CPU, memory, request latency, and error rates. Numbers only mean something next to what "normal" looks like. |
| 10 | **Error Budgets** | Reliability targets | Nothing is 100%. A 99.9% target allows 43 minutes of downtime a month. If the budget is left, ship. If the budget is gone, fix the app first. |

---

## 3. Banned Patterns and What to Do Instead

| # | Banned | Do this instead |
|---|--------|-----------------|
| 11 | Running destructive shell commands (`rm -rf`, `DROP TABLE`, `TRUNCATE`) without explicit user confirmation | Use safe, reversible operations. Always confirm destructive actions first |
| 12 | Using root/admin credentials for application or CI/CD processes | Use limited, scoped service accounts with the exact permissions needed |
| 13 | Storing backups in the same location/account as the production database | Configure offsite or immutable backups that the agent cannot access |
| 14 | Manual deployment via FTP, SSH, or clicking in a dashboard | Push to Git and let the CI/CD pipeline deploy |
| 15 | "Works on my machine" setups | Containerize the app (Docker) and test the container build, not just the local run |
| 16 | Clicking in the AWS/GCP/Azure console to set up databases or servers | Write Terraform (or similar IaC) code. Review the plan before applying |
| 17 | Manually scaling servers or restarting crashed services | Define Kubernetes manifests (or equivalent) to self-heal and auto-scale |
| 18 | Adding observability dashboards but ignoring the metrics | Check the metrics during testing. If latency spikes or errors occur, fix them before shipping |
| 19 | Ignoring the error budget | If CI/CD failures are spiking and the error budget is exhausted, stop adding features and fix reliability |

---

## 4. Verification Requirements

These are not "best practice" notes — each one is a test that must be run and recorded.

| # | Requirement | How it's verified |
|---|-------------|-------------------|
| 20 | Command safety | Confirm the dcg (or equivalent) is active. Test that a destructive command is blocked |
| 21 | Credential scope | List the permissions of the deployment keys. Confirm the app key cannot drop tables or delete infrastructure |
| 22 | Backup isolation | Confirm backups exist and that the application/deployment credentials cannot access or delete the backup bucket |
| 23 | Git state | Check `git status` and `git log`. All work is committed with clear messages |
| 24 | CI/CD status | Check the pipeline. All tests and linters pass. Deployment is automated |
| 25 | Docker build | Run the container locally. Confirm the app starts and functions identically to the dev environment |
| 26 | Terraform plan | Run `terraform plan`. Review the output. No unintended destruction of resources |
| 27 | Kubernetes health | Check pod status. Confirm there are no crashing loops and the desired replica count is met |
| 28 | Metrics baseline | Verify the app exposes metrics. Trigger a 500 error and confirm the error rate metric updates |
| 29 | Error budget check | Calculate the current uptime/downtime. Confirm the 43 minutes/month (99.9%) threshold is understood and tracked |

---

## 5. Cross-references

- **CI/CD pipeline security and testing** — `testing.md` §5.
- **Secrets management** — `security.md` §3.
- **Daily DB backups verification** — `security.md` §1.

---

## 6. Pre-Deploy Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not deploy with any FAIL.**

**The 3 Layers**
- [ ] Command guard (dcg) is active and blocking destructive commands.
- [ ] App/agent credentials are limited and scoped (cannot delete everything).
- [ ] Backups exist in an unreachable location and are verified.

**The 7 Pillars**
- [ ] All work is committed to Git with clear messages.
- [ ] CI/CD pipeline is green (tests pass, build succeeds).
- [ ] App is containerized (Docker) and runs identically locally and in CI.
- [ ] Infrastructure is provisioned via Terraform (or IaC), not manually.
- [ ] Kubernetes (or orchestrator) is maintaining the desired replica count.
- [ ] Metrics are exposed and baseline "normal" is established.
- [ ] Error budget (e.g., 99.9% = 43 mins/month) is tracked.

**Safety & Verification**
- [ ] No destructive commands were run without user confirmation.
- [ ] `terraform plan` reviewed; no unintended resource destruction.
- [ ] Container builds and starts successfully.
- [ ] Pod health confirmed (no crash loops).
- [ ] CI pipeline verifies Docker build and Terraform plan before merge.

---

## 7. Handoff note template

> **Infrastructure state:** Provisioned via Terraform. No manual console changes.
> **Deployment method:** CI/CD pipeline (green). Containerized with Docker.
> **Orchestration:** Kubernetes maintaining desired replicas. No crash loops.
> **Safety layers:** dcg active. Scoped credentials. Unreachable backups verified.
> **Observability:** Metrics exposed; baseline established. Error budget tracked.
> **Known gaps:** … (anything not covered, for human review)
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Data Collection & Privacy Governance (DPDP Act)

# User Data Collection & Third-Party Tracking Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md`, `legal-security-rules.md`, `security.md`, `testing.md`, `backup.md`, `habit.md`. All seven apply.

---

## 0. How to use this file

1. Read this file before integrating **any** third-party script, analytics tool, or heatmap service (specifically including `hanglineapp.com`).
2. Before you ship, run the **Pre-Ship Audit** in §5 and report pass/fail per item.
3. If a tracking tool cannot be implemented without violating these rules, **stop and ask** the user. Do not silently compromise user privacy.
4. Assume all tracking tools (heatmaps, session replays, analytics) are a legal liability until proven otherwise.

---

## 1. Hard rules (non-negotiable)

| # | Rule |
|---|------|
| 1 | **Consent before collection.** No heatmap, session replay, or tracking script fires until the user explicitly consents via the cookie banner. |
| 2 | **Mask all sensitive data.** Passwords, credit card fields, email addresses, and personal identifying information (PII) must never be recorded or transmitted to `hanglineapp.com` (or any tracking tool). |
| 3 | **Disclose the tool.** The Privacy Policy and Cookie Policy must explicitly name `hanglineapp.com` as a third-party processor and state exactly what it collects (clicks, mouse movements, page scrolls). |
| 4 | **Honour Global Privacy Control (GPC).** If the user's browser sends a GPC signal, treat it as an automatic opt-out. Do not load Hangline. |
| 5 | **No keystroke recording.** Do not configure heatmaps to capture keystrokes on input fields. |

---

## 2. Banned patterns and what to do instead

| # | Banned | Do this instead |
|---|--------|-----------------|
| 6 | Adding the `hanglineapp.com` script tag directly to `<head>` or `<body>` so it loads on every page immediately | Load the script **only after** the user accepts analytics/heatmap cookies |
| 7 | Letting Hangline record password fields, checkout forms, or email inputs | Apply masking attributes (e.g., `data-hj-suppress` or standard CSS masking) to all sensitive DOM elements |
| 8 | Relying on the heatmap tool to "auto-detect" sensitive fields | Explicitly tag every sensitive field yourself. Do not trust auto-detection |
| 9 | Using heatmaps on admin pages or internal dashboards | Disable tracking on authenticated, internal, or admin-only routes |
| 10 | Installing a heatmap tool without updating the Privacy Policy and Cookie Policy | Update both legal documents *before* the script goes live, naming Hangline specifically |
| 11 | Ignoring GPC or Do Not Track (DNT) signals | Check for `navigator.globalPrivacyControl` or DNT headers; if present, block the script |

---

## 3. Implementation Requirements (Hangline / Heatmaps)

If the user has asked for heatmaps via `hanglineapp.com`, implement it strictly as follows:

### 3.1 Loading the Script
- Use a Consent Management Platform (CMP) or a custom consent-gate wrapper.
- The script must **never** load on page load. It only loads inside the `onAccept` callback of your cookie banner.

### 3.2 Masking Sensitive Elements
You must explicitly add masking attributes to any element containing PII. For Hangline (and similar tools), use the appropriate CSS classes or data attributes to suppress recording.
*(Example: Add `data-hj-suppress` to password fields, payment inputs, and personal message boxes.)*

### 3.3 Route Exclusion
- Do not run the heatmap script on `/admin/*`, `/login`, `/checkout`, or `/account/*`.
- Wrap the script injection in a route-check condition (e.g., `if (pathname === '/') { loadHeatmap(); }`).

### 3.4 Policy Updates
- Add a section to `Cookie Policy` detailing: "Heatmaps and session recordings (Hangline) – used to understand how users interact with the site. Data is anonymised and sensitive fields are masked."
- Add Hangline to the `Privacy Policy` under "Third-Party Data Processors."

---

## 4. Verification Requirements

These are not "best practice" notes — each one is a test that must be run and recorded.

| # | Requirement | How it's verified |
|---|-------------|-------------------|
| 12 | Consent gating | Open the site in an incognito window. Check the Network tab. The Hangline script must **not** appear until you click "Accept" |
| 13 | GPC compliance | Enable Global Privacy Control in your browser settings. Reload the site. The Hangline script must not load |
| 14 | Field masking | Inspect the DOM of a checkout or login page. Confirm sensitive fields have the masking attribute (e.g., `data-hj-suppress`). Trigger a recording and confirm the field is blank/asterisked |
| 15 | Route exclusion | Navigate to `/admin`. Check the Network tab. Hangline must not load or record |
| 16 | Legal docs updated | Check that `Privacy Policy` and `Cookie Policy` explicitly name `hanglineapp.com` |

---

## 5. Pre-Ship Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not ship with any FAIL.**

**Consent & Privacy**
- [ ] Hangline script is completely blocked until explicit user consent is given.
- [ ] GPC (Global Privacy Control) is honoured (script blocked automatically).
- [ ] No tracking scripts fire on `/admin`, `/login`, or `/checkout`.

**Data Masking**
- [ ] Passwords, payment info, and emails are explicitly masked in the DOM.
- [ ] I did not rely on auto-detection; I manually tagged sensitive elements.
- [ ] No keystroke recording is active on input fields.

**Legal**
- [ ] `Privacy Policy` updated to name `hanglineapp.com`.
- [ ] `Cookie Policy` updated to explain heatmaps/session recording.

---

## 6. Handoff note template

Copy and paste this into `Handover.md` at the end of your session:

> **Data Collection:** Hangline heatmaps implemented via `hanglineapp.com`.
> **Consent:** Script gated behind explicit cookie consent. GPC honoured.
> **Masking:** All sensitive fields (passwords, emails, checkout) masked using `data-hj-suppress`.
> **Route exclusion:** Admin, login, and checkout routes are excluded from tracking.
> **Legal:** Privacy Policy and Cookie Policy updated.
> **Verified by:** Network tab inspection (no load before consent) and DOM inspection (masking active).
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Legal, Medical Compliance & Regulatory Standards

# Legal, Security & Launch-Readiness Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion file:** `anti-slop-rules.md` (design/build). Both apply.

---

## 0. How to use this file

1. Read this file before starting any feature, and again before launch.
2. Before you ship, run the **Pre-Launch Audit** in §9 and report pass/fail per item.
3. If a requirement here cannot be met without a decision the user hasn't made, **stop and ask**. Do not guess, stub, or quietly skip it.
4. Never assume "the AI tool checked it." Security and legal compliance are verified explicitly, by hand, and recorded.
5. Penalty figures below come from the user's research notes. They are prioritisation signals, not legal advice. Flag anything ambiguous for a human/lawyer to review.

---

## 1. Hard rules (non-negotiable)

| # | Rule |
|---|------|
| 1 | **Security is verified, not assumed.** Do not rely on the AI tool to have "handled security." Check it explicitly. Skipping this can cost the entire company. |
| 2 | **Never launch without a real test pass** — not a click-through on one laptop. |
| 3 | **Never ship a feature that collects data without a lawful basis, a privacy policy, and a deletion path.** |
| 4 | **Plan before building.** Define what the app does before writing code. Never start from a vague instruction and fill gaps with guesses. |
| 5 | **One user must never be able to read another user's private data.** Enforced server-side, on every query. |

---

## 2. Planning & prompt discipline

| Banned | Do this instead |
|--------|-----------------|
| Starting from a vague brief ("build me a habit tracker") and filling gaps by guessing | Establish, before code: **who it's for, what it must do, how it should look.** Write it down |
| Vague change requests ("make it nicer") that you interpret silently | Ask for specifics, or state your interpretation and get confirmation |
| Building first and deciding scope later | A short written feature list before implementation. Anything not on it is out of scope |
| Silently inventing requirements | Anything you had to assume gets listed at handoff |

---

## 3. Security & data handling

| # | Requirement | Failure to do this |
|---|-------------|--------------------|
| 6 | **Server-side authorisation on every read/write.** Ownership checked at the query level, not in the UI | Cross-tenant data leaks, breach obligations |
| 7 | **Secrets never in the client bundle.** Keys, tokens, service credentials stay server-side | Instant compromise of paid services and user data |
| 8 | **No user data in browser storage.** Use the real database (see companion file) | Persistence of sensitive data on shared devices |
| 9 | **Rate limiting** on login, signup, password reset, and any AI/expensive endpoint | One bot can crash the app or run up an enormous bill |
| 10 | **Input validation and parameterised queries** everywhere | Injection, corrupted records |
| 11 | **Session replay never on by default.** If enabled, mask all inputs, passwords, and payment fields, and disclose it | Recording keystrokes can be treated as wiretapping in California (CIPA): ~$5K per session |
| 12 | **Self-host Google Fonts** (and any third-party asset) rather than loading from the vendor's servers | A Munich court made a site pay €100 to one visitor for leaking their IP (GDPR) |
| 13 | **Age gate on signup** where the product could be used by minors, with an under-13 block | COPPA: up to $53K per child under 13 |
| 14 | **Data deletion mechanism** that genuinely removes a user's personal data on request, including backups per policy | Non-compliance with erasure rights |
| 15 | **Documented breach process**: who is notified, how, and within what window, including the relevant Data Protection Board | Regulatory exposure on top of the breach itself |

---

## 4. Required legal pages & consent

Every public-facing site with data collection needs all of the following, reachable from the footer and linked at the point of collection:

| # | Item | Must contain |
|---|------|--------------|
| 16 | **Privacy policy** | What personal data is collected, why, legal basis, retention, third parties, contact |
| 17 | **Terms and conditions** | Acceptable use, liability, account termination, governing law |
| 18 | **Cookie policy** | Every cookie and category, purpose, duration, third parties |
| 19 | **Cookie consent** | Genuine opt-in for non-essential cookies. Nothing non-essential fires before consent. Rejecting must be as easy as accepting |

**Banned:** cookie banners that set analytics/marketing cookies before consent, pre-ticked boxes, or a reject option hidden behind extra clicks.

---

## 5. Jurisdiction-specific triggers

Check each one. If the feature exists, the matching obligation applies.

| # | Trigger | Obligation | Exposure if skipped |
|---|---------|-----------|---------------------|
| 20 | Signup / any service a minor could access | Age verification, under-13 block, parental consent path | COPPA: up to $53K per child under 13 |
| 21 | Any page serving EU/UK visitors, including fonts and embeds | Self-host third-party assets; minimise IP and personal data sent to third parties | GDPR: fines; a German court awarded €100 to a single visitor over Google Fonts |
| 22 | Session replay / analytics recording | Off by default, masked inputs, disclosed in the cookie policy, consent-gated | CIPA (California): ~$5K per recorded session |
| 23 | Any marketing email | Unsubscribe link **and** a physical postal address in every send | CAN-SPAM: up to $53K per email |
| 24 | Subscription / auto-renewing checkout | Renewal terms, price, and cancellation path stated **next to the button**, before payment | California auto-renewal law: renewals can be treated as a gift you must refund |
| 25 | User-uploaded content | Register a DMCA agent ($6) and publish a takedown process | Loss of safe harbour: up to $150K per stolen image |

---

## 6. Performance

| # | Requirement |
|---|-------------|
| 26 | Measure load time before launch; report the number. |
| 27 | Compress and correctly size all images; use modern formats. |
| 28 | No unrequested heavy libraries. Ship less. |
| 29 | If a page is slow, fix it before adding features — users leave. |

---

## 7. Testing protocol

Clicking through once on your laptop is not testing. A test pass means:

| # | Test |
|---|------|
| 30 | **Empty fields** — submit every form blank |
| 31 | **Weird input** — very long strings, emoji, `<script>` tags, SQL-looking text, unicode, negative numbers |
| 32 | **On a real phone**, not a resized browser window |
| 33 | **As a second user** — confirm account A cannot see account B's data by URL, API call, or ID guessing |
| 34 | **Auth boundaries** — logged-out access to every protected route and endpoint |
| 35 | **Limits** — hammer a rate-limited endpoint and confirm it actually blocks |
| 36 | **Deletion** — delete an account and confirm the data is genuinely gone |

Record the result of each. "It worked when I clicked it" is not a result.

---

## 8. Process rules

- **Scope:** implement exactly what was asked. Unrequested features still create legal obligations — don't add them.
- **Errors:** if the same error survives 3 fix attempts, stop, describe what you tried, and ask. Do not loop.
- **Unknowns:** if a compliance question depends on jurisdiction, user age, or data category, stop and ask. Never assume.
- **No silent compliance theatre:** do not add a privacy policy, cookie banner, or checkbox that isn't backed by real behaviour.

---

## 9. Pre-Launch Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not launch with any FAIL.**

**Planning & scope**
- [ ] Written feature list exists and matches what was built.
- [ ] Every assumption made during the build is listed.
- [ ] Nothing was built that the user didn't ask for.

**Security**
- [ ] Authorisation is enforced server-side on every read and write.
- [ ] Verified as a second user that private data is not reachable.
- [ ] No secrets in the client bundle.
- [ ] No user data written to browser storage.
- [ ] Input validation and parameterised queries in place.
- [ ] Rate limiting active on login, signup, reset, and AI/expensive endpoints — and tested.
- [ ] Session replay off by default, or fully masked, disclosed, and consent-gated.
- [ ] Google Fonts and other third-party assets self-hosted.

**Legal pages**
- [ ] Privacy policy live, accurate, footer-linked.
- [ ] Terms and conditions live.
- [ ] Cookie policy lists every cookie and third party.
- [ ] Cookie consent is real opt-in; reject is as easy as accept; nothing non-essential fires early.
- [ ] Age gate on signup; under-13 blocked.
- [ ] Deletion mechanism implemented and tested.
- [ ] Breach notification process documented, including the Data Protection Board.

**Jurisdiction triggers**
- [ ] Marketing email includes unsubscribe link and postal address.
- [ ] Auto-renew checkout shows renewal terms and cancellation next to the button.
- [ ] DMCA agent registered and takedown process published (if user uploads exist).

**Performance & testing**
- [ ] Load time measured and reported.
- [ ] Images compressed and correctly sized.
- [ ] Empty-field submits tested on every form.
- [ ] Malicious/weird input tested on every input.
- [ ] Tested on a real phone.
- [ ] Auth boundaries tested logged-out and cross-account.
- [ ] Rate limits verified to actually block.
- [ ] Account deletion verified to actually delete.

---

## 10. Handoff note template

> **Built:** …
> **Not built (out of scope):** …
> **Assumptions made:** …
> **Compliance items requiring human/legal review:** …
> **Audit result:** X PASS / Y FAIL / Z N/A

---

## Automated Testing & Verification Suite

# Testing, Verification & Agent Workflow Rules

**Audience:** Coding agents (Cursor, Lovable, Claude Code, etc.) working on this website.
**Status:** Binding. These are hard constraints, not suggestions.
**Companion files:** `anti-slop-rules.md` (design), `legal-security-rules.md` (compliance), `security.md` (infrastructure). All four apply.

---

## 0. How to use this file

1. Read this file before writing any application logic or tests.
2. Before you ship, run the **Pre-Ship Audit** in §7 and report pass/fail per item.
3. If a rule can't be satisfied without a decision the user hasn't made, **stop and ask**. Do not stub it, guess, or quietly skip it.
4. You are an agent. Your job is to verify your own work, not just write code that "looks right." 

---

## 1. The "Real Bills" (Context for why these rules exist)

Do not treat these rules as arbitrary hoops. AI-built apps frequently ship the exact failures below. These are real cases with real financial and legal consequences:

1. **Hallucinated policies:** Air Canada's chatbot made up a refund rule. The airline was held legally liable and forced to pay.
2. **Inaccessible UI:** 5,000+ US businesses were sued in 2025 because people with screen readers couldn't use their sites.
3. **Leaked user data:** A German court made a website pay because its Google Font loaded from Google's servers, leaking the visitor's IP.
4. **Fake social proof:** Fake reviews from people who don't exist can result in fines up to $53,088 per violation in the US.

Your code must prevent these from happening by design.

---

## 2. Hard rules: Agent Workflow & Code Quality

Based on observed AI coding defaults, you must actively resist the following tendencies:

| # | Rule |
|---|------|
| 1 | **No wrong assumptions.** If the prompt is vague, **stop and ask**. Do not fill in the blanks with guesses. Surface inconsistencies and present tradeoffs. |
| 2 | **No sycophancy.** If a requested approach is flawed, insecure, or bloated, push back and explain why. Do not just agree and write bad code. |
| 3 | **No bloat.** Write the simplest, most naive working solution first. Do not bloat abstractions or overcomplicate APIs. If a 100-line solution exists, do not write 1,000 lines. |
| 4 | **Do not touch orthogonal code.** Never change, delete, or "clean up" comments, code, or formatting that is unrelated to the specific task at hand. |
| 5 | **Success criteria > Imperative instructions.** Do not just follow steps; ensure the final state passes the defined success criteria (tests, performance budgets, linters). |
| 6 | **Self-verification loop.** Write the test first (TDD). Run the test. Watch it fail. Write the code. Watch it pass. Do not hand off untested code. |

---

## 3. Banned patterns and what to do instead

| # | Banned | Do this instead |
|---|--------|-----------------|
| 7 | "Happy path" only testing | Test empty fields, weird input, script tags, long strings, and unauthorized access. |
| 8 | Mocking everything so tests always pass | Write integration and E2E tests that hit the real database and click real buttons. |
| 9 | Giving up after a test fails | You have tenacity. Loop until the test passes. If you fail 3 times, stop and ask the user. |
| 10 | Hardcoding fake reviews, testimonials, or user counts | Leave the UI empty, or use clearly marked placeholder data that cannot be mistaken for real social proof. |
| 11 | Writing a custom chatbot that answers policy questions from its own "knowledge" | Restrict the bot strictly to retrieved documents. If the answer isn't in the context, it must say "I don't know." |
| 12 | Testing admin features by just hiding the button | Test the admin route via direct URL and direct API call as a normal user. It must return 403. |
| 13 | Guessing at performance | Profile the request path. Identify the slowest calls. Check if they are inside a loop. |

---

## 4. Required Testing Protocols

You must implement and run the following. "I clicked it once and it worked" is not a test.

### 4.1 Unit & Integration
- **Unit tests:** Test individual functions, especially complex logic, edge cases, and data transformations.
- **Integration tests:** Test how components interact, especially database writes, API routes, and external service calls (mocked or sandboxed).

### 4.2 End-to-End (E2E) & Bisided Testing
- **E2E:** Use a browser automation tool (e.g., Playwright, Cypress) to click buttons, fill forms, and navigate the app as a user.
- **Bisided (RBAC) Testing:** 
  - Log in as User A. Try to access User B's data (via URL, API, or ID).
  - Log in as a normal User. Try to access Admin routes (via URL, API).
  - Log out. Try to access protected routes.
  - *Every attempt must be blocked server-side.*

### 4.3 Mutation Testing
- Do not just test that code runs; test that tests actually catch bugs. Use mutation testing tools (e.g., Stryker) to mutate your codebase and ensure your test suite fails when it should.

### 4.4 Performance & Aggressive Profiling
- **Performance budgets:** Measure load times and INP (Interaction to Next Paint).
- **Aggressive testing:** Ask "Which calls in my request path are the slowest, and are any of them inside a loop?" Fix N+1 queries and unbounded loops.
- **Stress test:** Hit endpoints with high concurrency to ensure rate limits work and the server doesn't crash.

### 4.5 Accessibility (WCAG 2.2 AA)
- Automated checks (axe-core) must pass.
- Test keyboard navigation (Tab, Enter, Esc) and screen reader compatibility. This prevents the 5,000+ ADA lawsuits mentioned in §1.

---

## 5. CI/CD & Tooling

| Tool/Process | Requirement |
|--------------|-------------|
| **CI/CD Pipelines** | Every push must run Linter, Unit Tests, Integration Tests, and Type Checking. Do not merge failing pipelines. |
| **Browser MCP** | Use a browser MCP (Model Context Protocol) or headless browser to test user flows and verify UI state during your run. |
| **PentAGI** | If available in the environment, use autonomous testing tools (like PentAGI) to probe for vulnerabilities and edge cases. |
| **Self-Verification** | You are expected to run the tests, read the output, and fix your own bugs before handing off to the human. |

---

## 6. Cross-references

Some testing and verification items live in the companion files:

- **RLS & Data isolation testing** — `security.md` §4.
- **Rate limit testing** — `security.md` §4.
- **Cookie consent & GPC verification** — `security.md` §3.
- **No user data in browser storage** — `anti-slop-rules.md` §3.

---

## 7. Pre-Ship Audit

Verify and report each line as PASS / FAIL / N/A with a one-line note. **Do not ship with any FAIL.**

**Agent Discipline**
- [ ] I did not make assumptions about vague requirements; I asked for clarification.
- [ ] I did not overcomplicate the solution; the code is the simplest working version.
- [ ] I did not alter or delete unrelated code or comments.
- [ ] I did not hallucinate features, policies, or business logic.

**Testing & Verification**
- [ ] Unit tests written and passing.
- [ ] Integration tests written and passing.
- [ ] E2E tests written and passing (browser-based).
- [ ] Mutation testing run (or equivalent logic verified).
- [ ] Bisided testing complete: User A cannot access User B's data.
- [ ] Bisided testing complete: Normal user cannot access admin routes/APIs.
- [ ] Tested empty fields, weird input, and unauthorized access.
- [ ] Chatbot/AI features strictly bound to retrieved context (no hallucinated policies).

**Performance & Accessibility**
- [ ] Profiled request path; slowest calls identified and optimized (no N+1 queries).
- [ ] Load times and INP measured and within budget.
- [ ] Accessibility checks (axe-core) pass.
- [ ] Keyboard navigation and screen reader flow verified.

**CI/CD**
- [ ] CI pipeline (Lint, Test, Build) is green.
- [ ] No fake reviews, placeholder testimonials, or fabricated user counts exist in the UI.

---

## 8. Handoff note template

> **Codebase state:** Simplest working solution; orthogonal code untouched.
> **Tests run:** Unit: X / Integration: Y / E2E: Z (all passing).
> **Bisided testing:** Verified user isolation and admin restrictions.
> **Performance:** Slowest calls fixed; INP is …ms.
> **Accessibility:** Automated and manual keyboard checks pass.
> **AI Policy constraints:** Chatbot is context-bound; no fake reviews.
> **Known gaps:** … (anything not covered, for human review)
> **Audit result:** X PASS / Y FAIL / Z N/A

---

