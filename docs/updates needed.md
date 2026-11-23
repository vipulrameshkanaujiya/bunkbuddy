Here are the fixes. Each one has text you can paste into your repo. I used your 3 answers: light and dark look, offline queue kept until logout, and a bottom sheet for Verify.

## 1. Colours (contrast, dark mode, colour-only signals)

**Replace the colour rule in `design-rules.md` with this:**

> Use 5 colours: cream, brown, orange, green, red. Each colour has one light value and one dark value. Tints of the same colour do not count as a new colour.  
> Orange is a fill only on the light look. Put brown text on orange. Do not use orange for text, icons, or borders on cream.  
> Every state needs an icon and a text label. Do not use colour alone.

|Colour|Light look|Dark look|
|---|---|---|
|Background|`#FAF7F2`|`#14100C`|
|Text|`#0F0C09`|`#FAF7F2`|
|Muted text|`#5C534A`|`#B8AFA4`|
|Orange|`#F5A623` (fill)|`#F5A623` (fill or text)|
|Green|`#1E6B3A`|`#5CC48A`|
|Red|`#B3261E`|`#FF8A80`|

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

> **D17 / D29 / D35 / D36:** Verify is a centered dialog popup (`VerifyPopup`, no `vaul`). It has no route and no tab.  
> It auto-shows once when attendance or baselines are updated.  
> **Confirm** settles immediately. **Dispute** expands an inline issue description input directly below the buttons.  
> If closed/dismissed without action, the pending item surfaces as an alert card at the top of **Attendance** (`/attendance`), and historical baselines are stored under **Past Attendance** (organized in reverse chronological order of months with latest on top, each month breaking down Theory and Practical counts and %).  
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

|State|What to show|
|---|---|
|Loading|A skeleton with the shape of the final screen|
|No classes today|"No classes today." Button: "See this week"|
|Holiday|"Holiday: [name]. No classes."|
|No attendance yet|"You have not marked any class. Open Today to start."|
|Error|"Could not load. Try again." Button: "Try again"|
|Offline|"You are offline. Taps will send later."|
|Old data|"Updated [time]"|
|Predicted class|The label "Predicted. Not confirmed."|
|Needs review|The label "Waiting for admin check"|

Skeletons are for loading only. An empty state needs words and one next action.

## 6. Design system (write in `docs/UIUX.md`)

- **Fonts:** Geist Sans and Geist Mono, from `next/font`. Do not use Inter.
- **Text sizes:** 14, 16, 20, 24, 32 px. Body text is never below 16 px.
- **Spacing:** steps of 4 px: 4, 8, 12, 16, 24, 32.
- **Corners:** one radius, 8 px.
- **Focus ring:** 2 px outline, 2 px offset, text colour.
- **Motion:** 200 ms ease or spring. With reduced motion, use no movement.
- **Components:** Button, Present/Absent pair, Class row, Subject summary, Text field, Tab bar, Centered dialog popup, Status text, Animated donor name slot.

Build no component that is not on this list without a decision in `docs/Decisions.md`.

## 7. Eligibility Line copy

Write all numbers from `computeEligibilityLine()`. Do not calculate them in the UI. Use no exclamation marks and no blame words. Every state has an icon and text.

|State|Copy|
|---|---|
|`ABOVE_LINE`|"You are above the line. You can miss N more classes."|
|`ON_LINE`|"You are on the line. Missing more classes puts you below it."|
|`BELOW_REACHABLE`|"You are below the line. Attend N of the next M classes to reach it."|
|`UNREACHABLE`|"You cannot reach the line with the classes that are left. Ask your batch admin what to do."|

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

|Screen|Who|Open from|States to design|
|---|---|---|---|
|Login|All|Start|Error|
|Onboarding and consent|Student|After login|Under-13 block, restart|
|Home|Student|Tab|Loading, empty, offline|
|Schedule|Student|Tab|Holiday, predicted|
|Attendance|Student|Tab|All of section 5|
|Verify popup|Student|Auto-shown once on update; also in Attendance → Past Attendance|Pending, disputed, settled|
|Simulator|Student|Tab|Empty, result|
|Profile|Student|Tab|Theme choice, data deletion|
|Admin: Upload|Admin|Menu|Error, processing|
|Admin: Staging grid|Admin|After upload|Low confidence, ready|
|Admin: Disputes|Admin|Menu|Empty, open|
|Admin: Detained student tool|Admin|Menu|Confirm|

**Do these in this order:** sections 1 to 4 first, because they fix rule conflicts. Then sections 5 to 7 before Phase 3. Do sections 8 to 10 before Phase 10.