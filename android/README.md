# Puzzley Android debug build

## Downloadable 0.5.2 preview

The [phone APK](../downloads/puzzley-v0.5.2-debug.apk) uses the offline store assets. Its test certificate differs from the original 0.4.0 APK, so it uses `com.rusbogdan.puzzley.preview` and the label **Puzzley Preview**. This keeps the original installation and progress intact. To reproduce it, follow the Google Play candidate setup below, run `npm run build:store`, then `python android/build-store.py --preview`. The output is `out/puzzley-preview.apk`. Keep the local test keystore in the ignored out directory for future preview upgrades.

## Network-enabled developer build

This is a small native Android shell around the same game in `web/`, without remote code, analytics, a server, or an account. Preset puzzles and local photos work without a network connection. A web URL requires a directly accessible HTTPS image that allows browser cross-origin use. The site hosting that image sees the request; Puzzley does not run an image proxy or upload photos.

The Android package can install from Android 5.0 (API 21), with Chromium-based Android System WebView 88 or later required for play. An old factory WebView may need an update. This install floor is not a physical-device compatibility claim. Use a currently security-supported Android release for ordinary online use. The photo button uses Android's document picker. The camera button delegates to the device camera app, with a temporary file in Puzzley’s private cache; it asks for no camera permission itself. Browse mode falls back to the file picker when no camera app can be launched. After taking a photo, the temporary capture remains in private cache until Android clears it or Puzzley removes it on a later launch after one day.

## Build locally

Install a JDK and Android SDK command-line tools, then install `platforms;android-36` and `build-tools;36.0.0` using SDK Manager. From the repository root in Bash (Linux/macOS or WSL with the matching Linux SDK):

```bash
export ANDROID_SDK_ROOT=/path/to/android/sdk
bash android/build-debug.sh
```

The script compiles Java, creates DEX and resources, aligns the archive, signs it with a local debug key, then verifies alignment and signature. It writes `out/puzzley-debug.apk` by default. Keep the same private debug key if you need to install later builds over this one. Do not commit the key, the output directory, or personal puzzle images. This APK is for local testing, not Play Store distribution. Review the Android install prompt and only install an APK you expect from this project.

Optional USB install with Android SDK Platform Tools and a device you control:

```bash
adb install -r out/puzzley-debug.apk
```

Physical-device smoke checklist: open a preset offline, make a two-piece match, import a gallery picture, take a photo, cancel the picker, switch portrait/landscape, and try a compatible HTTPS image. Verify that native camera or gallery dismissal returns directly to the board.

## Google Play candidate

The current new-app requirement is Android 16 (API 36). See [Google's target API guidance](https://support.google.com/googleplay/android-developer/answer/11926878).
Install Node.js, Python 3.10+ and JDK 17. Download the official [bundletool](https://github.com/google/bundletool/releases) CLI JAR, then run:

```bash
export ANDROID_SDK_ROOT=/path/to/android/sdk
export BUNDLETOOL_JAR=/path/to/bundletool-all.jar
npm ci
npx playwright install chromium
bash android/build-play-bundle.sh
```

This produces a validated **unsigned** `out/puzzley-play-unsigned.aab`. The app uses the same gallery and game logic as the debug build but disables external URLs, omits Internet permission, and bundles its privacy policy. The authorized publisher signs the AAB with its Play upload certificate, not the debug key, before uploading. See [release preparation](../store/README.md).

On Windows with the same environment variables set in PowerShell, use `npm.cmd ci`, `npx.cmd playwright install chromium`, `npm.cmd run build:store` and `python android/build-store.py`. The store uses the pre-baked local WebP gallery. See the [mobile release report](../store/RELEASE.md).

## Signing on Windows

After building the offline bundle, run `pwsh -File android/sign-upload.ps1` from the repository root to sign and verify `out/Puzzley-Play.aab`. The command reuses the publisher's upload key on this Windows profile. Only use `-CreateKey` for the first initialization of a new upload identity. Never regenerate it for routine updates. Back up the key separately as described in the [Play walkthrough](../store/PLAY-GUIDE.md). Never commit a keystore, password or signed bundle.
