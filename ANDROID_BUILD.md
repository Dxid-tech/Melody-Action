# Packaging & Compiling Melody into a Native Android APK

This repository is pre-configured with **Google Capacitor** and **PWA standards** to compile Melody into a fully functional, high-performance, native Android application.

Below are the two recommended methods to generate your `.apk` (for installation and testing) or `.aab` (for submitting to the Google Play Store).

---

## Method 1: Local Compilation with Capacitor & Android Studio (Recommended)

This method embeds your web app into a high-performance native container. It runs fully offline, handles system audio controls natively, and allows direct compilation from your local development environment.

### Prerequisites
1. Install **Node.js** (v18+) and **NPM**.
2. Install **Android Studio** (includes the Android SDK and build tools).

### Step-by-Step Build Instructions

1. **Clone / Export your code** to your local machine (using AI Studio's settings menu > Export to GitHub or ZIP).
2. **Install local dependencies**:
   ```bash
   npm install
   ```
3. **Build the production web assets**:
   ```bash
   npm run build
   ```
   *This generates the optimized bundle in the `/dist` directory.*

4. **Initialize Capacitor Android Platform** (first-time only):
   ```bash
   npx cap add android
   ```

5. **Sync your compiled code into the Android workspace**:
   ```bash
   npx cap sync
   ```
   *Run this command every time you make changes to the source code and rebuild (`npm run build`).*

6. **Open the project in Android Studio**:
   ```bash
   npx cap open android
   ```

7. **Compile the APK**:
   - Once Android Studio finishes indexing the project, click **Build** in the top menu.
   - Select **Build Bundle(s) / APK(s)** > **Build APK(s)**.
   - Once the build finishes, a notification will appear. Click **Locate** to open the folder containing your brand new `app-debug.apk` file!
   - Copy this `.apk` file to your Android phone and install it.

---

## Method 2: Instant Cloud Compilation via PWABuilder

If you do not have Android Studio installed or want an instant, zero-code APK generation, you can use **PWABuilder** (an open-source cloud packaging service backed by Microsoft and Google).

1. Ensure your application is deployed or accessible via a public URL (such as your AI Studio Shared App URL).
2. Open [PWABuilder.com](https://www.pwabuilder.com/).
3. Paste your app's public URL in the input field and click **Start**.
4. PWABuilder will scan your manifest (`/manifest.webmanifest`) and PWA assets.
5. Click **Package for Store** > **Android**.
6. Customize your App ID, Version, and App Name (or use the pre-configured options), then click **Generate**.
7. Download the ZIP file containing:
   - `app-release-signed.apk` (sideload directly on any Android device).
   - `app-release.aab` (upload directly to the Google Play Console).

---

## Method 3: Direct WebAPK Install (No Compilation Needed)

Because Melody has standard-compliant PWA registration:
1. Open your shared app URL in **Google Chrome** on your Android device.
2. Tap the browser's menu button **(⋮ 3 vertical dots)** at the top right.
3. Select **Install App** or **Add to Home screen**.
4. Google Chrome will compile, sign, and provision an official native Android **WebAPK** directly onto your phone. It will integrate perfectly with your app drawer, notifications, and system launcher!
