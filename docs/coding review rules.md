# Senior Developer Rules for Reviewing AI-Generated Code

> **Document Type:** Production Engineering Standard & AI Code Review Protocol  
> **Target Audience:** Senior Developers, Tech Leads, Code Reviewers, and Full-Stack Engineers  
> **Objective:** Systematically catch hallucinations, over-engineering, security vulnerabilities, silent regressions, and architectural rot introduced by LLM coding assistants.

---

## 1. The Senior Developer Mental Model: Why Reviewing AI Code is Different

When reviewing code written by humans, junior engineers make obvious mistakes (messy syntax, poor naming, unformatted files). In contrast, **AI models produce code that looks exceptionally polished, well-formatted, and confident—while harboring subtle, critical bugs**.

### The 4 Major Failure Modes of AI Coding Assistants
1. **The "Plausible Hallucination" Trap:** The AI invents non-existent method signatures, deprecated API flags, or fabricates libraries that sound completely real.
2. **Speculative Over-Engineering (AI Slop):** The AI introduces 4 unnecessary interfaces, factory classes, adapter layers, and generic types for a single-use function (violating YAGNI).
3. **Silent Scope Creep & Regressive Rewrites:** When asked to edit 5 lines, the AI silently refactors 50 adjacent lines, deleting subtle business logic or error handlers.
4. **Defensive Ghost Logic:** Writing 50 lines of defensive error handling for impossible edge cases while missing fundamental real-world failure modes (null responses, network timeouts, timezone offsets).

---

## 2. The 7 Golden Rules for Reviewing AI-Generated Code

### Rule 1: The "Zero Trust" Verification Mandate
*Never approve code because it looks clean. Proof is required.*
- **Action:** Execute the code. Inspect runtime behavior in a browser, CLI, or test runner.
- **Red Flag:** Code that includes comments like `// Assuming API returns array` without runtime schema validation (Zod, Valibot, or TypeScript type guards).
- **Mandate:** Any external payload or asynchronous call must be validated with a strict runtime parser.

### Rule 2: Karpathy Surgical Precision (Touch Only What Was Asked)
*Derived from Andrej Karpathy's guidelines for LLM coding pitfalls.*
- **Action:** Inspect the `git diff`. Every single modified line must trace directly to the prompt or issue requirements.
- **Red Flag:** AI "improving" comments, modifying formatting in untouched functions, or reorganizing imports across the entire file.
- **Mandate:** 
  - If the AI changed 150 lines for a 10-line bug fix, reject and request a surgical patch.
  - Remove all orphan imports, variables, and helper functions created during the prompt iterations.

### Rule 3: The Hallucination & Real API Reality Check
*Verify library capabilities against official upstream documentation.*
- **Action:** Search official documentation for every third-party SDK method, utility, or CSS property invoked by the AI.
- **Red Flag:** Method calls that look standard in JavaScript but do not exist (e.g. `array.groupBy()` in older Node versions, obsolete Google SDK calls, or invented Tailwind classes like `text-shadow-glow`).
- **Mandate:** Verify that package versions in `package.json` actually support the methods used.

### Rule 4: Edge-Case Stress Testing & Boundary Analysis
*AI models test happy paths. Senior developers test failure cascades.*
- **Action:** Test boundary inputs:
  - Empty values: `[]`, `""`, `null`, `undefined`, `NaN`, `0`, `-1`.
  - Massive inputs: 10,000 items in a loop, huge strings, rapid consecutive clicks.
  - Asynchronous timing: network drops, abort controllers, race conditions, out-of-order responses.
- **Red Flag:** Steppers or counters that allow negative values; calendar pickers that fail across month/year leap boundaries; searches without debouncing.

### Rule 5: Security & Data Leak Shield (OWASP / Zero-Trust)
*AI frequently forgets authorization, sanitization, and secret protection.*
- **Action:** Audit all user inputs and persistence layers:
  - **Injection:** Ensure SQL/NoSQL queries use parameterized statements, not template string concatenation (`${userInput}`).
  - **XSS:** Ensure user text rendered in HTML uses `textContent` or framework text nodes, never `innerHTML` without sanitization (e.g. DOMPurify).
  - **Secrets:** Ensure zero API keys, JWT secrets, or internal URLs are hardcoded in client-side code.
  - **Error Swallowing:** Flag any empty catch block: `try { ... } catch (e) {}`. All errors must be logged or surfaced to the user.

### Rule 6: Concurrency, Memory & Lifecycle Hygiene
*AI models struggle with state lifecycles and event listener teardown.*
- **Action:** Check for memory leaks and duplicate listeners:
  - In React/Vue: Are `useEffect` or `watch` cleanup functions removing event listeners, intervals, and observers?
  - In vanilla DOM: Are event listeners being attached repeatedly inside a render function or loop?
  - In Async flows: Are Promises properly `await`ed? Is there a race condition between rapid state updates?

### Rule 7: Test Validity & Anti-Mocking Rule
*AI writes tests that pass trivially without testing real behavior.*
- **Action:** Break the implementation deliberately (change `===` to `!==` or return `null`).
- **Red Flag:** If the test suite still passes after you break the code, the test is useless.
- **Mandate:** Require negative test cases (asserting throws, rejects, and invalid validation errors). Ban vanity assertions like `expect(true).toBe(true)`.

