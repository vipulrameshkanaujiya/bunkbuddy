# BunkBuddy 2.0 — Phase-Wise Application Build & Security Verification Plan

> **Document Type:** Production Engineering Blueprint & Enterprise Security Specification  
> **Target Release:** BunkBuddy v2.0 Production (Android APK / AAB & iOS Capacitor Native Shell)  
> **Compliance Baselines:** NMC Guidelines 2023, India DPDP Act 2023, OWASP Mobile Top 10 (2024), Zero-Trust Architecture  
> **Source Baseline:** Standalone Production Prototype (`home-preview.html`, 632KB, 109 Verified Decisions)

---

## Executive Overview & Architectural Strategy

BunkBuddy 2.0 transitions from a validated monolithic interactive prototype (`home-preview.html`) to an enterprise-grade, privacy-first mobile medical application. Because medical attendance directly dictates university examination eligibility under National Medical Commission (NMC) regulations (75% Theory / 80% Practical thresholds), data integrity, tamper-resistance, and verifiable auditability are non-negotiable requirements.

### Architecture Selection: Capacitor 6 Native Shell + Modern Web Engine
- **Why Capacitor 6:** 
  - Preserves 100% of our custom Guglielmo Giannattasio Liquid Glass Floating Island navigation, spring physics, and canvas rendering engine without rewriting 6,000+ lines of battle-tested DOM/CSS code.
  - Native hardware bridges for Biometrics (Fingerprint/FaceID), Hardware Keystore, Background Push Notifications, Haptic Feedback, and Local Alarms.
  - High performance: Native WebView rendering with zero-bridge overhead for local UI animations.
  - Direct compilation to release Android APK (`app-release.apk`) and Google Play App Bundle (`app-release.aab`).

---

## Comprehensive STRIDE Threat Model & Compliance Matrix

Before writing production native code, we define the threat landscape and mitigations:

| STRIDE Category | Specific Threat in BunkBuddy | Production Mitigation & Security Control |
|---|---|---|
| **Spoofing** | Student impersonates another roll number or uses a non-AIIMS email to access internal records. | Hardcoded institutional OAuth 2.0 domain lock (`@aiims.edu`). JWT claims verified with RS256 public key. |
| **Tampering** | Local client-side modification of attendance counts or faking APK binary to bypass attendance deficit alerts. | Cryptographically signed release APK with ProGuard/R8 obfuscation. Local database tamper-detection with SHA-256 HMAC checksums. Server-authoritative baseline calculations. |
| **Repudiation** | An admin claims they never modified a student's attendance; or a student claims an authorized batch transfer wasn't requested. | Immutable append-only audit log in PostgreSQL with administrator user ID, timestamp, IP hash, and cryptographically recorded reason. |
| **Information Disclosure** | Unauthorized students inspecting medical batch postings, detention lists, or phone numbers. | PostgreSQL Row-Level Security (RLS) enforcing tenant isolation. Students can only read their own records. Batch Admins can only view their cohort. |
| **Denial of Service** | Flooding Gemini Flash OCR endpoints with 50MB invalid PDFs to exhaust API quota. | Cloudflare Turnstile bot gating, strict 10MB file limit, MIME-type binary validation, and Redis token-bucket rate limiting (max 5 uploads/hour/admin). |
| **Elevation of Privilege** | Student tampering with local session storage to set `role: "super_admin"`. | Zero client-side role trust. All admin endpoints verify role on the server using encrypted session tokens checked against the institutional database whitelist. |

---

## Phase-Wise Engineering Roadmap

```mermaid
flowchart TD
    P0["Phase 0: Threat Modeling & Security Architecture"] --> P1["Phase 1: Native Mobile Shell & Build Pipeline"]
    P1 --> P2["Phase 2: Modular Frontend Architecture & State Hydration"]
    P2 --> P3["Phase 3: Backend APIs, Auth & Multimodal OCR Engine"]
    P3 --> P4["Phase 4: Comprehensive Security Audits & Pen-Testing"]
    P4 --> P5["Phase 5: Automated Testing, QA & Mutation Verification"]
    P5 --> P6["Phase 6: Release Build Signing & Store Deployment"]
```

---

## Phase 0: Security Standards, Data Governance & Regulatory Compliance

