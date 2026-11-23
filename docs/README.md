# BunkBuddy 2.0 — Master Documentation Index

> **Project:** BunkBuddy 2.0 — AIIMS Patna MBBS Academic Intelligence & Clinical Attendance Companion  
> **Final Exported Prototype:** [`export/index.html`](../export/index.html) | [`home-preview.html`](../home-preview.html) (632KB Standalone HTML/CSS/JS Prototype)  
> **Portable Release Archive:** [`bunkbuddy-2.0-export.zip`](../bunkbuddy-2.0-export.zip)  
> **Version:** 2.0.1 Release Candidate  

Welcome to the official technical documentation for BunkBuddy 2.0. This folder contains the comprehensive architectural blueprints, design systems, production implementation roadmaps, enterprise security threat models, and historical decision ledgers developed throughout the project.

---

## 📦 Export Package

The complete standalone web application has been exported to the [`export/`](../export/) directory and packed into [`bunkbuddy-2.0-export.zip`](../bunkbuddy-2.0-export.zip):
- `export/index.html`: Production-ready, standalone, self-contained single-page web app (ready to deploy on Cloudflare Pages, Netlify, Vercel, or serve as Capacitor web asset directory).
- `export/home-preview.html`: Exact prototype replica with internal links and embedded preview controls.
- `export/companion/`: All SVG and PNG assets for the interactive owl companion (`idle.png`, `success.png`, `alert.png`).
- `export/manifest.webmanifest`: Progressive Web App (PWA) manifest configuration.

---

## 📚 Documentation Catalog

| Document | Purpose & Scope | Target Audience |
|---|---|---|
| [**`phase_wise_app_build_and_security_plan.md`**](./phase_wise_app_build_and_security_plan.md) | **Phase-Wise Application Build & Enterprise Security Verification Plan**<br>Comprehensive 6-phase engineering plan covering STRIDE threat modeling, Android Keystore & R8 obfuscation, modular frontend decoupling, PostgreSQL Row-Level Security (RLS), Google OAuth domain lock (`@aiims.edu`), ClamAV payload scanning, SAST/DAST penetration testing, and Play Store release. | Tech Leads, Security Auditors, DevOps |
| [**`plan.md`**](./plan.md) | **Production Mobile App & Android APK Build Blueprint**<br>Step-by-step technical guide to turning `home-preview.html` into a native Android APK and iOS application using Capacitor 6, including Keystore generation, Gradle configuration, native permissions, backend Supabase schema, and Play Store release. | Mobile Engineers, DevOps |
| [**`coding review rules.md`**](./coding%20review%20rules.md) | **Senior Developer AI Code Review Rules & Tooling Guide**<br>The 7 golden rules for reviewing AI-generated code (Zero-Trust, Karpathy surgical precision, hallucination checks, edge-case stress testing, security leaks) with complete CLI tool installation guides (Biome, Knip, Semgrep, Gitleaks, Stryker, Delta). | All Developers, Reviewers, Leads |
| [**`walkthrough.md`**](./walkthrough.md) | **Complete Chat & Architectural Walkthrough (Decisions D1–D109)**<br>Exhaustive chronicle of every feature built, reviewed, audited, and verified across all phases of development. Contains visual verification evidence, test criteria, and design justifications. | Core Team, Engineering Leads, Reviewers |
| [**`landing_page.md`**](./landing_page.md) | **Senior Dev Landing Page Specification & Copywriting**<br>High-converting landing page layout, section-by-section conversion copy, interactive liquid-glass mockups, NMC 75%/80% compliance positioning, social proof, FAQ, and medical student testimonials. | Product Designers, Marketing, Founders |
| [**`ui_ux_specification.md`**](./ui_ux_specification.md) | **Master UI/UX Design System & Component Registry**<br>Apple Human Interface Guidelines (HIG) monochrome tokens, Guglielmo Giannattasio Liquid Glass Floating Island navigation, gesture physics, button suites, stepper controls, zero-glow attendance rings, and tactile haptic standards. | Frontend Developers, UI/UX Engineers |
| [**`architecture_and_api.md`**](./architecture_and_api.md) | **Backend Architecture, REST APIs & Security Governance**<br>PostgreSQL database schema, Row-Level Security (RLS) policies, Google OAuth institutional `@aiims.edu` domain lock, multimodal Gemini Flash OCR pipeline, and India DPDP Act 2023 compliance. | Backend Engineers, Security Auditors |
| [**`Decisions.md`**](./Decisions.md) | **Historical Decisions Ledger**<br>Structured audit trail of design tradeoffs, `/grill-me` alignment logs, and architectural changes. | Product Managers, Tech Leads |
| [**`master plan 3.0.1.md`**](./master%20plan%203.0.1.md) | **Foundational Master Plan (v3.0.1)**<br>Original product requirement document, stakeholder roles (Student, Batch Admin, Super Admin), and clinical posting logic. | All Stakeholders |

---

## 🚀 Quick Start: Building the Android APK

1. Read [**`phase_wise_app_build_and_security_plan.md`**](./phase_wise_app_build_and_security_plan.md) and [**`plan.md`**](./plan.md).
2. Ensure **Node.js LTS**, **JDK 17**, and **Android Studio (SDK 34)** are installed.
3. Bundle the web app and initialize Capacitor:
   ```bash
   npm install @capacitor/core @capacitor/android
   npx cap add android
   npx cap sync android
   ```
4. Build the release signed APK:
   ```bash
   cd android && ./gradlew assembleRelease
   ```
   *Output:* `android/app/build/outputs/apk/release/app-release.apk`
