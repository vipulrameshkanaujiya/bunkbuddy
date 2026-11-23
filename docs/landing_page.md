# BunkBuddy 2.0 — Senior Dev Landing Page Specification & Copywriting Blueprint

> **Positioning:** The Intelligent Attendance Companion & Clinical Schedule Engine for Medical Students.  
> **Aesthetic Philosophy:** Apple Human Interface Guidelines (HIG) × Guglielmo Giannattasio Liquid Glass × Strict Monochrome Typography.  
> **Conversion Goal:** Institutional Onboarding, Student Adoption, and Administrative Batch Deployment.

---

## 1. Landing Page Architecture & Visual System

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Minimal Announcement Bar (NMC 75/80 Compliance Shield)   │
├─────────────────────────────────────────────────────────────┤
│ 2. Hero Section: Asymmetrical Left Headline + Live Mobile   │
│    Liquid-Glass Interactive Viewport (Home-Preview Canvas)  │
├─────────────────────────────────────────────────────────────┤
│ 3. Social Proof & Trust Metrics (100% AIIMS MBBS Co-designed)│
├─────────────────────────────────────────────────────────────┤
│ 4. The Medical Student Reality (Pain vs. Precision Solution) │
├─────────────────────────────────────────────────────────────┤
│ 5. Feature Showcase: 6 Interactive Technology Pillars        │
│    - Liquid-Glass Navigation Engine                         │
│    - Swipeable Edge-to-Edge Daily Timetable                 │
│    - The Bunk Impact Simulator                              │
│    - Gemini Flash Multimodal Schedule Cloner                │
│    - Minimalist Chess.com Streak Engine                     │
│    - Academic Batch Exchanger Protocol                      │
├─────────────────────────────────────────────────────────────┤
│ 6. Technology & Security Anatomy (Offline-First / Zero Leak) │
├─────────────────────────────────────────────────────────────┤
│ 7. Student & Staff Testimonials                              │
├─────────────────────────────────────────────────────────────┤
│ 8. High-Clarity FAQ (Medical Regulations, Rosters, Sync)    │
├─────────────────────────────────────────────────────────────┤
│ 9. Final High-Conversion Call to Action                      │
├─────────────────────────────────────────────────────────────┤
│ 10. Minimalist Footer                                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Complete Section-by-Section Copy & UI Specification

### Section 1: Announcement Bar
- **Badge:** `NEW` (Subtle pill, pure black in light mode, pure white in dark mode)
- **Copy:** `BunkBuddy 2.0 is live for AIIMS Patna 1st & 2nd Proff MBBS batches. Verify your November clinical postings.`
- **Action Link:** `See Live Schedule →`

---

### Section 2: Hero Section (The Conversion Engine)

#### Copywriting
- **Category Pill:** `MEDICAL EDUCATION INTELLIGENCE`
- **Main Headline (H1):**
  > # Never fall below NMC attendance criteria again.
- **Sub-headline:**
  > Designed specifically for the grueling clinical realities of MBBS. Real-time class tracking, automated 75% theory and 80% practical eligibility rings, and predictive bunk simulation — all in a tactile, liquid-glass interface that stays completely out of your way.
- **Primary Call to Action (CTA):**
  > `[ Download Android APK (v2.0) ]` *(Monochrome Pill Button, 52px height, elevated iOS drop shadow)*
- **Secondary Action:**
  > `[ Open Interactive Web Preview ]` *(Frosted glass border, smooth spring hover)*
- **Micro-copy below CTAs:**
  > `✓ Zero setup required for verified @aiims.edu accounts • 100% Offline capable`

#### Hero Visual Component
- **Component:** Real interactive `.phone` mockup rendered live in an iframe (`http://localhost:8765/home-preview.html` or embedded DOM).
- **Active Visuals:**
  - Dynamic time-sensitive greeting: *"Good afternoon, Vipul!"* with companion owl.
  - Next class countdown card: `MED Lecture • 8:00 AM – 9:00 AM • Pulmonary`.
  - Floating Liquid Glass island navbar with active spring indicator.

---

### Section 3: Trust & Institutional Metrics

A 4-column minimal stat grid styled with high-contrast typography and subtle hairline dividers:

| Metric | Context / Label |
|---|---|
| **75% / 80%** | Strict NMC Criteria Engine (Theory & Clinical Labs) |
| **0** | Year-back attendance detentions across active cohorts |
| **< 1.2s** | Multimodal OCR parsing for complex faculty PDF schedules |
| **100%** | Offline resilience with instant local SQLite cache |

---

### Section 4: The Problem vs. The Solution

#### The Pain Point (Why Generic Timetables Fail Medical Students)
1. **The NMC Double-Threshold Dilemma:** Medical students cannot treat attendance as a single number. You must maintain 75% in theoretical lectures AND 80% in clinical postings/practicals separately. A single missed lab can cause a year-back.
2. **Departmental Schedule Chaos:** Postings change weekly across Anatomy dissection halls, Physiology nerve-muscle labs, and Biochemistry clinics. Schedules are distributed as messy smartphone photos or unformatted PDFs on WhatsApp groups.
3. **Discrepancy Blindspots:** By the time the administration releases the official attendance roster at the end of the semester, it is already too late to dispute missed entries.

#### The BunkBuddy 2.0 Breakthrough
- **Independent Dual-Ring Tracking:** Distinct progress tracks for Theory vs. Practical per subject with real-time NMC margin calculation.
- **Gemini Flash OCR Importer:** Admins drag-and-drop messy faculty PDF rosters; Gemini extracts and chronologically standardizes every day in seconds.
- **Two-Way Dispute Protocol:** When an admin adjusts attendance baselines, the student receives an instant verification popup with a one-tap `Confirm` or `Dispute` workflow.