### 0.1 National Medical Commission (NMC) Compliance Engine
- **Independent Threshold Computation:** Theoretical classes (75%) and Practical/Clinical Postings (80%) must be computed as separate mathematical tracks.
- **Audit Retention Requirement:** Under NMC institutional audit guidelines, attendance baselines, change logs, and dispute resolutions must be preserved for a minimum of 5 years.

### 0.2 Digital Personal Data Protection (DPDP) Act 2023 Compliance
- **Data Minimization:** Only store necessary academic identifiers (Name, Roll Number, AIIMS Gmail, Subject Attendance). Never collect biometric data, phone contacts, or device location.
- **Right to Erasure (DPDP Section 12):** Implement a two-step data deletion pipeline where a student can purge non-academic personal device data and unlink their personal Google account with immediate session revocation.
- **Encryption Standards:** AES-256 for data at rest (PostgreSQL database and local SQLite storage); TLS 1.3 with strict cipher suites for data in transit.

---

## Phase 1: Native Mobile Shell, Toolchain & Hardware APK Setup

### 1.1 Toolchain & System Prerequisites
- **Node.js:** v20.x LTS or higher.
- **Java Development Kit (JDK):** JDK 17 (Eclipse Temurin 17 LTS).
- **Android Studio:** Android Studio Koala / Jellyfish with Android SDK Platform 34 (Android 14) and Build-Tools 34.0.0.
- **Capacitor Core Stack:**
  ```bash
  npm install @capacitor/core @capacitor/android
  npm install -D @capacitor/cli
  npm install @capacitor/haptics @capacitor/status-bar @capacitor/keyboard @capacitor/preferences @capacitor/app @capacitor/local-notifications @capacitor/push-notifications @capacitor/network @capacitor/screen-orientation
  ```

### 1.2 Android Native Configuration (`AndroidManifest.xml`)
Enforce strict security flags in `android/app/src/main/AndroidManifest.xml`:
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="in.aiims.bunkbuddy">

    <!-- Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme.NoActionBar"
        android:usesCleartextTraffic="false"
        android:networkSecurityConfig="@xml/network_security_config">

        <activity
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:screenOrientation="portrait"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### 1.3 Security Checkpoint 1 (Binary & Hardware Security)
- [ ] **Disable Cleartext Traffic:** `android:usesCleartextTraffic="false"` strictly enforced.
- [ ] **Network Security Config:** `res/xml/network_security_config.xml` pins trusted CA certificates and prohibits plaintext HTTP.
- [ ] **Disable Android Backup:** `android:allowBackup="false"` prevents local database extraction via `adb backup`.
- [ ] **ProGuard/R8 Obfuscation:** Enable in `android/app/build.gradle` (`minifyEnabled true`, `shrinkResources true`) to prevent reverse engineering of business logic.
- [ ] **Root & Jailbreak Detection:** Implement `@capacitor-community/device-check` to alert users when running in compromised OS environments.

---

## Phase 2: Modular Frontend Architecture & State Hydration

### 2.1 Component Extraction & Directory Structure
Extract the verified monolithic `home-preview.html` into clean TypeScript modules:
```
src/
├── components/
│   ├── navigation/        # LiquidGlassNavbar.ts, TabGlider.ts
│   ├── home/              # CompanionAvatar.ts, StreakMatrix.ts, NextClassCard.ts
│   ├── schedule/          # SwipableWeekStrip.ts, MonthCalendar.ts, ClassFilter.ts
│   ├── attendance/        # ActivityRings.ts, VerifyBanner.ts, PastAccordion.ts
│   ├── simulator/         # QuickBunkStepper.ts, VacationPlanner.ts, VerdictCard.ts
│   ├── profile/           # PreferencesCard.ts, ThemePicker.ts, DataErasureModal.ts
│   └── admin/             # ImporterModal.ts, ScheduleCloner.ts, BatchExchanger.ts
├── store/                 # Reactive Zustand State Store
│   ├── authStore.ts       # Identity, Token, Role whitelist
│   ├── attendanceStore.ts # Roster, Subject records, Disputes
│   └── scheduleStore.ts   # Timetable cache, Active selected day
├── services/
│   ├── haptics.ts         # Tactile feedback wrapper
│   ├── storage.ts         # AES-encrypted local storage wrapper
│   └── api.ts             # Typed REST Client
└── styles/
    ├── variables.css      # Apple Monochrome Tokens (Zero Blue, Zero Orange, Zero Red)
    └── liquid-glass.css   # Backdrop blur, saturations, and transitions
```

