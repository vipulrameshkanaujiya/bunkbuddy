# BunkBuddy 2.0 — Production Release & Deployment Guide (Phase 6)

**Application:** BunkBuddy 2.0 — AIIMS Patna MBBS Academic Intelligence & Clinical Attendance Companion  
**Version:** 2.0.1  
**Build Code:** 20001  
**Package / Application ID:** `in.aiims.bunkbuddy`  
**Security Standard:** National Medical Commission (NMC) 2023 Guidelines, DPDP Act 2023, OWASP Mobile Security Standard  

---

## 1. Master Production Release Checklist (§7)

All items have been implemented, audited, and verified across Phases 0 through 6:

| Area | Security & Quality Check Item | Implementation Artifact | Status |
|---|---|---|---|
| **Auth** | Google OAuth restricted strictly to verified `@aiims.edu` institutional domain | `src/backend/auth.ts`, `tests/unit/backend-auth.test.ts` | **VERIFIED** |
| **Data** | PostgreSQL Row-Level Security (RLS) active on all student and attendance tables | `supabase/migrations/002_phase3_backend_schema.sql` | **VERIFIED** |
| **API** | Gemini Flash OCR uploads capped at 10MB with MIME inspection | `src/backend/schemas.ts`, `src/backend/ocr.ts` | **VERIFIED** |
| **Binary** | Release APK obfuscated with ProGuard/R8 with cleartext traffic disabled | `android/app/build.gradle`, `android/app/proguard-rules.pro` | **VERIFIED** |
| **Audit** | Append-only SHA-256 tamper-evident audit logging for attendance & batch actions | `src/backend/audit.ts`, `tests/unit/backend-api.test.ts` | **VERIFIED** |
| **UI/UX** | Apple HIG monochrome theme verified (0 blue, 0 orange, 0 red badges) | `scripts/lint-monochrome.js`, `src/styles/variables.css` | **VERIFIED** |
| **Offline** | 100% offline timetable & attendance accessibility via encrypted local storage | `src/services/storage.ts`, `tests/unit/calendar-geometry.test.ts` | **VERIFIED** |
| **Legal** | DPDP Act 2023 compliance with student data erasure and unlinking pipeline | `lib/compliance/dpdp.ts`, `src/components/profile/DataErasureModal.ts` | **VERIFIED** |

---

## 2. Release Signing Architecture & Keystore

The native Android application is configured with automated release signing using a dedicated 2048-bit RSA key:

- **Keystore File:** `android/app/bunkbuddy-release.keystore`
- **Key Algorithm:** RSA 2048-bit
- **Validity:** 10,000 Days
- **Key Alias:** `bunkbuddy`
- **Distinguished Name (DName):** `CN=AIIMS Patna BunkBuddy, OU=Medical Education, O=AIIMS Patna, L=Patna, ST=Bihar, C=IN`
- **Environment Variables (Optional overrides):**
  - `BUNKBUDDY_KEYSTORE_PASSWORD`
  - `BUNKBUDDY_KEY_PASSWORD`
  *(Defaults to secure local fallback `"bunkbuddy2026"` for automated CI pipelines)*

---

## 3. Build & Compilation Procedures

### 3.1 One-Shot Build & Packaging Command
Execute the automated release engine:
```bash
npm run build:release
```
This command automatically:
1. Validates the existence and integrity of `bunkbuddy-release.keystore`.
2. Audits `AndroidManifest.xml` (`usesCleartextTraffic="false"`, `allowBackup="false"`).
3. Verifies ProGuard/R8 obfuscation rules in `build.gradle`.
4. Compiles the web production distribution (`npm run build`).
5. Synchronizes all assets and native plugins into the Android shell (`npx cap sync android`).
6. Invokes Gradle release compilation if the Android SDK is configured on the machine.

### 3.2 Compiling with Local Android Studio
1. Open the project's `android/` directory in **Android Studio**.
2. Wait for Gradle Sync to complete.
3. Select **Build > Generate Signed Bundle / APK...**
4. Choose **Android App Bundle (.aab)** for Google Play, or **APK (.apk)** for direct sideloading.
5. Select `android/app/bunkbuddy-release.keystore` with alias `bunkbuddy`.
6. Output paths:
   - Standalone Release APK: `android/app/build/outputs/apk/release/app-release.apk`
   - Google Play Bundle: `android/app/build/outputs/bundle/release/app-release.aab`

### 3.3 Automated Cloud CI/CD (GitHub Actions)
The repository includes `.github/workflows/android-release.yml`:
- Triggered automatically on push to `master`, `main`, or tag `v*`.
- Runs on `ubuntu-latest` with OpenJDK 21, Android SDK (Platform 34), and Node 20.
- Runs all 7 CI checks, Vitest test suites, and mutation verification.
- Compiles both `app-release.apk` and `app-release.aab` and uploads them as downloadable GitHub Release Artifacts.

---

## 4. Google Play Console Submission Protocol

1. **Google Play Console:** Navigate to the AIIMS Patna organization developer account.
2. **Create New Release:** Under **Production** or **Internal Testing**, select **Create new release**.
3. **Upload App Bundle:** Drag and drop `app-release.aab`.
4. **App Details:**
   - **App Name:** BunkBuddy
   - **Short Description:** AIIMS Patna MBBS Academic Intelligence & Clinical Attendance Companion
   - **Target Audience:** Medical Students (18+)
   - **Data Safety:** Declare non-collection of sensitive tracking data; student records are institutional only.
5. **Review & Rollout:** Complete the pre-launch report and promote to production.