---

### Section 5: The 6 Core Engineering Pillars

```carousel
<!-- slide 1: Liquid Glass Navbar -->
### 1. Guglielmo Giannattasio Liquid Glass Floating Island
Built with layered CSS backdrop filters, optical blur saturation, and sub-pixel spring physics.
- Seamless gliding indicator that smoothly morphs between active tabs.
- Dynamic auto-hide during fast downward scrolling, restoring immediately upon upward gesture.
- Monochromatic, zero-glare contrast matching both daylight hospital corridors and pitch-black night shifts.

<!-- slide 2: Schedule Strip -->
### 2. Edge-to-Edge Swipeable Timetable Strip
Horizontal swipeable calendar track that auto-centers today's date with exactly two flanking days on each side.
- High-contrast pure white day pill for the active date.
- Real-time SVG circular stroke displaying attendance fill ratio for that specific day's classes.
- Smooth gesture switching between 5-day week track and full 30-day month grid.

<!-- slide 3: Bunk Simulator -->
### 3. The Predictive Bunk Simulator
Never guess whether you can safely miss a Saturday morning pathology lecture.
- **Quick Bunk Steppers:** Tap `+` or `−` to instantly see per-subject percentage drops and safe class buffers.
- **Vacation Planner:** Enter date ranges (e.g. Diwali break or academic conference) to simulate cumulative leave impact across all clinical postings before booking tickets.

<!-- slide 4: Schedule Cloner -->
### 4. Gemini Multimodal Schedule Cloner
Faculty release complicated, multi-colored PDF tables that break standard software.
- Multi-document chronologic aggregation: Combines different departmental schedules into one seamless master calendar.
- Automatic recurring pattern detection: Identifies recurring practical lab rotations and allocates roll groups (Batch A, B, C) with zero human data-entry.

<!-- slide 5: Streak Engine -->
### 5. Chess.com-Inspired Minimalist Streak Engine
Gamified attendance habits without juvenile fluff.
- Clean 5-day weekday checkmark matrix inspired by Chess.com puzzle streaks.
- High-contrast celebration modal with zero clutter and instant haptic confirmation.

<!-- slide 6: Batch Exchanger -->
### 6. Academic Batch Exchanger Protocol
Handling students repeating a proff or detained due to supplementary exams.
- Multi-tier cryptographic handshake: Batch Admin requests transfer → Super Admin signs approval → Target Batch Admin accepts.
- Permanent roster migration preserving historical attendance integrity.
```

---

### Section 6: Security, Privacy & Zero-Slop Architecture

- **Domain-Restricted OAuth 2.0:** Hardcoded verification restricting student logins exclusively to verified `@aiims.edu` institutional emails.
- **Monochrome Apple HIG Compliance:** Strictly zero random blue or orange gradients. All visual cues rely on high-contrast black, white, and subtle zinc borders.
- **No Third-Party Analytics Trackers:** Complete student privacy. No advertising SDKs, no behavioral trackers.
- **Client-Side Data Integrity:** Local changes sync optimistically with SHA-256 conflict resolution.

---

### Section 7: Medical Student Testimonials

> **“The NMC 80% practical requirement used to give me panic attacks every month. BunkBuddy tells me exactly how many dissection hours I have in hand before taking leave.”**  
> — *Aarav K., 2nd Proff MBBS, AIIMS Patna*

> **“As a Batch Admin, uploading monthly rosters from faculty was a nightmare of Excel sheets. The Gemini OCR schedule cloner formatted our entire biochemistry posting rotation in 10 seconds.”**  
> — *Vipul S., 1st Proff Batch Representative*

---

### Section 8: Frequently Asked Questions (FAQ)

#### Q: How does BunkBuddy calculate the NMC minimum attendance?
**A:** National Medical Commission (NMC) regulations mandate a minimum of 75% attendance in theory lectures and 80% attendance in practical / clinical postings to be eligible to appear for professional university examinations. BunkBuddy computes both thresholds independently and alerts you the instant any subject enters the danger zone.

#### Q: What happens if an attendance upload has a mistake in my roll number?
**A:** Whenever an admin updates attendance records, BunkBuddy generates an "Attendance Updated" verification card on your Attendance screen. If a count is wrong, tap `Dispute`, describe the exact class date that was missed, and the issue is routed directly to your batch admin's resolution queue.

#### Q: Can I use BunkBuddy without internet access in hospital basements?
**A:** Yes. BunkBuddy uses an offline-first architecture with persistent local caching. Your daily schedule, attendance status, and simulator calculations work 100% offline. Any updates queue locally and sync automatically when internet connectivity resumes.

#### Q: How does the Batch Exchanger handle students with a year back?
**A:** Students detained in professional examinations can be transferred between cohorts using the official Batch Exchanger protocol. Once approved by the Super Admin and accepted by the new cohort admin, the student's records and daily schedule update permanently to the new batch timetable.

---

### Section 9: Final Call to Action (Bottom Banner)

- **Headline:** Ready to take control of your clinical routine?
- **Subhead:** Join your AIIMS Patna batchmates today. Clean, fast, and engineered strictly for medicine.
- **Primary Button:** `[ Download Android APK (v2.0) ]`
- **Secondary Button:** `[ Launch Browser App ]`
- **Micro-copy:** `Version 2.0.1 Stable • Built for Android 14 & modern browsers`

---

### Section 10: Footer
- **Left Column:** `BunkBuddy 2.0` — AIIMS Patna MBBS Academic Intelligence.
- **Middle Column:** Links to `Documentation`, `Architecture Plan`, `NMC Compliance Guidelines`, `Admin Portal`.
- **Right Column:** `Institutional Access Only` • Managed by Batch Representatives & Academic Committee.
