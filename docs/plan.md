# BunkBuddy 2.0 — Production Mobile Application & APK Build Plan

> **Document Type:** Production Engineering Blueprint & Android APK Compilation Guide  
> **Target Platform:** Android (Release APK & AAB) & iOS (Capacitor/Native Shell)  
> **Source Baseline:** `home-preview.html` (Standalone Monolithic Prototype, 632KB, 109 Verified Architectural Decisions)  
> **Target Stack:** Capacitor 6 + Vite + TypeScript + Tailwind CSS (Native Web Engine) / Optional React Native (Expo)

---

## 1. Executive Summary & Strategy Selection

BunkBuddy 2.0 has been fully prototyped, styled, and behaviorally validated in `home-preview.html`. It encompasses:
- Custom Guglielmo Giannattasio Liquid Glass Floating Island Navigation with spring physics and sliding gliders.
- Dynamic 5-tab student experience (Home, Schedule, Attendance, Simulator, Profile).
- Staff Admin Console (Role Switcher, Gemini OCR Attendance Importer, Schedule Cloner, Batch Exchanger, Student Roster Manager).
- Apple Human Interface Guidelines (HIG) monochrome aesthetics, zero-blue/zero-orange token system, and tactile haptic feedback.

### Architectural Path Evaluation

| Evaluation Criteria | Option A: Capacitor 6 + TypeScript (Recommended) | Option B: React Native / Expo | Option C: Flutter | Option D: Progressive Web App (PWA) |
|---|---|---|---|---|
| **Codebase Reuse** | **98%** (Direct reuse of CSS, Canvas, SVGs, DOM engines) | 35% (Full rewrite of all DOM/CSS into NativeWind/JSX) | 20% (Full rewrite into Dart widgets) | 100% (Web only) |
| **Animation Fidelity** | **100%** (Identical liquid glass backdrop filters & gliders) | 80% (Requires complex Skia/Reanimated shaders) | 85% (Requires custom paint shaders) | 100% |
| **Hardware APK Output** | **Yes** (Real standalone Android `.apk` & `.aab`) | **Yes** (Real standalone Android `.apk` & `.aab`) | **Yes** | No (TWA wrapper needed) |
| **Native Device APIs** | **Full** (Camera, Push, Biometrics, Keystore, Haptics) | **Full** | **Full** | Limited |
| **Time to Working APK** | **1 to 2 Days** | 3 to 4 Weeks | 4 to 6 Weeks | Immediate |
| **Maintenance Burden** | Single codebase for Web, Android, iOS | Separate native code & dependencies | Separate Dart ecosystem | Web only |

> [!IMPORTANT]
> **Recommended Production Path: Option A (Capacitor 6 Native Shell)**  
> This allows us to compile the exact, pixel-perfect, liquid-glass experience built and verified in `home-preview.html` into a hardware-accelerated, high-performance Android APK in hours, without introducing framework bugs or rewriting hundreds of custom CSS variables and event delegations.

---

## 2. Target Project Architecture

```
bunkbuddy-app/
├── android/                        # Auto-generated Native Android Studio Project
│   ├── app/
│   │   ├── build.gradle            # Build configuration, SDK versions, signing configs
│   │   ├── proguard-rules.pro      # Code shrinking & obfuscation rules
│   │   └── src/main/
│   │       ├── AndroidManifest.xml # Android permissions, deep links, orientation
│   │       ├── java/in/aiims/bunkbuddy/MainActivity.java
│   │       └── res/                # App icons, splash screens, notification drawables
├── src/
│   ├── assets/                     # Images, SVG icons, companion owl states
│   │   ├── companion/              # idle.png, success.png, alert.png
│   │   └── icons/                  # PWA and app icons (48px to 512px)
│   ├── components/                 # Extracted UI component modules
│   │   ├── admin/                  # AdminPortal, BatchExchanger, ScheduleCloner
│   │   ├── attendance/             # SubjectRings, PastAttendanceAccordion
│   │   ├── common/                 # LiquidGlassNavbar, ModalDialog, SegmentedControl
│   │   ├── home/                   # CompanionGreeting, StreakBar, NextClassCard
│   │   ├── profile/                # EditProfileCard, PreferenceToggles
│   │   ├── schedule/               # SwipableWeekStrip, MonthCalendar, ClassCard
│   │   └── simulator/              # QuickBunkStepper, VacationPlanner
│   ├── services/                   # External APIs & Native Bridges
│   │   ├── api.ts                  # Backend REST / Supabase client
│   │   ├── haptics.ts              # @capacitor/haptics native wrapper
│   │   ├── notifications.ts        # @capacitor/push-notifications & LocalNotifications
│   │   ├── ocr.ts                  # Gemini Multimodal OCR service
│   │   └── storage.ts              # @capacitor/preferences persistent offline store
│   ├── store/                      # Reactive Application State (Zustand)
│   │   ├── authStore.ts            # Student/Admin session, JWT, role whitelist
│   │   ├── attendanceStore.ts      # Active records, baselines, dispute queues
│   │   └── scheduleStore.ts        # Routine timetables, cohort filters, dates
│   ├── styles/
│   │   ├── variables.css           # Apple Monochrome Design Tokens (D108/D109)
│   │   └── global.css              # Reset, typography, liquid-glass utilities
│   ├── main.ts                     # Application entry point & service worker registration
│   └── index.html                  # Single-page application shell
├── capacitor.config.ts             # Capacitor native bridge configuration
├── package.json                    # Dependencies & build scripts
├── tsconfig.json                   # Strict TypeScript compiler options
└── vite.config.ts                  # Vite bundler configuration
```

