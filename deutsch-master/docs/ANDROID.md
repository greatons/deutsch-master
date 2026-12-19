# Android app (online-only Trusted Web Activity)

The Android app is a **Trusted Web Activity (TWA)**: a lightweight Play Store app that opens your live
Vercel site full-screen in Chrome. It is the same online app — progress syncs with the web — and it needs an
internet connection, exactly as required.

### Why TWA and not a WebView wrapper (Capacitor/Cordova)?
Google **blocks OAuth sign-in inside embedded WebViews** (`Error 403: disallowed_useragent`). A TWA runs in
Chrome itself, so "Sign in with Google" works normally. It also gets Chrome's speed and security updates.

## Requirements
- The site deployed on HTTPS at its final domain (see DEPLOYMENT.md).
- `/manifest.webmanifest` and the icons are already provided by the app.
- A Google Play developer account (one-time US$25).

## Option A — PWABuilder (no local tools)
1. Open <https://www.pwabuilder.com>, enter your site URL, click **Package for stores → Android**.
2. Package ID: `com.deutschmaster.app` (or your own — keep it permanent). App name: *Deutsch Master*.
3. Leave **"Enable offline"/fallback caching off** (the app is online-only).
4. Download the package. It contains a signed `.aab` for Play, plus `assetlinks.json` and the signing key — **back up the key**.

## Option B — Bubblewrap CLI
```bash
npm i -g @bubblewrap/cli          # downloads a JDK and the Android SDK on first run
mkdir deutsch-master-android && cd deutsch-master-android
bubblewrap init --manifest https://YOUR_DOMAIN/manifest.webmanifest
# or start from the template: cp ../android/twa-manifest.json . && edit host/URLs
bubblewrap build                   # produces app-release-bundle.aab and app-release-signed.apk
```
Template: [`android/twa-manifest.json`](../android/twa-manifest.json).

## Digital Asset Links (removes the browser address bar)
Android must verify that the site and app belong together.
1. Get the SHA-256 fingerprint of the signing key:
   - With **Play App Signing** (recommended): Play Console → your app → **Setup → App integrity** → copy the
     *App signing key certificate* SHA-256.
   - Local key: `keytool -list -v -keystore android.keystore -alias android`
2. Set in Vercel and redeploy:
   ```
   ANDROID_PACKAGE_NAME=com.deutschmaster.app
   ANDROID_SHA256_FINGERPRINTS=AA:BB:CC:...   # comma-separate several (upload key + Play signing key)
   ```
3. Check `https://YOUR_DOMAIN/.well-known/assetlinks.json` returns your package and fingerprint.

If the address bar still shows inside the app, the fingerprint or package name doesn't match.

## Google sign-in inside the app
Nothing extra is needed: the TWA uses Chrome, and the OAuth redirect returns to your domain, which the TWA
keeps full-screen. Make sure the Supabase redirect URL `https://YOUR_DOMAIN/auth/callback` is allowed.

## Publish on Google Play
1. Play Console → **Create app** → upload the `.aab` to an internal testing track first.
2. Store listing: description, screenshots (take them from the running app), 512×512 icon (`public/icons/icon-512.png`).
3. **Data safety** form: the app collects name, email and profile photo (Google sign-in) and app activity
   (learning progress); data is encrypted in transit; users can request deletion. If ads are enabled, declare
   advertising ID usage by AdSense.
4. Content rating questionnaire, target audience (13+), then promote to production.

## Online-only behaviour on Android
- If the device is offline when the app starts, the service worker shows *"Internet connection required.
  Please reconnect to continue learning."* with a **Try again** button — never cached lessons.
- If the connection drops during use, the same message covers the screen until it returns.