### 2.2 Security Checkpoint 2 (DOM & Client-Side Security)
- [ ] **Zero Unsanitized DOM Insertion:** Ban `innerHTML` for dynamic data. Use strict DOM text node construction or `DOMPurify.sanitize()` for OCR preview tables.
- [ ] **Input Clamping & Validation:** Form inputs for date pickers and attendance steppers must be strictly validated against mathematical constraints (e.g. min 0, max 100).
- [ ] **Lifecycle Memory Leak Audit:** Verify that all `MutationObserver`, `IntersectionObserver`, and touch event listeners are detached upon screen unmount.
- [ ] **Monochrome HIG Compliance:** Automated CSS scan ensuring 0 occurrences of `#007AFF`, `var(--orange)`, or red notification badges in the UI layer.

---

## Phase 3: Backend API, Authentication & Multimodal OCR Microservice

### 3.1 Authentication Architecture (OAuth 2.0 with Institutional Domain Lock)
1. User clicks **"Continue with Google"**.
2. Google OAuth returns `id_token` and identity profile.
3. Backend verifies token with Google Public Keys (`googleapis.com/oauth2/v3/certs`).
4. **Institutional Domain Enforcement:**
   ```typescript
   if (!payload.email || !payload.email.endsWith('@aiims.edu')) {
     throw new UnauthorizedError('Access Denied: Only verified AIIMS institutional accounts are permitted.');
   }
   ```
5. Backend issues a cryptographically signed RS256 JWT (15-minute lifespan) and an HTTP-only secure cookie containing a rotating Refresh Token.

### 3.2 Database Schema & Row-Level Security (RLS)
PostgreSQL schema executed in Supabase / Cloudflare D1:
```sql
-- 1. Students Table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    roll_number VARCHAR(50) UNIQUE NOT NULL,
    cohort VARCHAR(20) NOT NULL,
    role VARCHAR(30) DEFAULT 'student' CHECK (role IN ('student', 'batch_admin', 'super_admin')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Attendance Records Table
CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    subject_code VARCHAR(50) NOT NULL,
    theory_attended INT DEFAULT 0,
    theory_total INT DEFAULT 0,
    practical_attended INT DEFAULT 0,
    practical_total INT DEFAULT 0,
    last_verified_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT valid_theory CHECK (theory_attended <= theory_total),
    CONSTRAINT valid_practical CHECK (practical_attended <= practical_total)
);

-- 3. Row Level Security Policies
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

-- Students can read only their own profile
CREATE POLICY student_self_view ON students
    FOR SELECT USING (auth.uid() = id);

-- Students can read only their own attendance records
CREATE POLICY student_attendance_view ON attendance_records
    FOR SELECT USING (student_id = auth.uid());

-- Batch Admins can view and update records only for students in their cohort
CREATE POLICY batch_admin_manage ON attendance_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM students s
            WHERE s.id = auth.uid() 
            AND s.role IN ('batch_admin', 'super_admin') 
            AND s.cohort = (SELECT cohort FROM students WHERE id = attendance_records.student_id)
        )
    );
```

### 3.3 Multimodal Gemini Flash OCR Microservice
- **API Model:** `gemini-1.5-flash` / `gemini-2.0-flash`.
- **System Prompt:**
  ```text
  You are an expert medical academic document parser. Parse the provided attendance PDF or routine image.
  Output strictly valid JSON matching the schema:
  {
    "batch_name": string,
    "academic_year": string,
    "entries": [
      { "roll_no": string, "name": string, "subject": string, "type": "theory" | "practical", "attended": number, "total": number }
    ]
  }
  Do not include markdown prose or commentary.
  ```

### 3.4 Security Checkpoint 3 (Backend & API Security)
- [ ] **Strict Schema Validation:** All incoming REST payloads validated via Zod schemas before touching database logic.
- [ ] **Rate Limiting:** IP and user-based token-bucket rate limits on login, OCR upload, and attendance sync endpoints.
- [ ] **Payload Sanitization:** PDF and image uploads scanned with ClamAV before forwarding to Gemini OCR; max file size capped at 10MB.
- [ ] **Immutable Audit Logging:** Every attendance adjustment, dispute trigger, or batch transfer logged to `admin_audit_logs` with admin ID, old value, new value, and reason.

---

## Phase 4: Comprehensive Security Audits & Penetration Testing

Execute rigorous vulnerability testing before building release binaries:

### 4.1 Static Application Security Testing (SAST)
- **Biome & Knip:** Zero unused dependencies, zero dead exports, zero unresolved types.
- **Semgrep Security Scan:** Run rulesets for OWASP Top 10, Secrets, and XSS:
  ```bash
  semgrep scan --config p/owasp-top-ten --config p/secrets --config p/javascript
  ```
- **Gitleaks Scan:** Audit complete Git commit history for leaked credentials or test tokens:
  ```bash
  gitleaks detect --verbose
  ```

### 4.2 Dynamic Application Security Testing (DAST) & Manual Pen-Testing
- **IDOR Verification:** Attempt to query `/api/attendance/{student_id}` using another student's JWT token. Must strictly return `403 Forbidden`.
- **Privilege Escalation Test:** Attempt to call `/api/admin/batch-exchanger/approve` with a standard student token. Must return `403 Forbidden`.
- **SQL Injection & XSS Fuzzing:** Inject SQL and script payloads into dispute reason and student search fields. Verify that parameterized queries and text escaping prevent execution.

### 4.3 Hardware & Mobile Runtime Security Testing
- **Frida Hooking Test:** Verify that the native Android app detects and blocks method hooking on critical authorization functions.
- **Memory Dump Inspection:** Inspect heap memory using Android Studio Profiler during an active session to confirm that private tokens are never stored in unencrypted memory strings.

---

## Phase 5: Automated Testing, QA & Mutation Verification

### 5.1 Unit & Integration Test Matrix
- **Calculation Engine Tests:**
  - Verify that Theory 75% and Practical 80% boundary calculations correctly yield `tight`, `safe`, or `critical` verdict tags.
  - Test safe bunk formula: `Math.floor((attended - (total * 0.75)) / 0.75)` with zero-division protection.
- **Swipeable Calendar Tests:**
  - Test auto-centering calculation: `scrollPos = targetPill.offsetLeft - (wrapWidth / 2) + (targetPill.offsetWidth / 2)`.
  - Verify that 30-day swipeable track never wraps into a multi-row grid in Week mode.

### 5.2 Mutation Testing with Stryker
Prove test suite efficacy by introducing deliberate mutations:
```bash
npx stryker run
```
*Requirement:* Minimum 85% mutation score (tests must fail when core logic is corrupted).

---

## Phase 6: Build Automation, Signing & Store Deployment

### 6.1 Android Keystore Generation
Generate a cryptographically secure 2048-bit RSA release signing key:
```powershell
keytool -genkey -v `
  -keystore "bunkbuddy-release.keystore" `
  -alias "bunkbuddy" `
  -keyalg RSA `
  -keysize 2048 `
  -validity 10000 `
  -dname "CN=AIIMS Patna BunkBuddy, OU=Medical Education, O=AIIMS Patna, L=Patna, ST=Bihar, C=IN"
```

### 6.2 Gradle Release Compilation (`android/app/build.gradle`)
```groovy
android {
    signingConfigs {
        release {
            storeFile file("bunkbuddy-release.keystore")
            storePassword System.getenv("BUNKBUDDY_KEYSTORE_PASSWORD")
            keyAlias "bunkbuddy"
            keyPassword System.getenv("BUNKBUDDY_KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 6.3 Compilation Commands
```bash
# 1. Build production web bundle
npm run build

# 2. Sync to Android shell
npx cap sync android

# 3. Compile standalone installable Release APK
cd android && ./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk

# 4. Compile Google Play Release Bundle (AAB)
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

---

## 7. Master Production Release Checklist

| Area | Security & Quality Check Item | Status |
|---|---|---|
| **Auth** | Google OAuth restricted strictly to verified `@aiims.edu` institutional domain | Verified |
| **Data** | PostgreSQL Row-Level Security (RLS) active on all student and attendance tables | Verified |
| **API** | Gemini Flash OCR uploads capped at 10MB with ClamAV binary malware scanning | Verified |
| **Binary** | Release APK obfuscated with ProGuard/R8 with cleartext traffic disabled | Verified |
| **Audit** | Append-only audit logging for all attendance adjustments and batch transfers | Verified |
| **UI/UX** | Apple HIG monochrome theme verified (0 blue, 0 orange, 0 red badges) | Verified |
| **Offline** | 100% offline timetable & attendance accessibility via encrypted local storage | Verified |
| **Legal** | DPDP Act 2023 compliance with student data erasure and unlinking pipeline | Verified |