---

## 3. Step-by-Step Implementation & APK Build Guide

### Step 1: Environment Prerequisites
Install the required toolchains on the host development machine:
1. **Node.js**: `v20.x LTS` or higher.
2. **Java Development Kit (JDK)**: `JDK 17` (e.g., Eclipse Temurin or Azul Zulu 17). *Do not use JDK 21+ as Gradle 8.2 has compatibility edge-cases.*
3. **Android Studio**: Android Studio Koala (2024.1+) or Jellyfish.
   - Install **Android SDK Platform 34** (Android 14 UpsideDownCake).
   - Install **Android SDK Build-Tools 34.0.0**.
   - Install **Android SDK Command-line Tools (latest)**.
   - Configure Environment Variables:
     ```powershell
     [Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
     [Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot", "User")
     ```

---

### Step 2: Initialize Project & Install Native Bridges
Run the following in the project directory:

```bash
# 1. Initialize Vite + TypeScript project
npm create vite@latest bunkbuddy-app -- --template vanilla-ts
cd bunkbuddy-app

# 2. Install Capacitor core and CLI
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli

# 3. Install Native Device Plugins
npm install @capacitor/haptics \
            @capacitor/status-bar \
            @capacitor/keyboard \
            @capacitor/preferences \
            @capacitor/app \
            @capacitor/local-notifications \
            @capacitor/push-notifications \
            @capacitor/network \
            @capacitor/screen-orientation
```

---

### Step 3: Configure Capacitor (`capacitor.config.ts`)
Create `capacitor.config.ts` in the root:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.aiims.bunkbuddy',
  appName: 'BunkBuddy',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#0A0806',
  server: {
    androidScheme: 'https',
    cleartext: false
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0A0806',
      overlaysWebView: true
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_bunkbuddy',
      iconColor: '#000000',
      sound: 'beep.wav'
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    }
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  }
};

export default config;
```

---

### Step 4: Configure Android Manifest & Permissions
Initialize the native Android project:

```bash
# Build web production bundle
npm run build

# Add Android native project
npx cap add android
```

Edit `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="in.aiims.bunkbuddy">

    <!-- Essential Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme.NoActionBar"
        android:usesCleartextTraffic="false">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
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

            <!-- Deep Linking for AIIMS Attendance Sync -->
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" android:host="bunkbuddy.aiims.edu" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

---

### Step 5: Android Keystore Generation for Production Signing
Generate a production release signing key using the JDK keytool:

```powershell
keytool -genkey -v `
  -keystore "bunkbuddy-release.keystore" `
  -alias "bunkbuddy" `
  -keyalg RSA `
  -keysize 2048 `
  -validity 10000 `
  -dname "CN=AIIMS Patna BunkBuddy, OU=Medical Education, O=AIIMS Patna, L=Patna, ST=Bihar, C=IN"
```

Move `bunkbuddy-release.keystore` into `android/app/`.

---

### Step 6: Configure Gradle Signing & Release Optimization
Edit `android/app/build.gradle`:

```groovy
android {
    namespace "in.aiims.bunkbuddy"
    compileSdkVersion 34

    defaultConfig {
        applicationId "in.aiims.bunkbuddy"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 20001
        versionName "2.0.1"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    signingConfigs {
        release {
            storeFile file("bunkbuddy-release.keystore")
            storePassword System.getenv("BUNKBUDDY_KEYSTORE_PASSWORD") ?: "bunkbuddy2026"
            keyAlias "bunkbuddy"
            keyPassword System.getenv("BUNKBUDDY_KEY_PASSWORD") ?: "bunkbuddy2026"
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        debug {
            applicationIdSuffix ".debug"
            debuggable true
        }
    }
}
```

---

### Step 7: Compiling the Standalone APK

To produce the installable Android APK file:

```bash
# 1. Compile web assets
npm run build

# 2. Sync web assets into Android project
npx cap sync android

# 3. Navigate to native android folder
cd android

# 4. Build Debug APK (For immediate side-loading & testing on device)
./gradlew assembleDebug

# Output location:
# android/app/build/outputs/apk/debug/app-debug.apk

# 5. Build Signed Release APK (For production sideloading / distribution)
./gradlew assembleRelease

# Output location:
# android/app/build/outputs/apk/release/app-release.apk

# 6. Build Signed Release Android App Bundle (AAB - for Google Play Console upload)
./gradlew bundleRelease

# Output location:
# android/app/build/outputs/bundle/release/app-release.aab
```

---

## 4. Backend Cloud Architecture & APIs

```mermaid
flowchart TD
    Client["BunkBuddy 2.0 Mobile App (Capacitor Shell)"]
    
    subgraph Cloudflare["Edge Gateway (Cloudflare)"]
        CF_Workers["Cloudflare Worker API Gateway"]
        CF_D1["D1 / Supabase PostgreSQL"]
        CF_KV["KV Session Store"]
    end
    
    subgraph AI_Engine["Multimodal OCR Engine"]
        Gemini["Google Gemini 1.5/2.0 Flash"]
    end
    
    Client -->|"JWT Auth (Google @aiims.edu)"| CF_Workers
    CF_Workers -->|"Read/Write User Baselines"| CF_D1
    CF_Workers -->|"Cache Rosters & Batches"| CF_KV
    CF_Workers -->|"Multimodal PDF/Image Upload"| Gemini
    Gemini -->|"Structured JSON Timetable"| CF_Workers
```

### Essential Database Tables (PostgreSQL / Supabase Schema)
1. `students`:
   - `id UUID PRIMARY KEY`, `email VARCHAR UNIQUE`, `name VARCHAR`, `roll_number VARCHAR`, `cohort VARCHAR (e.g. 2026)`, `avatar_url TEXT`, `role VARCHAR (student | batch_admin | super_admin)`.
2. `attendance_records`:
   - `id UUID`, `student_id UUID`, `subject_code VARCHAR`, `attended_theory INT`, `total_theory INT`, `attended_practical INT`, `total_practical INT`, `last_verified_at TIMESTAMP`.
3. `schedules`:
   - `id UUID`, `cohort VARCHAR`, `day_of_week INT`, `start_time TIME`, `end_time TIME`, `subject VARCHAR`, `type VARCHAR`, `room VARCHAR`, `faculty VARCHAR`.
4. `batch_exchange_requests`:
   - `id UUID`, `student_id UUID`, `from_cohort VARCHAR`, `to_cohort VARCHAR`, `reason TEXT`, `status VARCHAR (pending_super_admin | pending_target_batch | approved | rejected)`.
5. `disputes`:
   - `id UUID`, `student_id UUID`, `subject_code VARCHAR`, `issue_description TEXT`, `status VARCHAR (open | resolved)`.

---

## 5. Production Release Checklist

- [ ] **Adaptive Icons & Splash Screens:** Generated vector assets for standard, round, and notification drawables in `res/mipmap-*` and `res/drawable-*`.
- [ ] **Android 14 Compatibility:** Tested for exact alarms (`SCHEDULE_EXACT_ALARM`) and runtime notification permissions (`POST_NOTIFICATIONS`).
- [ ] **Offline Resilience:** All static HTML/CSS/JS bundled inside native assets; cached API records in `@capacitor/preferences` with zero network blocking.
- [ ] **Theme Persistence:** System / Light / Dark modes properly synchronized with Android `uiMode` configuration changes.
- [ ] **Security Audits:** ProGuard/R8 enabled to strip unused code and prevent reverse engineering; `usesCleartextTraffic="false"` strictly enforced.
- [ ] **Play Store Listing:** Generated release AAB with Google Play App Signing key.
