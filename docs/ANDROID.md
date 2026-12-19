# Android app

The Android app (folder `mobile/`) is a small [Capacitor](https://capacitorjs.com) app that opens your live website
full-screen. It behaves exactly as required:

- **Online-only**: lessons, vocabulary and quizzes load from the internet. Without a connection the app shows
  *"Internet connection required. Please reconnect to continue learning."* (`mobile/www/offline.html`).
- **Progress stays in the app**: the app keeps learning progress in its own private storage on the phone.
  - **Uninstalling the app deletes the progress.**
  - Android backup and phone-to-phone transfer are switched off for this app (`allowBackup="false"` and
    `data_extraction_rules.xml`), so progress is not restored after reinstalling.
- **No ads inside the app**: Google AdSense isn't allowed in apps' WebViews, so banners only show on the website
  (the app identifies itself with `DeutschMasterApp` in its user agent).

You don't need Android Studio: GitHub builds the app for you.

## 1. Build a test app (APK) on GitHub
1. Make sure your latest code is on GitHub, including the hidden `.github` folder.
2. On GitHub, open your repository → **Actions** tab. If asked, click **"I understand my workflows, go ahead and enable them"**.
3. Click **Build Android app** on the left → **Run workflow** (right side).
4. Fill in:
   - **Your website address**: e.g. `https://deutsch-master.vercel.app` (your real Vercel address, starting with `https://`)
   - **Version number**: `1`
   - **Version name**: `1.0.0`
5. Click the green **Run workflow** button. The build takes about 5–10 minutes.
6. When it shows a green ✓, click the run → scroll to **Artifacts** → download **deutsch-master-test-app-v1.0.0**.
   It's a `.zip` containing `app-debug.apk`.

## 2. Install the test app on your phone
1. Send `app-debug.apk` to your phone (Google Drive, email to yourself, or USB).
2. Tap the file. Android asks to allow installing apps from this source: **Settings → Allow**.
3. Tap **Install**, then **Open**.

Each test build is signed with a temporary key, so to install a newer test build, **uninstall the old one first**.
(Uninstalling also deletes your test progress, as designed.)

## 3. Publish on Google Play
Google Play needs a **signed App Bundle (`.aab`)**, made with your own permanent signing key.

### 3a. Create your signing key (once)
You need a keystore file. Keep it and its passwords **safe forever**: you need the same key for every update.
- With Java installed: `keytool -genkeypair -v -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000`
- Or ask for help to create one.

Never upload the keystore file itself to GitHub.

### 3b. Add the key to GitHub as secrets
Repository → **Settings → Secrets and variables → Actions → New repository secret**. Add four secrets:

| Name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the keystore file converted to base64 text (`base64 -w0 upload.keystore` on Linux/Mac, or `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.keystore"))` in PowerShell) |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore password |
| `ANDROID_KEY_ALIAS` | `upload` (or the alias you chose) |
| `ANDROID_KEY_PASSWORD` | the key password (often the same as the keystore password) |

### 3c. Build and upload
1. Run **Build Android app** again. With the secrets set, it also produces **deutsch-master-play-store-…** containing `app-release.aab`.
2. In **Google Play Console** (one-time US$25) → **Create app** → upload the `.aab` to **Internal testing** first.
3. Turn on **Play App Signing** when asked (recommended).
4. For each later update, run the workflow with a **higher version number** (2, 3, …).

### Store listing notes
- **Data safety form**: the app collects no personal data. Learning progress is stored only on the device and is
  not shared. Contact messages are only sent if the user writes one on the website's contact page.
- **Ads**: declare *no ads* (the app doesn't show AdSense).
- Screenshots: take them from the test app. Icon: `public/icons/icon-512.png`.

## Changing the website address later
Run the workflow again with the new address. The address is written into `mobile/capacitor.config.json` and
`mobile/www/offline.html` during the build.

## Building locally (optional, for developers)
Requires Node 24+, JDK 21 and the Android SDK (Android Studio):
```bash
cd mobile
npm ci
node scripts/set-site-url.mjs https://your-site.vercel.app
npx cap sync android
cd android && ./gradlew assembleDebug    # → app/build/outputs/apk/debug/app-debug.apk
```
