# BunkBuddy 2.0 — Comprehensive UI/UX Specification & Senior Component Architecture

> **Authoritative UI/UX Design System, Component Catalog & Fallback Prevention Guide**  
> Synthesized from `final inspiration/`, `senior dev recommendation/`, and `improvement.md`.  
> Target System: AIIMS Patna MBBS Mobile Webview (`390×844px` reference canvas, iOS & Android touch ergonomics).

---

## 1. Executive Summary & Design System Foundation

BunkBuddy 2.0 is an ultra-focused, non-blame mobile attendance, scheduling, and simulation companion engineered specifically for AIIMS Patna medical undergraduates. It replaces generic ed-tech administrative bloat with high-density, tactile, and medical-accurate interactions.

### 1.1 The "Anti-Airborne" Standard: Grounded Craft vs. Dribbble Slop
Too many modern AI-generated or template-driven applications suffer from **"airborne UI"**—gimmicky glowing gradient blobs, superficial 3D rotations, arbitrary purple cards, floating badges without semantic meaning, and layout thrashing that collapses under daily clinical usage.

Our users are **AIIMS Patna MBBS medical students and faculty administrators**:
- They open this app walking through hospital corridors between dissection halls, clinical ward postings, and lecture theaters.
- They have wet hands, gloved hands, or one thumb free while carrying an apron or stethoscope.
- They need **3-second glanceability**: *"Am I above the 76% NMC eligibility threshold?"*, *"Where is my 9:00 AM clinical posting?"*, *"Did the HoD swap the pathology lecture?"*.

A senior UI/UX engineer does not add animation for decoration; **animation exists to explain spatial relationships and provide physical confirmation of user intent**.

### 1.2 Apple Design System Architecture (WWDC Fluid Interfaces & Design Foundations - Decision D71)
In strict alignment with Apple's WWDC Design principles (*Designing Fluid Interfaces*, *Principles of Great Design*, *The Details of UI Typography*, *Designing Audio-Haptic Experiences*), BunkBuddy 2.0 incorporates the core fluid tenets translated for high-performance web:

1. **Response & Zero Input Latency (§1)**:
   - Tap delays eliminated globally via `touch-action: manipulation; -webkit-tap-highlight-color: transparent;`.
   - Continuous active touch feedback: Instant active press feedback (`transform: scale(0.96); transition: transform 100ms cubic-bezier(0.32, 0.72, 0, 1)`) across all interactive touch surfaces (buttons, pills, tabs, segmented controls, calendar dates).
2. **Behavior Over Animation — Fluid Springs (§4)**:
   - Movement governed by Apple's critically damped fluid spring curves: `--ease-spring: cubic-bezier(0.32, 0.72, 0, 1);` (`damping 1.0`, `response 0.35s`), eliminating pre-scripted static delays and ensuring smooth interruptibility (§3).
   - Momentum bounce (`--ease-spring-bounce: cubic-bezier(0.34, 1.25, 0.64, 1);`) reserved exclusively for physical flick releases and celebrations.
3. **Materials, Translucency & Specular Highlights (§12)**:
   - Translucent functional chrome: Bottom navigation bar (`.tab-bar`) and top header elevated with `backdrop-filter: blur(24px) saturate(190%)` and subtle specular top highlight (`box-shadow: 0 -1px 0 rgba(255, 255, 255, 0.45) inset;`).
   - Modals materialize as elevated frosted sheets (`backdrop-filter: blur(28px) saturate(190%)`, `border-radius: var(--radius-xl)`).
4. **Apple Inset Grouped Squircles (§16)**:
   - Concentric nested corner radius hierarchy: outer phone bezel `36px`, modal sheets `22px` (`--radius-xl`), cards `18px` (`--radius-lg`), controls `14px` (`--radius`), and inner pills `10px` (`--radius-sm`).
   - Cards elevated with authentic Inset Grouped surfaces (`--card: #FFFFFF;` in light, `#1C1814;` in dark) with subtle ambient drop shadows.
