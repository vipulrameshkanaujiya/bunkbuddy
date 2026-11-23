# BunkBuddy 2.0 - Documentation & Agent Habits

**Status:** Binding. These are hard constraints.
**Source of Truth:** `MASTER_PLAN.md` (Section 3.10, 11)

## 1. Hard Rules
- **Read Every Diff:** No exceptions. You must review the exact lines you changed before committing.
- **One Change Per Request:** Keep modifications small, traceable, and easy to review. Never bundle unrelated fixes.
- **The Paper Trail:** Update `Handover.md` at the end of every session. Log non-obvious technical choices in `docs/Decisions.md`.
- **Handoff Format:** Include session date, model/version, what was done, what is next, and a rollback plan.
- **Karpathy Mode:** Think before coding. Keep it simple. Only touch what you were asked to touch. Prove it works.

## 2. Banned Patterns
- Making architectural changes blindly without checking `docs/Architecture.md`.
- Changing files outside the scope of the current task.
- "Cleaning up" orthogonal code that wasn't part of the ticket.
- Leaving debugging context in your head (write it in `docs/Bug.md`).

## 3. Verification
- Check `Handover.md` exists and has an entry for the current session.
- Verify the commit message explains *why* the change was made, not just *what* changed.
- Confirm no secrets or `.env` files are staged for commit.