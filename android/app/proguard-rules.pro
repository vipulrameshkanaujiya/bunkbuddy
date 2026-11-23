# BunkBuddy 2.0 — ProGuard / R8 Obfuscation & Shrinking Configuration

# Preserve Capacitor Bridge & Web interfaces
-keep public class * extends com.getcapacitor.Plugin
-keep public class com.getcapacitor.** { *; }

# Preserve WebView JavaScript Interfaces
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve Cordova plugins if any
-keep public class * extends org.apache.cordova.CordovaPlugin

# Strip sensitive debug attributes while keeping line numbers for Sentry mapping
-keepattributes SourceFile,LineNumberTable,*Annotation*
-renamesourcefileattribute SourceFile

# Optimization passes
-optimizationpasses 5
-dontpreverify