5. **Optical Typography (§15)**:
   - Primary font stack anchored to Apple System fonts (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif`).
   - Size-specific optical tracking: Display titles tightened (`letter-spacing: -0.025em; line-height: 1.15;`), section headings balanced (`-0.015em`), body neutral (`-0.005em`), and uppercase micro-labels spaced (`+0.04em`).
6. **Multimodal Tactile & Haptic Engine (§13)**:
   - Integrated zero-latency `AppleHaptics` trigger firing on pointer-down (`navigator.vibrate?.(8)` on taps/toggles, `[12, 35, 12]` on celebrations).
7. **Accessibility & Reduced Motion (§14)**:
   - Full support for `@media (prefers-reduced-motion: reduce)` (clean opacity cross-fades) and `@media (prefers-reduced-transparency: reduce)` (solid frost fallbacks).

### 1.3 Official Apple.com Measured Production Design Tokens (Decision D72)
Sampled directly from production renders on `https://www.apple.com/` (384 elements across desktop/mobile states):

1. **Measured Color Ramp**:
   - **Light Mode Surface & Text**: Base background `#F5F5F7` (`--sk-fill-tertiary`), secondary surface `#FAFAFC` (`--r-globalnav-background-opened`), cards `#FFFFFF` (`--sk-fill`), body text `#1D1D1F` (`--sk-body-text-color`), secondary text `rgba(0, 0, 0, 0.72)` (`--sk-glyph-gray-secondary-alt-alpha`), muted text `rgba(0, 0, 0, 0.56)` / `#86868B`, borders `rgba(0, 0, 0, 0.08)`.
   - **Apple Brand & Semantic Accents**: Focus/accent blue `#0071E3` (`--sk-focus-color`) and link blue `#0066CC` (`--sk-body-link-color`), Apple orange `#F56300` (`--sk-fill-orange`), Apple green `#008009` (`--sk-glyph-green`) / `#03A10E` (`--sk-fill-green`), Apple red `#E30000` (`--sk-fill-red`) / `#AF1E2D` (`--sk-productred`).
   - **Dark Mode**: OLED true black `#000000`, card `#1D1D1F`, text `#F5F5F7`, muted `#86868B`, blue `#2997FF`. Canvas background `#E8E8ED` (`--sk-enviro-neutral`).
2. **Measured SF Pro Optical Typography Scale**:
   - Display Titles: `font-size: 28px; font-weight: 600; line-height: 1.15; letter-spacing: -0.374px;`
   - Section Headings: `font-size: 19px; font-weight: 600; line-height: 1.25; letter-spacing: -0.28px;`
   - Body Text: `font-size: 15px; font-weight: 400; line-height: 22px; letter-spacing: -0.224px;`
   - Small Text / Badges: `font-size: 12px; font-weight: 400; line-height: 16px; letter-spacing: -0.12px;`
3. **Apple Production Component Recipes**:
   - **Primary Action Buttons (`.btn-confirm`, `#btnCelebrationDone`, `#btnNotifModalDone`)**: Adopted Apple's `#ac-ls-continue` recipe (`background: var(--text); color: var(--card); border-radius: 8px; font-size: 14px; letter-spacing: -0.224px; padding: 10px 18px;`).
   - **Secondary & Form Dropdown Selectors**: Adopted Apple's `#ac-ls-dropdown-select` recipe (`border-radius: 11px; background: var(--bg-secondary); border: 1px solid var(--border);`).
   - **Pill Badges & Streak Counters**: Styled with Apple's measured `980px` pill radius (`--radius-pill`).
4. **Measured Motion & Transition Mechanics**:
   - Duration: `0.32s` (Apple's dominant 15-occurrence duration), `0.24s`, `0.1s`.
   - Easing: `cubic-bezier(0.4, 0, 0.6, 1)` (17 occurrences) paired with Apple's `cubic-bezier(0.32, 0.72, 0, 1)`.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   SENIOR UI/UX CRAFT FOUNDATION                        │
├──────────────────────────┬─────────────────────────────────────────────┤
│ 1. Tactile Physicality   │ Buttons depress (push-down 3D depth),       │
│                          │ drawers follow fingers 1:1, switches spring │
├──────────────────────────┼─────────────────────────────────────────────┤
│ 2. Tabular Glanceability │ Tabular numbers (`font-variant-numeric`),   │
│                          │ edge-to-edge touch targets, zero clutter   │
├──────────────────────────┼─────────────────────────────────────────────┤
│ 3. Spatial Continuity    │ Shared layout morphs, sliding pill toggles, │
│                          │ card split accordions, no abrupt cuts       │
├──────────────────────────┼─────────────────────────────────────────────┤
│ 4. Accessible Feedback   │ Stackable Sonner toasts, non-blocking undo, │
│                          │ high-contrast dark mode (>7:1 WCAG AAA)     │
└──────────────────────────┴─────────────────────────────────────────────┘
```

### 1.2 Warm Institutional Color Palette
- `Light Background`: `#FAF7F2` (warm ivory paper)
- `Dark Background`: `#14100C` (deep obsidian amber)
- `Card Background`: `#FFFFFF` (Light) / `#1C1612` (Dark)
- `Borders`: `#E8E2D9` (Light) / `#2A221B` (Dark)
- `Primary Accent (Warm Amber)`: `#EA580C` (Light) / `#F5A623` (Dark)
- `Active Tab Luminescence`: `#FBBF24` (WCAG AAA > 11:1 contrast in dark mode)
- `Status Green (Safe)`: `#16A34A` (Light) / `#22C55E` (Dark)
- `Status Red (Debarment Risk)`: `#DC2626` (Light) / `#EF4444` (Dark)

---
 
## 2. Pitfall & Fallback Protection Guidelines (Senior Audit from `improvement.md`)

Before implementing any feature, engineers must enforce these 10 anti-pitfall rules:

| #       | Feature / Component              | Common Pitfall / Failure Mode                                                                                                           | Senior Dev Rule & Fallback Protection                                                                                                                                                        |
| ------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P1**  | **Border Beam**                  | Putting border beams on multiple cards simultaneously causes visual fatigue ("Vegas neon strip effect").                                | **Strict Single-Card Rule**: Restrict `<BorderBeam />` strictly to the active ongoing daytime class (8:00 AM – 4:00 PM) or danger-zone attendance cards (< 76%).                             |
| **P2**  | **Text 3D Flip**                 | Firing 3D letter flips on every tab switch distracts students seeking urgent data.                                                      | **Session-Gated Trigger**: Trigger flip strictly on initial session login or morning launch (`sessionStorage.getItem('greeted')`). Subsequent navigation renders statically and immediately. |
| **P3**  | **Card-Split Accordion**         | Excessive spring oscillations or animation taking > 280ms makes the app feel sluggish.                                                  | **Stiff Spring Physics**: Use `layout="position"` with `{ stiffness: 350, damping: 30 }`. Header tap target must be >= 48px with `aria-expanded`.                                            |
| **P4**  | **Number Ticker**                | Digits with variable character widths cause card labels to jitter horizontally during transitions.                                      | **Zero-Jitter Numeric Rule**: Always enforce `font-family: var(--font-mono); font-variant-numeric: tabular-nums;`. Cap duration to < 400ms ease-out.                                         |
| **P5**  | **Dark Mode Tab Contrast**       | Using dark foreground tokens (`#0F0C09`) or muted amber (`#B45309`) against `#14100C` dark background makes icons completely invisible. | **Luminescent Amber Standard**: Enforce `--tab-active-color: #FBBF24` (> 11:1 contrast) across icons, labels, and active indicator pills.                                                    |
| **P6**  | **Calendar Touch Grid**          | Squeezing 31 month days into cramped micro-cells (< 32px) drops mobile touch accuracy.                                                  | **Edge-to-Edge Grid**: Month cells must be >= 40×40px. 5-day week strip uses `repeat(5, 1fr)` with horizontal swipe threshold > 36px.                                                        |
| **P7**  | **Popover vs Modal**             | Opening full-screen modal takeovers for simple 2-sentence statutory explanations causes navigation friction.                            | **Anchored Popover**: Use collision-aware anchored popovers (`@radix-ui/react-popover`) for quick 76% threshold notes; reserve modals for multi-step dispute workflows.                      |
| **P8**  | **Action Confirmation**          | Synchronous blocking alerts (`alert()`, blocking dialogs) interrupt rapid medical marking.                                              | **Optimistic UI + Sonner**: Update attendance state instantaneously; dispatch Sonner toast with a 5-second `[Undo]` button.                                                                  |
| **P9**  | **Animation Performance**        | Animating `height` or `width` triggers browser layout reflow and drops frames below 60 FPS.                                             | **Composite-Only Rule**: Animate strictly composite properties: `transform`, `opacity`, and `clip-path`.                                                                                     |
| **P10** | **Hospital Corridor Legibility** | Glare under bright clinic lights washes out low-contrast gray text.                                                                     | **Sunlight Test**: Text must maintain >= 4.5:1 contrast in light mode and >= 7:1 in dark mode. Hitboxes >= 44×44px thumb reachable.                                                          |

---

## 3. Global Navigation & Shell Architecture

### 3.1 Liquid Glass Bottom Navigation Bar
- **Source Reference**: `senior dev recommendation/liquid glass nav bar.md` (`21st.dev/@gughigug/components/liquid-glass-navbar`)
- **Visual Appearance**:
  - Floating 5-column locked grid (`grid-template-columns: repeat(5, 1fr)`) anchored to bottom with `padding: 8px 12px` and `border-radius: 24px`.
  - Background: `rgba(255, 255, 255, 0.75)` (Light) / `rgba(28, 22, 18, 0.75)` (Dark).
  - Material effect: `backdrop-filter: blur(16px) saturate(180%)`, specular upper border highlight (`border-top: 1px solid rgba(255, 255, 255, 0.2)`).
- **Behavior & Feedback**:
  - Inactive tabs display muted outline icons (`20×20px`, opacity `0.65`).
  - Active tab elevates smoothly: icon stroke and label color transition to `--tab-active-color` (`#FBBF24`), accompanied by an animated `18×2.5px` rounded pill indicator gliding beneath the tab.
  - Zero layout shift during view switching; 100% stable touch target area.

### 3.2 Top Header Notification Center Bell
- **Source Reference**: `senior dev recommendation/notification svg.md` (`21st.dev/@ruixen.ui/components/notifications-alt`), `media_1794765933296_4912ab30.png` (Floating Badge Reference), `media_1794766998390_115b2ec1.png` (Universal Cross-Page Header Pair).
- **Visual Appearance**:
  - Circular `36×36px` header button (`.theme-quick-btn.notif-btn`) with smooth border and centered bell SVG icon.
  - Positioned adjacent to the theme toggle in the header.
  - **Unclipped Floating Badge Optics (Decision D68)**: Button container explicitly configured with `overflow: visible !important;`. The red badge (`.notif-badge-pill`) is positioned at `top: -5px; right: -5px;` with `min-width: 18px; height: 18px; border: 2px solid var(--bg);` and `box-shadow: 0 2px 6px rgba(0,0,0,0.25);`. The badge floats clearly above the button perimeter as a complete, unclipped circular indicator (never sliced or tucked inside).
  - High-visibility unread count badge in crimson (`#DC2626`), displaying active unread count (e.g. `4`).
- **Universal Header Placement Across All Pages (Decision D69)**:
  - Present consistently across all 5 primary tabs: **Home (`#homeNotifBtn`, `#homeQuickThemeBtn`)**, **Schedule (`#schedNotifBtn`, `#schedQuickThemeBtn`)**, **Attendance (`#attNotifBtn`, `#attQuickThemeBtn`)**, **Simulator (`#simNotifBtn`, `#simQuickThemeBtn`)**, and **Profile (`#profileNotifBtn`, `#profileQuickThemeBtn`)**.
  - Standardized header right-side cluster: `<div style="display:flex;align-items:center;gap:8px;">` holding `[.notif-btn]`, `[.theme-quick-btn]`, and `[.companion-wrap]`.
  - Tapping the notification bell on any tab immediately opens `#notifModal`.
  - Tapping the theme toggle on any tab toggles between Light and Dark mode with View Transitions and instant feedback toast.
  - Marking notifications as read synchronizes across all `.notif-badge-pill` instances across all pages simultaneously.
- **Minimalist Clean Header Titles (Decision D70)**:
  - Sub-screen headers (`Schedule`, `Attendance`, `Simulator`, and `Profile`) feature a clean single title heading (`<h1 class="greeting">...</h1>`) with zero redundant cohort or subtitle noise.
  - Previous repetitive subtitles (`MBBS 2024`, `MBBS 2024 • Target 76%`, and `MBBS 2024 • Vacation & Bunk Planner`) have been purged completely for an uncluttered mobile view.
- **Modal Content & Multi-Tier Behavior**:
  - Tapping opens the centered `#notifModal` with two distinct tiers:
    1. **Admin Alerts**: Marked with official tag. Includes lecture swaps from Batch Admin (`Dr. P. Sharma`) and baseline sealing notices from Academic Section.
    2. **Batchmate Birthday Wishes**: Displays batchmates by exact name and roll number (`Aarav Patel (24012)`, `Priya Sen (24045)`, `Rohan Mehta (24068)`), personal birthday greetings, and an interactive **`[Say Thanks ❤️]`** button.
  - **Micro-Interaction**: Clicking `[Say Thanks ❤️]` converts the button to `Sent ❤️` (`var(--green)`) and triggers a celebration toast.
  - **Filter Chips**: Segmented filters (`All`, `Admin Alerts`, `Birthday Wishes`) allow instant one-tap isolation of notices.
  - **Mark All Read**: Single click clears all `.unread` indicators, changes modal badge to `0 New`, and dismisses the red badge pill from the header icon.

### 3.3 Triple-Hybrid Liquid Glass Theme Switcher
- **Source Reference**: `final inspiration/light and dark toggle.md` and `senior dev recommendation/toggle/liquid glass with light and dark mode.md`
  - Liquid glass container from `apple-liquid-glass-switcher`
  - Spring-damper physics from `liquid-toggle`
  - SVG iconography from `switch-button`
- **Visual Appearance**:
  - Circular `36×36px` button with counter-rotating Sun and Moon SVG glyphs.
- **Behavior & Transition**:
  - Integrates the Chrome/Edge **View Transitions API** (`document.startViewTransition`) paired with Web Animations API circular ripple (`clip-path: circle()`).
  - Computes exact click coordinates `(x, y)` and expands a circular clipPath to the furthest screen corner over 500ms `ease-in-out`.
  - Zero layout thrashing, zero flash of unstyled content (FOUC).

---

## 4. Authentication & Onboarding Flow

### 4.1 Passwordless Login Page
- **Source Reference**: `senior dev recommendation/login page.md` (`21st.dev/@aakashmehra/components/liquid-glass-login`)
- **Card Container**:
  - Liquid glass card with frosted gradient overlay and subtle inner glow.
- **Border Beam Highlight**:
  - **Source Reference**: `final inspiration/border beam.md` and `senior dev recommendation/border beam.md` (MagicUI Border Beam).
  - An animated beam of light travels along the border perimeter (`border-width: 1.5px`, `duration: 12s`, `color-from: #EA580C`, `color-to: #FBBF24`), providing organic visual focus.
- **Behavior**:
  - Passwordless Google Single-Sign-On button (WCAG 2.2 AA Accessible Authentication).
  - Prominent "Explore as Demo Student" button for immediate zero-friction evaluation.

### 4.2 3-Step Setup Wizard with Base UI Form
- **Source Reference**: `final inspiration/form.md` (`base-ui/react/components/form`)
- **Structure**:
  - **Step 1 (Academic Identity)**: Dynamic roll number input. Typing `24` auto-resolves MBBS Batch 2024 (1st Prof) and practical group (Group A <= 24062 / Group B > 24062). Inline validation shows green checkmark upon entering valid 5-digit roll number.
  - **Step 2 (Birthday & Age Gate)**: Date of birth picker enforcing age >= 13 (COPPA) with batch birthday broadcast opt-in toggle.
  - **Step 3 (Preferences & Consent)**: DPDP Act 2023 legal consent checkboxes, 12h/24h Time Format segmented control, and Auto-Present switch.
- **Final Completion Button**:
  - **Source Reference**: `senior dev recommendation/buttons/button.md` (`21st.dev/@Shatlyk1011/components/motion-button`).
  - Spring-animated `Complete` button with tactile press feedback and automatic redirect to Home.

---

## 5. Home Screen (`#homeScreen`)

### 5.1 Time-Sensitive Greeting with 3D Flip Typography
- **Source Reference**: `final inspiration/greeting.md` (`magicui/text-3d-flip`)
- **Visual Appearance**:
  - Dynamic time-aware greeting: `"Good morning, Vipul"`, `"Good afternoon, Vipul"`, `"Good evening, Vipul"`.
  - Subtitle: `MBBS 2024 • Group A`.
- **Behavior & Pitfall Guard**:
  - Letters execute a staggered 3D perspective flip on initial session launch only (`sessionStorage.getItem('greeted')`). Subsequent navigation renders statically and immediately.

### 5.2 Interactive Medical Companion Avatar
- **Visual Appearance**:
  - Situated in top right header: companion speech bubble and reactive avatar illustration (`companion/idle.png`, `success.png`, `alert.png`).
- **Reactive Behavioral States**:
  - **Default Idle**: `"Always here to help, Vipul!"`
  - **Present Tap**: Shifts to `success.png` with speech bubble `"Good job, Vipul!"` (persists for 2.5s before resting).
  - **Absent Tap**: Shifts to `alert.png` with speech bubble `"Got it , try to attend class, Vipul!"` (encouraging, non-blame tone).
  - **Birthday Celebration**: Shifts to celebration state with confetti toast and greeting.

### 5.3 Auto-Present Spring Toggle
- **Source Reference**: `final inspiration/dark and light toggle.md` (`SwitchMode` pattern with `motion/react`)
- **Visual Appearance**:
  - Rounded pill track (`border-radius: 9999px`, width `52px`, height `30px`) with sliding knob containing a checkmark (`✓`).
- **Behavior**:
  - Spring physics: `type: "spring"`, `stiffness: 700`, `damping: 30`.
  - Toggling active automatically marks past scheduled classes present, freeing students from manual historical logging.

### 5.4 Next Class Card with 3D Push-Down Pop Buttons
- **Source Reference**: `final inspiration/buttons.md` and `senior dev recommendation/buttons/button.md` (`21st.dev/@tom_ui/components/pop-button` + `liquid-glass-button`)
- **Card Content**:
  - Subject Title (`Anatomy`), Lecture Type Pill (`Theory`), 12-Hour Time (`8:00 AM – 9:00 AM`), and Topic (`Pulmonary Vascular Diseases`).
  - Single-card Border Beam active during daytime class hours.
- **Button Physics & Visuals**:
  - Dual action buttons: `Present` (green emerald glass tint `rgba(30, 107, 58, 0.12)`) and `Absent` (red/muted accent).
  - Sizing: Strict `48×44px` touch bounding box.
  - **Pop-Button Mechanics**: On pointer down, elements translate downwards `2px` (`transform: translateY(2px)`) against a 3D drop shadow (`box-shadow: 0 1px 0 var(--border)`), providing mechanical switch feedback.

### 5.5 Minimalist 4-Day Upward Streak Widget & Chess.com Celebration Popup (Decisions D66, D68)
- **Source References**: `media_1794765831100_95d51558.png` (4-Day Upward Layout), `media_1794763232460_75310819.png` (Chess.com Streak Modal Reference), and `media_1794763202178_374aed1f.png` (Circular Attendance Progress).
- **Unified 4-Day Upward Layout (`#streakCard`, Decision D68)**:
  - Positioned at the top of the Home Screen above schedule toggles.
  - **Single Unified Row (`.streak-inner-row`)**: Days moved upward from a multi-row card into a single balanced horizontal flex container (`display: flex; justify-content: space-between; align-items: center;`).
  - **4-Day Strip (`Sun`, `Mon`, `Tue`, `Wed`)**:
    - Reduced from 7 cramped days to the active 4-day window.
    - **Enlarged Touch Sizing**: Pills enlarged to `42×42px` (`.streak-day-pill`) with `border-radius: 10px`, bold `16px` checkmarks (`✓`), and uppercase `11px` day labels (`.streak-day-label`).
    - Past completed days render vibrant amber gradients (`linear-gradient(135deg, #F5A623, #EA580C)`). Today's pill renders date number `28`, animating to checked `✓` upon completing all classes.
  - **Right-Aligned Large Heading (`.streak-heading-right`)**:
    - Houses a prominent `30×30px` vector flame SVG icon (`.flame-svg-large`, no emoji!) paired with a large streak heading (`<h2 class="streak-num-val" id="streakNumVal">19</h2>`, `font-size: 32px; font-weight: 800; font-family: var(--font-mono)`).
- **Chess.com Inspired Celebration Modal (`#perfectDayModal`)**:
  - Replaces old verbose medical buffering paragraphs with the iconic, punchy Chess.com streak modal:
    1. **Top Flame Illustration**: Dual-tone gradient flame SVG with stylized pawn silhouette.
    2. **Bold Title**: `19 Day Streak` in high-contrast bold typography (`26px`, `font-weight: 800`).
    3. **Green Checked Square Badges**: 5-column week row (`M  T  W  T  F`) with vibrant green rounded squares (`#22C55E`, `width: 34px`, `height: 34px`) each bearing a crisp white checkmark (`✓`).
    4. **Clean Short Copy**: *"You’re on a roll! Come back tomorrow to keep your streak going."* (zero medical boilerplate, zero bloated text boxes).
    5. **Clean Action Button**: Prominent `#btnCelebrationDone` ("Keep Streak Going") that closes the modal and persists the updated streak.

### 5.6 Collapsible Primary Subjects with Card-Splitting Accordion
- **Source Reference**: `final inspiration/accordian for primary and supplementery subject.md` and `senior dev recommendation/card split accordian (for faq and attendence section).md` (`ui.watermelon.sh/animated-components/card-split-accordian`)
- **Visual Appearance**:
  - Clean card displaying **Anatomy**, **Physiology**, and **Biochemistry** without tag clutter.
- **Behavior**:
  - Smooth card-splitting accordion expansion using `motion/react` with stiff spring (`stiffness: 350, damping: 30`).
  - Rotating chevron indicator indicates open/collapsed state.
- **Progress Gauge**:
  - **Source Reference**: `senior dev recommendation/progress bar , for attendence completion.md` (`Animated Circular Progress Bar`).
  - Displays dual Theory and Practical concentric rings with fractional attendance counts (`25/30`, `16/20`) locked to `tabular-nums`.

### 5.6 Supported by Community Infinite Marquee
- **Source Reference**: `final inspiration/marquee (good feedaback).md` and `senior dev recommendation/marquee.md` (MagicUI Marquee)
- **Visual Appearance**:
  - Footer ticker featuring student donor names (`Ananya 23'`, `Rohan 22'`, `Meera 23'`, `Someone (Anonymous)`, `Association of MBBS Students`).
  - Bilateral gradient masks (`linear-gradient(to right, var(--bg), transparent 15%, transparent 85%, var(--bg))`) preventing harsh boundary clipping.
- **Behavior**:
  - Leisurely loop (`duration: 35s`, `pause-on-hover`). Respects `prefers-reduced-motion`.
  - Tapping any donor name pauses animation and smoothly routes the student to the Profile Community section.

---

## 6. Schedule Tab (`#scheduleScreen`)

### 6.1 Horizontal Search & Filter (Zero Icon Clutter)
- Search bar with topic and faculty auto-filtering and one-tap clear button (`✕`).
- **Zero Icon Clutter (Decision D66)**: Magnifying glass search icon (`⌕` / SVG) is completely removed for clean edge-to-edge typography.

### 6.2 Calendar Date Picker & Circular Attendance Fill Week Strip
- **Source Reference**: `final inspiration/calendar.md`, `senior dev recommendation/calendar/date for schedule page and simulator page.md` (`21st.dev/@shadcn/components/calendar-date-picker`), `media_1794763202178_374aed1f.png` (Circular Attendance Progress), and `media_1794765638824_c818049e.png` (Routinr Lighter Shade Day Capsule).
- **Selected Day Lighter Shade Capsule (Decision D67)**:
  - Completely eliminates harsh solid orange background paint (`background: var(--orange)`), replacing it with an elevated lighter shade capsule inspired directly by the Routinr habit reference (`media_1794765638824_c818049e.png`):
    - **Light Mode**: Elevated white `#FFFFFF` surface with subtle border `rgba(92, 83, 74, 0.22)`, soft shadow `0 2px 8px rgba(15, 12, 9, 0.08)`, and `border-radius: 12px`.
    - **Dark Mode**: Translucent elevated surface `rgba(255, 255, 255, 0.12)` with border `rgba(255, 255, 255, 0.20)`, shadow `0 4px 12px rgba(0, 0, 0, 0.28)`, and `border-radius: 12px`.
    - **Typography**: Day-of-week (`.cal-dow`) and date number (`.cal-num`) styled in bold `var(--text)` for maximum legibility against the circular progress ring.
- **Circular Attendance Progress Fill (Decision D66)**:
  - Each date number in the week strip is enclosed inside a circular progress ring (`.cal-circle-wrap`, `34×34px`, SVG radius `13.5px`, circumference `84.82`).
  - **Dynamic Fill Representation**:
    - **Past Attended Days**: Render a 100% complete circular ring (`stroke-dashoffset: 0`).
    - **Today (Partial Attendance)**: Stroke fills proportionally to the classes attended today (e.g. 2 of 3 classes = 66% circular arc stroke, exactly matching reference image `media_1794763202178_374aed1f.png`).
    - **Today (100% Attended)**: When the final class of the day is marked present, the ring animates/completes to a full 100% circular outline.
    - **Future Days**: Faint empty ring outline (`opacity: 0.4`, `stroke-dashoffset: 84.82`).
- **5-Day Edge-to-Edge Week Strip**:
  - Locked 5-column grid (`display: grid; grid-template-columns: repeat(5, 1fr)`).
  - Chevron buttons removed; uses direct touch swipe gestures (`touchstart`/`touchend` with horizontal threshold > 36px) to advance or step back by single days (d ± 1).
  - Full Month grid accessible via `[Week]` / `[Month]` segmented control with >= 40×40px touch cells.

### 6.3 Schedule Card Anatomy
- Strict 12-hour timestamps (`8:00 AM – 9:00 AM`, `2:00 PM – 3:00 PM`).
- Full medical subject nomenclature: **Physiology**, **Anatomy**, **Biochemistry**, **General Medicine**, **Pathology**, **Community Medicine** (zero abbreviated codes).

---

## 7. Attendance Tab (`#attendanceScreen`)

### 7.1 Attendance Completion Number Ticker
- **Source Reference**: `final inspiration/number ticker for attendence number.md` and `senior dev recommendation/number ticker (exam countdown and attendence percentage).md` (MagicUI Number Ticker)
- **Behavior**:
  - Smooth rolling odometer digit transition locked to `tabular-nums` with < 400ms duration.

### 7.2 Target 76% Eligibility Marker & Popover
- **Source Reference**: `final inspiration/popover.md` and `senior dev recommendation/popover for eligibility line.md` (`21st.dev/@anubra266/components/popover-1`)
- **Visual Appearance**:
  - Progress bar from `0%` to `Current: 81%`.
  - Prominent vertical line positioned precisely at `76%`.
  - Callout label `Target: 76%` positioned directly above the marker (`left: 76%; transform: translateX(-50%)`).
- **Concept Modal Trigger**:
  - Tapping the inline `(i)` button opens `#eligiConceptModal`, explaining the statutory NMC 75% rule, BunkBuddy's 76% (+1% cushion), and how `Above 76% (Can Skip)` vs `Below 76% (Must Attend)` calculations operate.

### 7.3 Border-Divided Subject Cards
- Outer enclosing boxes eliminated.
- High-legibility adjacent columns separated by a single vertical border divider (`border-right: 1px solid var(--border)`).
- **Zero Status Badge Clutter (Decision D67)**: All distracting status chips (`Above Target`, `Tight Margin`, `Action Needed`) are purged from subject card headers. Cards cleanly showcase the subject title (`Anatomy`, `Physiology`, `Biochemistry`) without redundant badge labels.
- Typography: Subject Title `16px` (bold), Track Names `14px`, Skip Projections `13px` (`Can skip: 2`, `Must attend next 7`).

### 7.4 Animated Attendance Export Button
- **Source Reference**: `senior dev recommendation/buttons/download button.md` (`21st.dev/@voxlet-ui/components/button-download`)
- **Behavior**:
  - Downloads official reconciled attendance transcript as PDF or Excel.
  - Button transitions from download tray icon to progress spinner to green checkmark upon completion.

---

## 8. Simulator Tab (`#simulatorScreen`)

### 8.1 Mode Switcher Segmented Control
- **Source Reference**: `final inspiration/segmented control.md`
- **Visual Appearance**:
  - Pill container with sliding background indicator toggling between **Vacation Planner** and **Quick Bunk**.

### 8.2 Engine 1: Vacation Planner with Date-Time Range Picker
- **Source Reference**: `senior dev recommendation/calendar/date for schedule page and simulator page.md` (`calendar-date-time-range`)
- **Behavior**:
  - Date-range selection calculating exact class days, clinical posting shifts, and holidays missed.

### 8.3 Engine 2: Quick Bunk with Base UI Number Field
- **Source Reference**: `final inspiration/number field for simulator section (quick bunk).md` and `senior dev recommendation/number field for quick bunk.md` (`base-ui/react/components/number-field`)
- **Visual Appearance**:
  - High-precision steppers with increment (`+`) and decrement (`-`) tactile buttons and scrub area per academic track.
- **2-Day Skip Preset**:
  - Quick preset button (`[Skip Next 2 Days]`) utilizing 3D Pop Push-Down physics.

### 8.4 Dynamic Status Verdict Card
- Strict NMC 76% safety evaluation:
  - **SAFE**: All tracks >= 76%.
  - **TIGHT**: Tracks >= 76% but safe buffer < 5 classes.
  - **UNSAFE**: Triggered immediately when any track drops < 76%, explicitly naming the blocker subject (e.g. *Biochemistry projected at 74.2%*).

---

## 9. Profile Tab (`#profileScreen`)

### 9.1 Student Identity Card
- Student Name: **Vipul** (`Roll No. 24082 • 1st Professional Year`).
- Default Google Gmail profile photo auto-fetched (`lh3.googleusercontent.com`).
- Compact **Upload Photo** button with instant `FileReader` image preview and toast feedback.

### 9.2 Community Donation Hub & Interactive SVG Copy UPI Button
- Scannable UPI QR Box with copiable ID: `bunkbuddy@aiims`.
- Inline SVG copy button: On click, copies ID, displays Sonner toast (`"UPI ID copied: bunkbuddy@aiims"`), and switches SVG icon to a green tick checkmark (`✓`) for 2 seconds.

### 9.3 Streamlined Feedback Pipeline with Base UI Textarea
- **Source Reference**: `final inspiration/issue description text input.md` (`textarea-04`)
- Clean layout: Category dropdown (`#fbCategory`) + Description textarea (`#fbDescription`) + Submit button.
- **Submit Button**:
  - **Source Reference**: `senior dev recommendation/buttons/sumbit button.md` (`loading-button`).
  - Animated spinner state on submission, piping ticket into admin triage queue.

### 9.4 Two-Step DPDP Data Deletion Button
- **Source Reference**: `senior dev recommendation/buttons/delete button.md` (`delete-button`)
- Two-step confirmation preventing accidental erasure, enforcing 30-day statutory DPDP queue.

### 9.5 Whitelist-Gated Red Admin Dashboard Button
- Dedicated `#profileAdminCard` rendered strictly for approved staff emails.
- Section title and boilerplate descriptions completely stripped: renders solely the prominent red `#btnOpenAdminPortal` ("Open Admin Dashboard →") button.

### 9.6 Cross-Platform PWA & Android APK Deployment Architecture
- **Source Reference**: User Request & `manifest.webmanifest`
- **iOS Progressive Web App (PWA)**:
  - Supports full native standalone iOS experience via Safari "Add to Home Screen".
  - Meta tags configured: `viewport-fit=cover`, `apple-mobile-web-app-capable="yes"`, `apple-mobile-web-app-status-bar-style="black-translucent"`, and `apple-touch-icon`.
  - In-app visual guide (`#pwaInstallCard`) illustrates: `Share Icon (⬆️)` → `Add to Home Screen (+)`.
- **Android PWA & Standalone APK**:
  - Web App Manifest (`manifest.webmanifest`) configured with `display: standalone`, `theme_color: #14100C`, `background_color: #FAF7F2`, high-res icons (`192×192`, `512×512`), and quick navigation shortcuts.
  - Profile features one-tap `Install PWA` button (`#btnInstallPwa`) bound to `beforeinstallprompt` event.
  - Direct download button for standalone package `Download APK (v2.1)` (`#btnDownloadApk`), offering offline-first reliability for students without Google Play Services.

---

## 10. Institutional Admin Dashboard Suite

### 10.1 Zero-Trust Row-Level Security (RLS)
- Multi-cohort navigation bar (`#adminCohortNav`) is physically hidden for Batch Admins; only their assigned batch is displayed via `#batchLockedBanner`.
- Super Admin retains global oversight and Admin Whitelist management (`#adminSubAccess`).

### 10.2 Staging Review Grid & OCR Upload Progress Button
- **Source Reference**: `final inspiration/buttons.md` and `senior dev recommendation/buttons/upload button.md` (`progress-button/failing`)
- Batch PDF/sheet upload with visual progress percentage and OCR confidence flagging (e.g. `82% ⚠ Check`).

### 10.3 Feedback Resolver Pipeline with Data Table Filters
- **Source Reference**: `senior dev recommendation/filter.md` (`data-table-filter`)
- Multi-column status filters (Open / In Progress / Resolved) for student disputes.

### 10.4 Dynamic Clinical Postings Group Divider
- Supports specialized rotations (e.g. Ophthalmology, ENT, FMT, Pediatrics) with custom roll ranges and validation.

### 10.5 Exam Scheduler with Number Ticker Countdown
- **Source Reference**: `senior dev recommendation/number ticker (exam countdown and attendence percentage).md`
- Live countdown ticker to upcoming professional university examinations.

---

## 11. Animation Curves, Physics & Component Registry

| Component | Library / Primitive | Transition / Physics Spec | Source Reference |
|---|---|---|---|
| **Theme Ripple Reveal** | Web Animations API / View Transitions | `clip-path: circle()`, 500ms `cubic-bezier(0.4, 0, 0.2, 1)` | `DocPrep` |
| **Theme Toggle** | `motion/react` + `react-icons` | Spring: `{ stiffness: 700, damping: 30 }` | `SwitchMode` |
| **Class Action Buttons** | CSS 3D Transforms / Pop Button | `transform: translateY(2px)`, 150ms `ease` | `pop-button` |
| **Card Split Accordion** | `motion/react` layout animations | Stiff spring `{ stiffness: 350, damping: 30 }`, < 280ms | `card-split-accordian` |
| **Border Beam Highlight** | CSS `@keyframes border-beam` | Single-card active class only, 12s linear | `magicui/border-beam` |
| **Text 3D Flip Greeting** | Perspective 3D Transforms | Session-gated initial launch, 600ms easeOut | `magicui/text-3d-flip` |
| **Number Ticker** | `framer-motion` MotionValue | Tabular digits, duration < 400ms ease-out | `magicui/number-ticker` |
| **Community Marquee** | CSS Transform loop | 35s linear infinite with bilateral edge mask | `magicui/marquee` |
| **Bottom Navigation** | Liquid Glass CSS Backdrop | `backdrop-filter: blur(16px)`, amber active pill | `liquid-glass-navbar` |
| **Notification Center** | Centered Modal Dialog | Scale `0.95 -> 1.0`, opacity `0 -> 1`, 200ms ease | `notifications-alt` |
| **Copy UPI Button** | SVG Morph / Polyline Check | 2000ms timer reset, `var(--green)` stroke | `BunkBuddy D62` |
| **Streak Habit Strip** | 7-Day Pill Strip + Amber Glow | Scale `0.98` active, `var(--orange)` border | `ROUTINR UI D65` |
| **Celebration Confetti** | HTML5 Canvas Particle Engine | 75 physics particles, gravity 0.35, drag 0.98 | `BunkBuddy D65` |
| **Toast Notifications** | Emil Kowalski Sonner | Stacked cards, auto-dismiss 2500ms, 5s undo | `sonner.emilkowal.ski` |

---
*Exported and certified for BunkBuddy 2.0 production implementation.*
---

## 12. Apple Design System & Senior Dev Suite Integration (Decisions D71–D75)

### 12.1 Apple Activity Complication Attendance Rings (Decision D73)
- **Source Reference**: `senior dev recommendation/progress bar , for attendence completion.md` (@magicui/animated-circular-progress-bar) & Apple Health Complications.
- **Track & Stroke Architecture**: Replaced muddy gray background tracks with an authentic Apple Watch complication style featuring a luminous 16% translucent tint of the parent ring (`rgba(52, 199, 89, 0.16)` for safe subjects >=76%, `rgba(255, 59, 48, 0.16)` for warning subjects <76% like Biochemistry Theory 72%).
- **Geometry**: `52px x 52px` bounding box, `viewBox="0 0 48 48"`, radius `19.5` (circumference `122.52`), stroke-width `4.5` with `stroke-linecap="round"` and soft drop-shadow.
- **Decoupled Optical Typography**: Separated numeric value and percent symbol (`<span class="ring-val">83</span><span class="ring-sym">%</span>`). Value is bold SF Pro display (`13.5px`, `font-weight: 700`, `letter-spacing: -0.35px`) and `%` is an elegant superscript (`8.5px`, `font-weight: 600`, `opacity: 0.65`).
- **Tabular Denominators**: Class attendance fractions (`25/30`, `16/20`, `28/36`, `19/22`, `18/25`, `17/22`) styled with `font-variant-numeric: tabular-nums; font-family: var(--font-mono); font-size: 12px; font-weight: 600; color: var(--muted);`.

### 12.2 Apple Liquid Glass Switcher (Decision D74)
- **Source References**:
  - `https://21st.dev/@dennysdionigi/components/apple-liquid-glass-switcher` (liquid glass material)
  - `https://21st.dev/@deepaksslibra/components/liquid-toggle/liquid-toggle` (viscous liquid morph physics)
  - `https://21st.dev/@user_hardp/components/switch-button` (svg knob indicators)
- **Trough / Container**: Frosted translucent pill (`width: 58px; height: 32px; border-radius: 980px; backdrop-filter: blur(20px) saturate(180%); background: rgba(120, 120, 128, 0.16); box-shadow: inset 0 1px 2px rgba(0,0,0,0.1), 0 2px 6px rgba(0,0,0,0.04);`). Active state is luminous Apple Green (`#34C759` / `#30D158`) with ambient glow (`0 2px 14px rgba(52, 199, 89, 0.38)`).
- **Knob & Liquid Stretch Physics**: Pure white capsule knob (`26px x 26px`, `box-shadow: 0 3px 8px rgba(0,0,0,0.18)`). On press-down (`:active`), the knob expands horizontally to `32px` along the direction of motion before snapping with fluid spring overshoot (`cubic-bezier(0.34, 1.35, 0.64, 1)`).
- **Micro SVG Indicators**: Built-in SVG checkmark and off line that smoothly fade and scale based on `aria-checked`.

### 12.3 Senior Dev Architectural Suite (Decision D75)
- **Magic UI Border Beam**: Pure CSS traveling conic-gradient light beam running along container borders for high-priority cards (76% Target Safe Zone card and Onboarding Login card).
- **Magic UI Infinite Marquee**: Seamless infinite horizontal announcement marquee under Home and Schedule headers with hover/touch pause, displaying AIIMS Patna examination notices and rotation alerts.
- **Magic UI Number Ticker**: Spring easing number countdown engine animating `19` days streak, `19` days exam countdown, and subject percentage rings.
- **Card Split Accordion**: Interactive topic-level syllabus breakdown into Primary Subjects (Anatomy: Gross, Histology, Embryology; Physiology: CVS, Neuro, Endo; Biochemistry: Metabolism, Enzymology, Genetics) with spring expand/collapse.
- **Liquid Glass Navbar Glider**: Horizontal gliding indicator capsule behind active bottom tab.
- **iOS Bottom Sheet**: Continuous squircle corners (`24px 24px 0 0`) and centered drag handle indicator pill on all modal dialogues.
- **Eligibility Popover**: Floating liquid glass popover explaining NMC 75%/80% regulations and 76% safety target on `#btnEligiInfo`.

### 28. Floating Liquid Glass Island Nav Bar & Meniscus Glider (Decision D77)
- **Floating Pill Dock Architecture:** Converted `.tab-bar` into a floating capsule island hovering at `bottom: 14px; max-width: 382px; border-radius: 980px; height: 58px;`.
- **Multi-Layer Liquid Glass Optics:** `backdrop-filter: blur(28px) saturate(210%)`, specular white highlight, ambient floor shadow, and translucent glass border.
- **Liquid Meniscus Active Glider:** Smooth spring-gliding pill (`#tabGlider`) that slides beneath the active tab.
- **Universal Header Controls & Subtitle Purge:** Unclipped notification bell (4) and theme toggle on all 5 screens, with complete elimination of 'MBBS 2024' subtitles.

### 29. Profile Preferences Consolidation, Notification Polish & Deletion Action (Decision D78)
- **Unified Preferences and Display:** Combined Theme, Time Format, and Batch Birthday Broadcast into a single box.
- **Profile Ordering:** Preferences and Display -> Feedback -> Supported By Community -> Privacy & Compliance (very last).
- **Purged App Install Card:** Removed `#pwaInstallCard` entirely from the in-app experience.
- **Solid Red Data Deletion Button:** Converted `#btnOpenDeleteModal` into a full-width solid red button matching the admin portal button.
- **Notification Border Clean-up:** Purged the colored side stripe (`border-left`) from notification cards.
- **Announcement Marquee Purged:** Removed top scrolling banner from Home and Schedule to reduce cognitive load.

---

## 30. Senior Developer Button Suite (21st.dev Component Standards)

Applied the 6 Senior Developer component recommendations from `senior dev recommendation/buttons/` across all interactive surfaces:

### 1. Download Attendance Button (`@voxlet-ui/components/button-download`)
- **Location:** `#btnDownloadAttendance` inside Past Attendance (`#attPastList`) on the Attendance screen.
- **Visuals & States:**
  - Default: Sleek pill button with download tray icon and label `Download Attendance (PDF/Excel)`.
  - Downloading: Animated horizontal fill `.dl-progress-bar` (0% → 100%) with stage-based percentage counter: `Downloading (25%)…` → `Downloading (75%)…`.
  - Downloaded: Morphing to `Downloaded ✓` with green border/glow (`.downloaded`).
  - Data Action: Synthesizes and triggers instant client-side download of `BunkBuddy_Attendance_AIIMS_Patna_<DATE>.csv` with comprehensive NMC academic records (Theory, Practical, Dissection, Microscopy, and eligibility thresholds).
  - Smooth 2.8s auto-reset to initial state.

### 2. Loading Submit Button (`@ddoemonn/components/loading-button`)
- **Locations:**
  1. Feedback & Issue Resolution submit button: `#btnSubmitProfileFeedback`.
  2. Admin OCR Timetable Importer publish button: `#btnPublishStaged`.
- **Visuals & States:**
  - Default: Primary pill action button.
  - Submitting: Morphing state with spinning loader ring `<span class="spinner-ring"></span>` and text `Submitting…` / `Publishing to Timetable…`.
  - Success: Turns green with checkmark badge: `Submitted ✓` / `Published ✓`.
  - Timed reset restores original label after feedback dispatch and notification toast.

### 3. Progress Upload Button (`@joseestevez520/components/progress-button/failing`)
- **Location:** `#btnUploadPhoto` in Profile Header (paired with `#avatarFileInput`).
- **Visuals & States:**
  - Contains `.upload-progress-fill` overlay and `.btn-upload-label`.
  - On file selection: animates a progressive fluid bar across the button surface (0% → 100%), displays `Uploading (50%)…`, transitions to `Uploaded ✓`, updates the student avatar preview in real time via `FileReader`, and resets smoothly.

### 4. Pop Button Tactile Click Physics (`@tom_ui/components/pop-button`)
- **Locations:** Applied to all action buttons, chip buttons, attendance buttons, and dialog actions (`.btn-pop`).
- **Physics:**
  - Press (`:active`): `transform: scale(0.94) translateY(1px)`.
  - Release: `transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1)` with bouncy tactile spring return.

### 5. Liquid Glass & Motion CTA Buttons (`@designali-in/components/liquid-glass-button` & `@Shatlyk1011/components/motion-button`)
- **Liquid Glass Buttons:**
  - Present/Absent buttons (`.att-btn.present`, `.att-btn.absent` on Home and Schedule cards).
  - Simulate Leave Impact button (`.btn-sim-action` / `#btnRunSim` on Simulator screen).
  - Architecture: Semi-transparent frosted glass (`backdrop-filter: blur(24px) saturate(200%)`), specular highlights, radial meniscus glow, and Apple-grade active depression.
- **Motion CTA Button:**
  - Onboarding Step 3 Complete button (`#btnObComplete`).
  - Architecture: Interactive pill button with gliding dynamic arrow `<span class="cta-arrow">→</span>` that slides rightward on hover/touch (`transform: translateX(5px)`).

### 6. Animated Delete Button with Opening Trash Lid (`@moumensoliman/components/delete-button`)
- **Locations:**
  - Profile Data Deletion trigger: `#btnOpenDeleteModal`.
  - Modal Confirmation button: `#deleteConfirmBtn`.
- **Architecture:**
  - Full-width destructive red button (`background: var(--red)`).
  - Custom SVG trash bin with independent `.trash-lid` path.
  - Hover/Focus: Lid rotates open (`transform: rotate(-35deg) translate(-2px, -3px)`).
  - Active Click: Lid flips wider (`-55deg`), trash bin shakes subtly, shows DPDP compliance toast, and executes safe 30-day purge request.

---

## 31. Apple-Inspired Flat Neutral Progress Indicators (Decision D80)

Replaced colorful glows and drop-shadows on attendance rings and eligibility bars with a clean, flat, neutral/white design inspired by Apple Watch complications and DaisyUI circular indicators:

### 1. Circular Attendance Rings (`.ring-box`, `.ring-fill`, `.ring-track`)
- **No Drop-Shadows:** Removed `filter: drop-shadow(...)` from `.ring-box svg` (`filter: none !important;`).
- **Adaptive Neutral Stroke:** `.ring-fill` stroke dynamically uses `var(--text)`:
  - **Light Mode:** Deep neutral black/charcoal (`#1D1D1F`) on subtle track (`rgba(0, 0, 0, 0.08)`).
  - **Dark Mode:** Pure crisp white (`#F5F5F7`) on dark translucent track (`rgba(255, 255, 255, 0.12)`).
- **Purged Inline Colors:** Removed all hardcoded inline stroke colors (`#34C759`, `#FF3B30`, `rgba(...)`) across all 23 rings in the markup.
- **Finish:** Rounded stroke ends via `stroke-linecap: round`.

### 2. Horizontal Eligibility Progress Bar (`.eligi-bar-fill`, `.eligi-target-line`)
- **Flat Solid Fill:** Purged gradients and glows, changing `.eligi-bar-fill` to solid `var(--text)` (`#1D1D1F` in light, `#F5F5F7` in dark).
- **Target Line:** Crisp contrasting `var(--text)` line at 76% NMC attendance margin.
- **Track:** Minimalist `var(--ring-track)` pill container.

### 3. Preserved Status Badges & Border Beam
- **Semantic Badges:** All status badges (`.badge-green`, `.badge-amber`, `.att-stat-badge`, etc.) retain their distinctive semantic colors for immediate eligibility recognition.
- **Border Beam Protected:** `.border-beam` and `@keyframes borderBeamSpin` remain 100% intact and functional.

---

## 32. Apple-Style Minimalist Inset Sheets & Notification Center (Decision D81)

Applied Apple Design language (WWDC *Principles of Great Design* & *Designing Fluid Interfaces*) to simplify modals, strip cognitive noise, and introduce iOS Inset Grouped card architecture:

### 1. Eligibility Safety Margin Sheet (`#eligiConceptModal`)
- **Visual Architecture:** Clean Apple Inset Grouped card (`background: var(--bg-hover); border: 1px solid var(--border); border-radius: var(--radius-lg);`).
- **Typography & Copy:**
  - Header: `76% Safety Target` • `NMC Attendance Cushion`.
  - Buffer Rule: `75% Statutory + 1% Safety Buffer` (Targeting exactly 75.0% leaves zero tolerance for clerical discrepancies or unexpected cancellations. 76% provides a reliable 1-class safety margin before exam debarment).
  - Status Indicators: Compact rows with green/red status dots (`Can Skip` / `Must Attend`) and clean 1-line definitions.
  - Footnote: Theory & Practical evaluation independence.
- **Action:** Apple-style pill button `Got It` (`border-radius: 980px`).

### 2. Help & Support Sheet (`#helpModal`)
- **Visual Architecture:** iOS Settings Inset Grouped cells with 1px hairline dividers.
- **Sections:**
  - **Overview:** Row items for `Target Margin` (76% Active), `Curriculum` (Theory, Practical & Clinical), `Simulator` (Vacation & Quick Bunk), and `Privacy` (100% Offline, DPDP 2023).
  - **Quick Answers:** Concise answers to top student queries without academic `Q:` prefixing.
  - **Footer:** Inset card link `Open Source Project` → `GitHub ↗` with iOS blue highlight.
- **Action:** Primary pill button `Done`.

### 3. iOS Notification Center (`#notifModal`)
- **Visual Architecture:** Compact iOS-style notification cards with 12px rounded radius, clean hierarchy, and reduced vertical footprint.
- **Header:** Uppercase category identifier (`BATCH ADMIN`, `BIRTHDAY WISH`) with micro-icon and subtle timestamp (`10m ago`, `2h ago`).
- **Body:** Single-sentence scannable messages.
- **Micro-Action Pill:** Right-aligned `Say Thanks ❤️` pill with spring click physics that transitions smoothly into green `Sent ❤️`.


### D83: High-Contrast 76% Target Caliper Line, UPI ID Contrast & Flat Zero-Glow Buttons
- **76% Caliper Indicator:** `.eligi-target-line` styled with Apple amber `#FF9500` / `#FF9F0A`, 3px width, protruding 3px vertically (`top: -3px; bottom: -3px`), and `box-shadow: 0 0 0 1.5px var(--bg-card)` cutout boundary. Guarantees 100% contrast against black/white bar fill and track.
- **UPI ID Contrast:** `bunkbuddy@aiims` text mapped to `var(--text)` (`#1D1D1F` in light mode, `#FFFFFF` in dark mode) with `font-weight: 700`.
- **Zero-Glow Flat Attendance Buttons:** Removed all glowing halos from Present (`#34C759` / `#30D158`) and Absent (`#FF3B30` / `#FF453A`) buttons via `box-shadow: none !important; filter: none !important;`.


### D84: Apple Blue 76% Target Marker, Apple Segmented Controls & Subject Export Suite
- **Practical & Support Contrast:** Practical attendance statistics restored to `var(--text)` and warnings to `#FF9500` / `#FF9F0A`. `SUPPORT / HELP →` updated to `#007AFF` / `#0A84FF`.
- **Subject PDF/Excel Export:** Integrated dedicated `.btn-subj-dl` pill buttons (`↓ PDF/Excel`) on each subject card with CSV blob generation and toast feedback.
- **Apple Segmented Controls:** Transformed Vacation Planner / Quick Bunk and Week / Month switchers into Apple iOS Inset Grouped segmented controls (elevated white pill in light, `#636366` in dark; zero orange).
- **Apple Blue 76% Target:** Updated 76% target caliper line and header text to `#007AFF` / `#0A84FF`, achieving unified visual harmony with the app's primary action palette.
- **Purged Boilerplate:** Removed all "Monthly Release • Verified 15 Oct 2026" and "Foundation Baseline" labels.


### D85: Centralized Past Attendance Architecture & Admin OCR Sync Pipeline
- **Scoped Downloads:** Purged download buttons from Home and Primary Subjects, establishing Past Attendance as the centralized hub for record management.
- **Removed Outer Button:** Deleted legacy `#btnDownloadAttendance` full-width button outside monthly cards.
- **Admin OCR Synchronization:** Connected Admin Importer OCR publish action directly to Past Attendance, dynamically inserting verified monthly releases (`November 2026 (OCR RELEASE)`) with subject-level `[↓ PDF/Excel]` exports.

### D86: Theme-Adaptive Download Pills, Month Percentage Purge, Projection Badge Removal & Verdict Card Elimination
- **Theme-Adaptive `Download` Pill:** Replaced blue `[↓ PDF/Excel]` buttons with theme-adaptive white & black pills labeled strictly `Download` with no icon, SVG, or emoji. Styled as `#FFFFFF` pill with `#000000` text in light mode, and `#2C2C2E` pill with `#FFFFFF` text in dark mode.
- **Month Percentage Purge:** Completely removed `<span class="month-pct">` from month accordion headers (`October 2026`, `September 2026`, `August 2026`, and dynamic `November 2026`), keeping headers focused strictly on month and year.
- **Subject Projection Badges Purge:** Removed all `<span class="badge">Safe</span>` and `<span class="badge">Below 76%</span>` markings from `#simSubjectsList` (Anatomy, Physiology, Biochemistry, CFM) and removed ` • Below 76%` from the Quick Bunk stepper subtitle, relying on clean Apple Activity complication rings.
- **Verdict Card Removal:** Permanently removed `<section class="verdict-card" id="simVerdictCard">` ("Safe to take leave" block) from the Simulator page, and safeguarded JavaScript calls in `updateVerdictUI()` with null checks and optional chaining.

### D87: Apple Calendar Transformation, Companion Bubble Decoupling, Past Month Accordion Fix & Apple HIG Admin Upload Suite
- **Companion Message Bubble Decoupled:** Repositioned `.companion-bubble` directly below the circular companion avatar (`top: calc(100% + 8px); right: 0; z-index: 100;`) with a callout arrow notch, ensuring zero collision with the notification bell button and its red badge `4`.
- **Apple iOS Calendar Design:** Transformed calendar into authentic Apple iOS Calendar styling: unpadded SF Pro integers (`1`, `2`, `3` ... `30`), 36px circular touch targets, solid Apple Blue filled circle on selected date with pure white text and soft blue glow, color-coded event indicator dots (green for present, red for absent), and 32px circular chevron buttons.
- **Past Month Accordion Fix:** Removed duplicate click listener on `.month-acc-trigger`, preserving centralized event delegation on `#attPastList`. September and August now expand cleanly on first click.
- **Prominent Admin Upload Action:** Added elevated Apple Blue `Upload Attendance (PDF/Excel)` button to the top of the Admin Console and secondary upload button in the Students subpanel, both routing to the AI OCR Importer.
- **Admin HIG Redesign & Badge Contrast:** Fixed AI OCR dropzone icon color to Apple Blue `#007AFF` with `Choose File from Device` button; replaced empty orange boxes in dispute cards with filled Apple semantic pills (`Open` = `#007AFF`, `In Progress` = `#FF9500`, `Draft` = `#8E8E93`, `Resolve ✓` = `#34C759`); updated `Upcoming Exam Dates`, `.admin-badge`, and `.check-badge` to high-contrast Apple pills.

### D88: RLS Acronym Removal, Recommended Leave Windows Purge & Full Form Control / Admin Pill Contrast Restoration
- **RLS Text Removal:** Completely removed `<span class="admin-badge" style="font-size:9px;">RLS LOCKED</span>` from `#batchLockedBanner`. Changed lock icon SVG style from `var(--orange-text)` to `var(--text-muted)`. Removed all user-facing "via RLS" and "RLS active" phrases in JavaScript toasts.
- **Recommended Leave Windows Purged:** Completely removed the `Recommended Leave Windows` accordion (`#simSuggestTrigger`, `#simSuggestList`) from the Simulator DOM, ensuring no safe leave recommendations remain.
- **Apple HIG Form Control & Select Option Theming:** Declared explicit `color-scheme: light` in `:root` and `color-scheme: dark` in `[data-theme="dark"]`. Added explicit styling for `select option` (`#FFFFFF` bg with `#1D1D1F` text in light mode, and `#1C1C1E` bg with `#FFFFFF` text in dark mode), eliminating white-on-white dropdown popups across all OS and browsers.
- **Apple Admin Role Pill Button:** Re-architected `.admin-role-btn` to Apple HIG capsule styling (`border-radius: 980px`, `background: var(--bg-hover)`, `color: var(--text)`), highlighting with Apple Blue (`#007AFF` / `#0A84FF`) on hover, focus, and active states. Guaranteed 100% visible text at all times (never an empty orange outline).
- **Accessible Theme Variables:** Redefined `--orange-text: #D97706` in light mode and `#FF9F0A` in dark mode. Styled solid orange warning badges with explicit white/black text rules. Updated `#simUserRoleSelect`, privacy/terms links, and subtab buttons to `var(--text)`.

### D89: GlassyUI Component Ecosystem (@glassyui/glass-select, @glassyui/glass-segmented-control, @glassyui/glass-toast, @glassyui/glass-skeleton)
- **Glass Select (@glassyui/glass-select):** Upgraded all select dropdowns (`#simFlowSelect`, `#simUserRoleSelect`, `#fbCategory`, `#obDobDay/Month/Year`, `#newAdminRoleSelect`, `#adminEditSubjSelect`) with `backdrop-filter: blur(16px) saturate(180%)`, translucent glass background, subtle ambient refraction borders (`inset 0 1px 0 rgba(255,255,255,0.85)`), and custom SVG chevron down-arrows.
- **Glass Segmented Control (@glassyui/glass-segmented-control):** Transformed all segmented controls (Calendar Week/Month, Simulator Vacation/Quick, Profile/Onboarding Theme & Time Format, Admin Cohort Navigation, Feedback filter chips) into recessed frosted glass tracks with elevated sliding glass active pills (`backdrop-filter: blur(12px)`, inset specular highlight reflection, spring transitions `cubic-bezier(0.34, 1.4, 0.64, 1)`).
- **Glass Toast (@glassyui/glass-toast):** Rebuilt `#undoToast` into a floating frosted glass capsule with `backdrop-filter: blur(24px) saturate(200%)`, glowing luminous blue status dot (`.glass-toast-dot`), multi-layer elevation shadow, and frosted glass action button (`.glass-toast-action.toast-undo`).
- **Glass Skeleton (@glassyui/glass-skeleton):** Implemented frosted glass shimmering placeholders with 8px backdrop blur and gradient sweep animation (`@keyframes glassSkeletonShimmer`). Integrated as a 550ms recalculation shimmer overlay (`#attVerifySkeleton`) on the attendance metric card when simulating baseline updates, and a 650ms scanning overlay (`#stagingSkeleton`) on the AI OCR Importer staging grid upon file upload or dropzone click.

### D90: 4-Tab / 5-Tab Admin Navigation Bar, Component Separation, 5-Option Feedback Glass Segmented Control & Clean Top Corner Batch Pill
- **4-Tab & 5-Tab Dynamic Navigation (`#adminTabNav`):** Built an authentic GlassyUI Glass Segmented Control navigation grid (`.admin-tab-nav.glass-segmented`). For **Batch Admin**, displays 4 equal tabs (`Upload`, `Schedule`, `Feedback`, `Students`) while `#subtabDonationsBtn` and `#adminCohortNav` are hidden with strict CSS specificity (`display: none !important;`). For **Super Admin**, toggles `.has-super` expanding to 5 equal columns (`Upload`, `Schedule`, `Feedback`, `Students`, `Donation`) and surfaces the 4-cohort switcher `#adminCohortNav`.
- **Component Separation by Tab:**
  - `Upload`: Directs to `#adminSubImporter` (AI OCR register importer, drag-and-drop zone, and Glass Skeleton staging grid).
  - `Schedule`: Directs to `#adminSubSchedule` (Upcoming Exam Dates and Lecture Swaps / Cancellation triage).
  - `Feedback`: Directs to `#adminSubFeedback` (Feedback issues triage with open count indicator).
  - `Students`: Directs to `#adminSubStudents` (Student Directory search & cards) and `#adminSubGroups` (Practicals & Clinical Postings Group Divider).
  - `Donation` (Super Admin only): Directs to `#adminSubDonations` (Home Footer Supporter Ticker manager) and `#adminSubAccess` (Super Admin Email Whitelist manager).
- **Feedback Glass Segmented Control (`#feedbackFilterBar`):** Formatted into a 5-column GlassyUI segmented control (`All`, `Open`, `In Progress`, `Draft`, `Resolved`), with real-time issue count badges, sliding active glass pill indicator, reactive filtering, and informative empty states.
- **Minimalist Top Corner Batch Pill (`#batchCornerPill`):** In Batch Admin mode, displays strictly the batch name (`1st Proff (2026)`) next to the header title with zero extra prefixes, banner clutter, or RLS labels. In Super Admin mode, `#batchCornerPill` is cleanly hidden as the Super Admin is provided with the full 4-cohort switcher.

### D91: Admin Bottom Liquid Glass Navigation Bar, Super Admin Glass Select Batch Switcher, Feedback Glass Select Filter & Streamlined AI OCR Copy
- **Admin Bottom Liquid Glass Navigation Bar (`#adminTabBar`):** Moved the 4/5 tab navigation bar to the bottom of the device screen, styled as a floating liquid glass capsule identical to the student `.tab-bar` (`backdrop-filter: blur(28px) saturate(210%)`, `border-radius: 980px`, white/dark borders, inset specular highlights, multi-layer elevation shadows). Batch Admin renders 4 tabs (`Upload`, `Schedule`, `Feedback`, `Students`), while Super Admin expands via `.has-super` to 5 tabs (`Upload`, `Schedule`, `Feedback`, `Students`, `Donation`). Added `padding-bottom: 86px;` to `#adminScreen`.
- **Super Admin Glass Select Batch Switcher (`#adminCohortSelect`):** Replaced the horizontal 4-button cohort bar with an authentic GlassyUI Glass Select dropdown (`.admin-cohort-select-wrap`) beside the header title for Super Admin, enabling on-the-fly switching between `1st Proff (2026)`, `2nd Proff (2025)`, `3rd Proff (2024)`, and `Final Proff (2023)`.
- **Purge of Batch Admin Text/Button:** Completely removed `#adminRoleBtn` from the top header. In Batch Admin mode, the header displays only the title and the clean batch name pill (`#batchCornerPill`: `1st Proff (2026)`), with zero extra text or button clutter.
- **Feedback Glass Select Filter (`#feedbackFilterSelect`):** Replaced the 5-button segmented control with a GlassyUI Glass Select dropdown (`All Feedback`, `Open`, `In Progress`, `Draft`, `Resolved`), ensuring smooth, responsive filtering with dynamic empty states.
- **Streamlined AI OCR Copy:** Purged repetitive, wordy paragraphs from the AI OCR card and dropzone, reducing it to crisp Apple HIG microcopy: `AI OCR Importer`, `Upload attendance register (PDF, XLSX, CSV).`, dropzone: `Upload Register`, `PDF, XLSX, CSV`, button: `Choose File`.
- **Full-Width Student Search Bar:** Removed redundant `[ Upload ]` button (`#btnStudentPanelUpload`), providing a distraction-free, 100% full-width search input.

### D92: Dynamic Navigation Label Expansion (management-bar.html), Ruixen UI NotificationsAlt & iOS Settings Inset Grouped Profile
- **Dynamic Navigation Label Expansion (`management-bar.html`):**
  - Integrated CSS Grid expansion logic (`.mb-label { display: grid; grid-template-columns: 0fr; transition: grid-template-columns .28s cubic-bezier(.3,.9,.3,1), margin .28s; } .mb-label span { overflow: hidden; white-space: nowrap; opacity: 0; transition: opacity .2s; }`) across both the Student bottom nav bar (`.tab-bar`) and Admin bottom nav bar (`#adminTabBar`).
  - Inactive tabs rest in a compact icon footprint (~38-40px). Active tabs (`.tab-item.active`) and hovered tabs (`.tab-item:hover`) smoothly expand their text label (`grid-template-columns: 1fr; margin-left: 6px;`) with a 0.28s cubic-bezier transition, fading in label typography seamlessly without layout jitter.
- **Ruixen UI Notifications Center (`NotificationsAlt`):**
  - Refactored `#notifModal` to match `@ruixen.ui/components/notifications-alt` styling: 24px rounded frosted card container, elevated header with category-tinted bell avatar, unread counter badge ("4 unread updates"), "Read all" quick action, and 4-option glass segmented control (`All`, `Academic`, `Wishes`, `Unread`).
  - Structured notification cards with category-tinted avatar boxes: Apple Blue for Batch Admin schedule alerts, Rose/Pink for Batchmate Birthday Wishes, and Mint Green for Academic Section reconciliations. Included glowing blue unread indicator dots, action buttons (`Say Thanks ❤️`, `View in Schedule →`), and a reassuring empty state ("All caught up!").
  - Extended JavaScript logic to support reactive filtering by unread status and category, "Read all" batch state clearance, and a "Clear all" action.
- **iOS Settings Inset Grouped Profile Screen (`Pasted image 20261116001042.png`):**
  - Re-architected `#profileScreen` to replicate Apple iOS Settings: left `<` back chevron and centered `Settings` title, student identity card (Vipul avatar, roll number 24082, 1st Proff MBBS, AIIMS Patna, "Edit" button).
  - Organized settings into uppercase grouped headers: `ACCOUNT` (`Profile ›`, `Addresses ›`, `Payment methods ›`), `PREFERENCES` (`Notifications ›` with unread badge, `Language English ›`, `Appearance` Glass Segmented Control, `Time Format` Glass Segmented Control, `Birthday Broadcast` iOS switch), and `SUPPORT` (`Help center ›`, `Privacy policy ›`, `Support BunkBuddy Donate ›`).
  - Preserved collapsible Community Donation card (`#communitySection`, UPI ID `bunkbuddy@aiims`, QR code, copy button), Student Feedback / Discrepancy Form (`#profileFeedbackCard`, `#profileFeedbackForm`), and Role Portal (`#profileAdminCard`).
  - Re-styled destructive action into a dedicated inset rounded card at the bottom with centered red `Delete account` button (`#btnOpenDeleteModal`), matching the reference image 1:1.

### D93: Upload Page Minimalist Glass Segmented Control (Attendance vs Schedule Mode)
- **Top Glass Segmented Control (`#uploadModeGroup`):**
  - Integrated the authentic GlassyUI Glass Segmented Control (`.theme-segmented.glass-segmented`) at the very top of the Admin Upload subpanel (`#adminSubImporter`).
  - Provides two clean pill options: `Attendance` and `Schedule`.
  - Recessed frosted glass track (`backdrop-filter: blur(12px)`), inset specular highlights, and spring transition sliding active pill.
- **Minimalist Microcopy:**
  - Removed all wordy text and institutional disclaimers from the upload suite.
  - Reduced labels to crisp Apple HIG microcopy:
    - Card header: `Attendance Register` / `PDF, XLSX, CSV` (or `Schedule Routine` / `PDF, XLSX, CSV`).
    - Dropzone: `Upload Attendance` / `PDF, XLSX, CSV` (or `Upload Schedule` / `Weekly Timetable`).
    - Grid header: `Staging Grid`.
- **Dynamic Mode Partitioning & Staging Rows:**
  - **Attendance Mode:** Staging review grid shows register rows (`Date`, `Subject`, `Faculty & Time`, `Confidence`, `Action`), interactive flagged row approval (`82% ⚠ Check` -> `98% Approved ✓`), and `Publish to Past Attendance (3 Rows Ready)`.
  - **Schedule Mode:** Staging review grid dynamically switches to routine rows (`Day`, `Subject`, `Timing & Hall`, `Status`, `Action`), showing Monday Physiology, Tuesday Anatomy, Wednesday Biochemistry, `All Sessions Ready ✓` badge, and `Publish to Batch Schedule (3 Sessions Ready)`.
- **Contextual AI OCR Simulation:**
  - Clicking the dropzone in Attendance mode simulates register OCR scanning and unlocks attendance publishing.
  - Clicking the dropzone in Schedule mode simulates timetable routine parsing and unlocks batch schedule publishing.


### D97: Admin Weekly Schedule Manager with OCR Sync, Class CRUD & Year-Adaptive Group Allocations
- **5-Tab & 6-Tab Liquid Glass Admin Navigation:** Added dedicated `"Group"` tab (`data-subtab="groups"`) between `Schedule` and `Feedback`. Batch Admin nav bar now features 5 tabs (`Upload`, `Schedule`, `Group`, `Feedback`, `Students`), while Super Admin nav bar features 6 tabs (including `Donation`), with Apple monochrome liquid glass aesthetics and zero blue.
- **Upload-to-Schedule Dynamic Sync:** Publishing attendance or schedule files from `#adminSubImporter` directly syncs the verified classes into `adminWeeklyScheduleStore` for November 2026, updating the Schedule Manager with `"● Nov 2026 Synced (3 Uploaded Sessions Ready)"`.
- **Admin Weekly Timetable with Full CRUD:** `#adminSubSchedule` features a 4-week liquid glass segmented control (`Week 1`, `Week 2`, `Week 3 ●`, `Week 4`), day-by-day timetable blocks (Monday through Saturday), individual class cards with time badges, subject names, venues, and faculty mentors, an interactive `+ Add Class` modal (`#adminClassModal`), inline class editing (`✎`), and instant class deletion (`✕`) with reactive UI re-rendering and toast feedback.
- **Year-Adaptive Group Page (`#adminSubGroups`):** Rebuilt as a standalone subpanel with an Apple liquid glass segmented control that dynamically adapts to each academic year:
  - **1st Year (2026):** `Practical` (Batches A–C) & `Early Clinical Exposure` (ECE Units 1–3).
  - **2nd Year (2025):** `Practical` (Morbid Anatomy, Pharmacology, Microbiology) & `Posting` (General Medicine, Surgery, Pediatrics, Community Health).
  - **3rd Year (2024) & Final Year (2023):** `Clinical Posting` (Major Specialities & Bedside Rounds) & `Elective Posting` (Research Block 1 & Critical Care/Radiology Block 2).
- **Interactive Batch Reallocation & Unit Creator:** Inline roll minimum/maximum controls allow instant student reallocation with live range updates, alongside a `+ Add Group` modal for dynamic posting creation.

### Decision D98 — Comprehensive Past Attendance Architecture (All Uploaded Attendance: Primary & Supplementary)
- **Problem Addressed:** The Past Attendance monthly archive historically only tracked 3 core primary subjects (Anatomy, Physiology, Biochemistry), failing to record supplementary postings (CFM / Community Medicine), medical bioethics (AETCOM), and clinical immersion (Early Clinical Exposure / ECE). Admin uploads were similarly restricted to primary subjects.
- **Architectural Solution:**
  1. **Unified Historical Data Store:** `pastAttendanceData` models all months (November 2026 [OCR Synced], October 2026, September 2026, August 2026) with all 6 subjects—3 Primary and 3 Supplementary.
  2. **Subtle Category Badging:** Every subject card displays an Apple monochrome category pill (`Primary` or `Supplementary`) with customized component grid layouts (Theory + Practical, Theory + Posting, or Single-Column Clinical / Bioethics).
  3. **Interactive Filter Segmented Control:** Top of Past Attendance features a 3-way liquid glass switcher (`All Subjects (6)` | `Primary (3)` | `Supplementary (3)`).
  4. **Multi-Subject Admin Staging & Dynamic Ingestion:** `#adminSubImporter` stages 5 rows covering both primary and supplementary curriculum; publishing incorporates all records directly into November 2026 in `pastAttendanceData` and re-renders with `OCR SYNCED` badge.
  5. **Universal Subject Export:** Centralized `.btn-subj-dl` handles CSV and PDF exports for any subject component with proper categorization.

### Decision D99 — Apple iOS Liquid Glass White & Black Action Buttons (Purge of Blue #007AFF)
- **Problem Addressed:** As seen in user feedback screenshots, modal action buttons (`Confirm`/`Dispute` in Attendance Updated and `Wish`/`Dismiss` in Birthday Popup) were hardcoded to `#007AFF` blue, creating jarring contrast breaks with the iOS liquid glass aesthetic.
- **Architectural Solution:**
  1. **Dark Mode Actions:** Primary buttons (`Confirm`, `Wish`, `.btn-confirm`) render in solid Apple pure white (`#FFFFFF`) with pure black text (`#000000`), inset specular highlight, and 20px liquid blur. Secondary buttons (`Dispute`, `Dismiss`, `.btn-dispute`) render in translucent dark frosted glass (`rgba(255, 255, 255, 0.1)`) with pure white text.
  2. **Light Mode Actions:** Primary buttons render in solid pure black (`#000000`) with pure white text (`#FFFFFF`). Secondary buttons render in subtle frosted glass (`rgba(0, 0, 0, 0.05)`) with pure black text.
  3. **Universal Removal of Blue:** All overrides forcing `#007AFF` on `.btn-confirm`, `.preview-btn.primary`, and `#btnPublishStaged` were completely removed.

### Decision D100 — Apple iOS Liquid Glass White Buttons for Group & Admin Action Controls (Purge of Orange `.btn-update-range`)
- **Problem Addressed:** In the Admin Group divider tab (`#adminSubGroups`), group card action buttons (`Update Roll Range`, `.btn-update-range`) had a solid bright orange background (`var(--orange)`) with illegible low-contrast text in Light Mode as captured in user screenshot `media_1794852622502_a9cc7a79.png`.
- **Architectural Solution:**
  1. **Liquid Glass White Styling:** Updated `.btn-update-range` in both Light and Dark modes to an authentic Apple iOS Liquid Glass White button (`background: #FFFFFF !important; color: #000000 !important;`) with crisp border (`1px solid rgba(0, 0, 0, 0.14)` in Light Mode, `1px solid rgba(255, 255, 255, 0.4)` in Dark Mode), subtle drop shadow (`0 1px 3px rgba(0, 0, 0, 0.08)`), top specular highlight (`inset 0 1px 0 rgba(255, 255, 255, 0.95)`), SF Pro typography (`font-weight: 600; letter-spacing: -0.01em`), and 16px backdrop blur.
  2. **Tactile Press Physics:** Added iOS tap feedback (`:active { transform: scale(0.98); opacity: 0.9; }`) and subtle hover elevation (`:hover { background: #F8F9FA; transform: scale(1.005); }`).
  3. **Zero Orange Across Admin Actions:** Eliminated orange backgrounds from `.btn-update-range`, `#btnApproveAdminEmail`, and `#btnApproveFlagged`.
  4. **Perfect Contrast Ratio:** Achieved a maximum 21:1 WCAG AAA contrast ratio with pure black text on pure white liquid glass.

### Decision D101: Comprehensive Apple iOS Alignment (Profile, Monochrome Nav & Rings, Simulator Trigger, Schedule Cloner & Week 5)
- **Profile Redesign:** Cancel button placed to the left of Save Changes; Edit text replaced with pencil SVG icon only; separate lines for Roll Number and Cohort; AIIMS Patna mention removed; Account section deleted.
- **Monochrome Bottom Nav:** Active tab text ("Home") and SVG icon rendered in 100% monochrome (pure black `#000000` in light mode, pure white `#FFFFFF` in dark mode, zero blue).
- **Settings iOS Toggles:** Visible, interactive `.apple-switch` controls for Notifications and Birthday Broadcast with haptics and toast feedback; Language chevron '>' removed.
- **Notifications Popover:** Sharp high-contrast typography, monochrome unread indicator, neutral frosted glass card borders, 'Say Thanks ❤️' removed.
- **Calendar Swipable Strip & Monochrome Rings:** Full 30-day horizontally scrollable week strip with circular SVG day rings filled in pure white (dark mode) / black (light mode), zero orange.
- **Simulator Bunk Impact Trigger:** Added 'Simulate Bunk Impact' button between steppers and projections; projections update exclusively when button is clicked.
- **Feedback Form Styling:** Purged glowing blue outline from category dropdown and glowing orange from description textarea; replaced with neutral monochrome glass focus rings.
- **Admin Schedule Cloner:** Added 3rd segmented option in Upload subpanel for Gemini OCR pattern recognition (98.6% match across multi-department routines) with one-click cloning into active batch schedule.
- **Admin Week 5 & Chronological Multi-Dept Sort:** Added Week 5 (partial week Nov 29-30) across all cohorts, displayed date with day name (`Monday • Nov 16`, `Monday • Nov 30`), and enforced strict chronological sorting by start time slot across all medical departments.
- **Button Cleanliness:** Purged duplicate '+' signs from all action buttons.


### Decision D102: Light Mode Streak Celebration Modal Contrast & Profile Gmail ID Display
- **Context & User Request:**
  1. In white theme (Light Mode), keep the streak celebration modal button colour white (`#FFFFFF`) for contrast against the dark card, and do the same with the `✕` close button (make it white).
  2. In the Profile section, below the batch name (`1st Proff MBBS (2026)`), display the student's actual Gmail address with strict constraint: do NOT write `email: abcdefghi@gmail.com`, just write `vipul.mbbs24@gmail.com`.
- **Implementation & Architectural Guarantee:**
  1. **Celebration Modal Contrast:** Removed `#btnCelebrationDone` from `.btn-primary` selector that forced it to `#000000` in Light Mode. Added class `.btn-celebration-primary` with `background: #FFFFFF !important; color: #000000 !important; font-weight: 700;` and iOS liquid glass drop shadow / top highlight, ensuring pure white contrast against the dark `#18181B` modal card in both Light and Dark modes. Styled `#celebrationModalClose` with `color: #FFFFFF !important; background: rgba(255, 255, 255, 0.16) !important; border: 1px solid rgba(255, 255, 255, 0.28) !important; border-radius: 50%; width: 32px; height: 32px;`.
  2. **Profile Gmail ID Integration:** Directly beneath `#profileCohortDisplay` (`1st Proff MBBS (2026)`), added `<div style="font-size:12px;color:var(--muted);margin-top:1px;" id="profileEmailDisplay">vipul.mbbs24@gmail.com</div>` (with zero "email:" prefix). In `#editProfileSection`, added editable `editProfileEmailInput` field allowing students to update their Gmail address, synced through `btnSaveProfileInfo` event listener.


### Decision D103: Admin Compact Student List Rows & Batch Exchanger (Year-Back 3-Tier Governance)
- **Context & User Request:**
  1. In all admin consoles (Batch Admin & Super Admin), in the Students page, add a 'Batch Exchanger' button where a batch admin can request Super Admin to switch a student's batch who has a year back; upon Super Admin approval, the request routes to the receiving batch admin currently teaching the student; upon acceptance, the student permanently joins that batch.
  2. Redesign the student section: keep students in compact list rows with right-aligned edit SVG pencil icon opening a unified modal with segmented control ('Edit Attendance' and 'Reset / Unlink Email'), eliminating bulky card action buttons and fitting far more students in the same viewport.
- **Implementation & Architectural Guarantee:**
  1. **Compact Student List Row:** Refactored `#adminStudentsList` from bulky 120px-tall cards into compact 44px `.student-list-row` items displaying Name, Status Badges (`MISMATCH`, `YEAR-BACK`), attendance percentage, and `Roll No • Email`. Replaced bulky bottom buttons with a sleek right-aligned pencil SVG button (`.btn-student-edit-action`).
  2. **Unified Student Action Modal (`#studentManageModal`):** Opening via the pencil SVG provides an Apple liquid glass segmented switcher: Tab 1 (`Edit Attendance`) allows adjusting attended/total sessions and audit reason; Tab 2 (`Reset / Unlink Email`) enables editing linked email or executing full device unlink & session reset.
  3. **Batch Exchanger System (`#btnOpenBatchExchanger` & `#batchExchangerModal`):** Added a dedicated toolbar button with live pending counter badge. Modal features an active requests panel displaying visual 3-tier timeline (`1. Requested ➔ 2. Super Admin Authorization ➔ 3. Receiving Batch Acceptance`) and a form to submit new year-back transfers with NMC-compliant detention reasons (`Failed University Exam`, `Attendance <75% Shortage`, etc.).
  4. **Permanent Roster Migration:** When the receiving batch admin accepts, the student is permanently moved across cohorts in `adminStudentsData`, flagged with `isYearBack: true`, and immediately rendered in their new batch directory.


### Decision D104: Schedule Auto-Centering (2 Days Left, 2 Days Right), Simulator Bunk Button Isolation & Admin Importer 3-Way Segmented Control
- **Context & User Request:**
  1. In the swipeable horizontal schedule section, by default keep the current date in the center, with the previous 2 days on the left and next 2 days on the right.
  2. Remove the 'Simulate Bunk Impact' button from the Vacation Planner view and keep it strictly in the Quick Bunk section.
  3. Fix the Admin Importer segmented control where the 3rd section ('Schedule Cloner') was missing, ensuring all 3 modes appear.
- **Implementation & Architectural Guarantee:**
  1. **Schedule Auto-Centering (2 Left, 2 Right):** Refactored .cal-day-pill CSS to lex: 0 0 calc((100% - 32px) / 5); min-width: 52px; max-width: 68px; scroll-snap-align: center; so exactly 5 date capsules span the calendar strip viewport. Implemented centerCurrentDateInCalendar() using 	argetPill.offsetLeft - (strip.clientWidth / 2) + (targetPill.clientWidth / 2) to smoothly scroll .cal-strip on load and tab navigation (switchTab('schedule')), positioning Day 12 in the center, Day 10 & 11 to the left, and Day 13 & 14 to the right.
  2. **Simulator Bunk Button Isolation:** Relocated #btnRunQuickSim ('Simulate Bunk Impact') strictly inside #quickBunkSection. In Vacation Planner (#vacationSection), only #btnRunSim ('Simulate Leave Impact') is visible, while #btnRunQuickSim is completely hidden alongside its parent section via .sim-card.hidden { display: none !important; }.
  3. **Admin Importer 3-Way Segmented Control:** Updated #uploadModeGroup to a 3-column CSS grid (grid-template-columns: 1fr 1fr 1fr) with buttons for Attendance, Schedule, and Schedule Cloner (#btnUploadModeCloner), fully wired to setUploadMode('cloner') and Gemini OCR pattern extraction engine.
  4. **Multi-Target Synchronization:** Synchronized across scratch/clean_built_preview.html, home-preview.html, scratch/home-preview.html, and daemon directory with 0 tag balance errors and 0 syntax warnings.


### Decision D105: Monochromatic Theme-Accordant Notification Badges (Black & White, Zero Red) & Fixed/Non-Editable Email Identity
- **Context & User Request:**
  1. The user requested: *"email should be noneditable/fixed ..and notification number should not be red it should be black and white for theme accordance,, for cleanr ui."*
  2. Attached `media_1794896908837_df77eba8.png` showing the red notification badge `4` on the bell button.
- **Implementation & Architectural Guarantee:**
  1. **Monochromatic Notification Badges (Monochrome Theme Accordance):**
     - Replaced legacy red background (`#DC2626`) on `.notif-badge-pill`, `.tab-badge`, `.admin-tab-badge`, and `#fbOpenCountBadge` with Apple liquid glass monochrome styling:
       - **Light Mode:** Pure black (`#000000 !important`) with pure white numbers (`#FFFFFF !important`) and `2px solid var(--bg)` border.
       - **Dark Mode:** Pure white (`#FFFFFF !important`) with pure black numbers (`#000000 !important`) and subtle ambient shadow.
     - Stripped all harsh red badge artifacts from headers, navigation tabs, and profile settings for a clean, distraction-free aesthetic.
  2. **Fixed / Non-Editable Email Identity:**
     - In `#editProfileSection`, updated `#editProfileEmailInput` to be permanently non-editable (`readonly tabindex="-1"`), with disabled/not-allowed cursor, subtle background tint, a `🔒 Fixed` status indicator, and helper text explaining Google Workspace linkage.
     - In Admin Console (`#studentManageModal`), locked `#modalEditEmailInput` with `readonly tabindex="-1"` and `cursor: not-allowed` to preserve institutional identity integrity and prevent accidental manual email overwrites.
  3. **Multi-Target Synchronization:**
     - Synchronized across `scratch/clean_built_preview.html`, `home-preview.html`, `scratch/home-preview.html`, and daemon directory with 0 tag balance errors and 0 syntax warnings.


---

## 33. Recent Architectural & Layout Additions (Decisions D106–D109)

### Decision D106 & D107: Mobile Shell Height Fix & Horizontal Swipeable Week Strip
- **Container Architecture:** Fixed `.phone` to `844px; max-height: calc(100vh - 48px); min-height: 680px; position: relative; overflow: hidden;` with `body { min-height: 100%; overflow-y: auto; }`.
- **Card Compression Prevention:** All direct children of `.screen`, `#adminScreen`, and `.admin-subpanel` enforce `flex-shrink: 0 !important;` to ensure internal cards never collapse.
- **Horizontal Swipeable Track:** `.cal-week-wrap` uses `overflow-x: auto; scrollbar-width: none;` and `.cal-strip` uses `display: flex !important; flex-direction: row !important; flex-wrap: nowrap !important; width: max-content !important; gap: 8px !important;`.
- **Auto-Centering Formula:** `centerCurrentDateInCalendar()` calculates `scrollPos = targetPill.offsetLeft - (wrapWidth / 2) + (targetPill.offsetWidth / 2)` to auto-center `THU 12` with two flanking days on each side.

### Decision D108: Complete Purge of Unwanted Color Accents (Zero Blue, Zero Orange, Zero Red)
- **Confirm / Dispute Actions:** Purged `#007AFF`. `.btn-confirm` is styled in high-contrast monochrome (`#000000` background in light theme, `#FFFFFF` in dark theme). `.btn-dispute` is styled in secondary frosted glass.
- **Admin Action Buttons:** `.btn-update-range` and `#btnPublishStaged` purged of `var(--orange)` and `#007AFF`; styled with high-contrast monochrome tokens.
- **Notification Badges:** `.notif-badge-pill` and all header counter badges purged of red (`#FF3B30`); styled with pure black background and white text in light theme, and pure white background and black text in dark theme.
- **Streak Celebration Button:** `#btnCelebrationDone` enforces `#FFFFFF` background with `#000000` text for maximum pop on dark celebration backdrop.

### Decision D109: High-Contrast Selected Date Pill & Profile Appearance Alignment
- **Selected Date Pill (`THU 12`):** Elevated pure white card (`background: #FFFFFF !important;`) with black text (`#000000 !important;`), black SVG attendance stroke, and an elevated iOS shadow (`box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08) !important;`).
- **Profile Appearance Control:** Removed `flex-wrap: wrap;` from `.settings-row`; set `flex-wrap: nowrap` with `justify-content: space-between`. The segmented control `[System | Light | Dark]` is aligned flush on the right side of the row alongside `[Moon] Appearance`.