---

## 3. Senior Developer Review Checklist (Step-by-Step Triage)

```
[ ] Step 1: Diff Audit (git diff)
    - Are all changes strictly within task scope?
    - Are there any accidental file modifications or deleted business logic?
    - Are there orphan variables or commented-out dead code?

[ ] Step 2: Architecture & YAGNI Audit
    - Can this 100-line solution be written in 20 lines using native APIs?
    - Did the AI add unnecessary dependencies when standard library suffices?
    - Are helper abstractions used more than once? If only once, inline them.

[ ] Step 3: Type & Schema Verification
    - Does `npm run typecheck` or `tsc --noEmit` pass with zero `any` types?
    - Are external API responses and form inputs validated with Zod/Valibot?

[ ] Step 4: Security & Privacy Check
    - Are all inputs sanitized against XSS and injection?
    - Is authentication and role verification checked on the server, not just client?
    - Are sensitive data logs purged before production?

[ ] Step 5: Runtime & Load Verification
    - Does the code run without console errors or unhandled promise warnings?
    - What happens if the network is throttled or fails completely?
    - Is there a visible loading state and clear error boundary?
```

---

## 4. Required Tooling Suite & Installation Guide

To automate and enforce these rules, top engineering teams use the following modern tooling stack.

### 1. High-Speed Linter, Formatter & Dead-Code Detector: **Biome**
*Replaces ESLint and Prettier with 35x faster Rust-based linting and dead code detection.*
```bash
# Install via npm
npm install --save-dev --save-exact @biomejs/biome

# Initialize configuration
npx @biomejs/biome init

# Run linting and formatting check
npx @biomejs/biome check --write ./src
```

### 2. Orphan Export & Unused Dependency Detector: **Knip**
*Catches unused files, dead exports, orphan types, and unreferenced packages introduced by AI.*
```bash
# Install via npm
npm install --save-dev knip typescript

# Run dead code scan
npx knip
```

### 3. Static Security & Vulnerability Analysis: **Semgrep**
*Detects OWASP Top 10 vulnerabilities, hardcoded secrets, and unsafe DOM APIs.*
```bash
# Install on macOS (Homebrew)
brew install semgrep

# Install on Windows (PowerShell / Python)
pip install semgrep

# Or install on Linux
sudo apt-get install semgrep  # or snap install semgrep

# Run security scan against common rules
semgrep scan --config auto
```

### 4. Secret & Credential Leak Prevention: **Gitleaks**
*Pre-commit scanner that stops hardcoded API keys and tokens from entering Git history.*
```bash
# Install on macOS
brew install gitleaks

# Install on Windows (Scoop / Winget)
winget install Gitleaks.Gitleaks
# or
scoop install gitleaks

# Scan local repository git history
gitleaks detect --verbose
```

### 5. AST-Based Structural Code Linter: **ast-grep**
*Performs fast code structural pattern searches to find anti-patterns like innerHTML or swallowed errors.*
```bash
# Install globally
npm install -g @ast-grep/cli

# Find swallowed catch blocks in the repository
ast-grep --pattern 'try { $$$ } catch ($$$) { }'
```

### 6. Git Diff Syntax Highlighter: **Delta**
*Provides side-by-side, word-level syntax highlighted diffs for precise visual review.*
```bash
# Install on macOS
brew install git-delta

# Install on Windows
winget install dandavison.delta
# or
scoop install delta

# Configure Git to use Delta
git config --global core.pager "delta"
git config --global interactive.diffFilter "delta --color-only"
```

### 7. Mutation Testing: **Stryker Mutator**
*Proves your tests actually catch bugs by mutating your code and checking if tests fail.*
```bash
# Install for JavaScript/TypeScript projects
npm install --save-dev @stryker-mutator/core

# Initialize Stryker
npx stryker init

# Run mutation verification
npx stryker run
```

---

## 5. Automated "One-Shot" Review Command

Add this composite check script to your `package.json` to verify AI code before approving any PR:

```json
{
  "scripts": {
    "review": "tsc --noEmit && npx @biomejs/biome check ./src && npx knip && npm test"
  }
}
```

Or run via PowerShell on Windows:
```powershell
Write-Host "Running AI Code Review Suite..." -ForegroundColor Cyan
npm run typecheck
npx @biomejs/biome check ./src
npx knip
npm test
Write-Host "All automated checks passed!" -ForegroundColor Green
```

---

## 6. Summary Checklist Card for PR Approvals

| Pillar | Question to Ask | Standard |
|---|---|---|
| **Surgical** | Did the AI touch only what was requested? | 0 unrelated edits |
| **Simplicity** | Can 50 lines be 10 lines with standard APIs? | YAGNI strictly enforced |
| **Correctness** | Did I run the code with edge cases? | Tested with null/empty/async delays |
| **Security** | Are inputs sanitized and secrets hidden? | 0 `innerHTML`, 0 plaintext tokens |
| **Resilience** | Are errors surfaced or silently swallowed? | 0 empty `catch` blocks |
| **Tests** | Does the test fail if I break the feature? | Verified negative test cases |
