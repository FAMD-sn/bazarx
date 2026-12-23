# BAZARX Mobile Apps (Android APK & iPhone)

BAZARX uses a **single codebase** so the website, the **Android APK**, and the **iPhone app** stay 100% identical in design, features, and updates.

## Where Users Download
- **App Hub Page:** `https://famd-sn.github.io/bazarx/app`
- **Direct Android APK:** `https://github.com/FAMD-sn/bazarx/releases/download/android-latest/BAZARX.apk`
- **All GitHub Releases:** `https://github.com/FAMD-sn/bazarx/releases`

## Android (Capacitor Native APK)
- Config: `capacitor.config.json` (`appId: uz.bazarx.app`, `appName: BAZARX`)
- Native project: `android/` (custom BAZARX adaptive icons, `#111111` splash screen, `POST_NOTIFICATIONS`, keyboard `adjustResize`, external app `<queries>` for `tel:`, `tg:`, `mailto:`)
- Bridge: `src/components/NativeAppBridge.tsx` (hardware Back button, status bar light/dark sync, offline banner, in-app APK update checker)
- Automatic build: `.github/workflows/build-android.yml` builds and uploads `BAZARX.apk` to the `android-latest` GitHub Release on every push to `main`.

### Optional: Production Release Signing Key
Without secrets, GitHub Actions builds a valid installable APK signed with the Android debug key. To sign updates with your own permanent release key (recommended for long-term updates without uninstalling):
1. Generate a keystore locally:
   ```bash
   keytool -genkey -v -keystore bazarx-release.keystore -alias bazarx -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Base64-encode it and add these **GitHub Repository Secrets**:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS`
   - `ANDROID_KEY_PASSWORD`

## iPhone / iPad (Full-Screen App via Safari)
Apple does not allow installing `.ipa` files directly from GitHub without the App Store. Instead, BAZARX delivers the **exact same app** on iPhone via its enhanced standalone PWA:
- Opens full-screen without browser bars (`apple-mobile-web-app-capable`, `viewport-fit=cover`, safe-area padding)
- Custom 180×180 PNG `apple-touch-icon`
- Offline app-shell caching in `public/sw.js` (API/WS routes remain strictly live)
- Background Web Push notifications on iOS 16.4+
- Updates automatically on every push to `main` — no reinstall needed

## Releasing Updates
Whenever updating features:
1. Update the code (both web & mobile share `src/`).
2. Bump `version` and `versionCode` in:
   - `public/app-version.json`
   - `src/lib/appPlatform.ts`
   - `android/app/build.gradle`
3. Push to `main`: GitHub Actions automatically deploys the website + iPhone app AND rebuilds/publishes `BAZARX.apk` to GitHub Releases.
