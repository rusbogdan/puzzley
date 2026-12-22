# Puzzley publication

Candidate 0.5.3 (build 8) for Android and iOS. Production application ID and proposed Apple bundle ID **com.rusbogdan.puzzley**. Both test shells append **.preview**. The iOS deployment floor is 16.0 on iPhone and iPad. Android installs from API 21 with WebView 88 or newer and targets API 36. No optional Apple entitlements are needed. Xcode supplies the ordinary signing entitlements.

This guide supersedes older download and release notes. The checked-in store images are Chromium browser previews. There is no evidence of a native Apple build, store signature, submission or approval for this candidate.

## 1. Freeze and preflight

Publisher check before signing — confirm control of both identifiers, the actual publisher entity, store records and **all** previously uploaded numbers, including drafts and test tracks. These are proposed increments. If taken, increment both platforms before testing again. Update AndroidManifest.xml under android, both target configurations in ios/Puzzley.xcodeproj/project.pbxproj, package.json and package-lock.json together. Preserve package names, application origins and storage keys. Record the Git SHA with each private handoff.

From a clean checkout use Python 3.10+, Node 24, npm and JDK 21. Install Android SDK platform 36, Build Tools 36.0.0 and [bundletool 1.18.2](https://github.com/google/bundletool/releases/tag/1.18.2). Install Playwright system dependencies where needed. Downloads are development prerequisites. The games run offline.

```sh
git rev-parse HEAD
npm ci
npx playwright install chromium webkit
python3 scripts/publish.py preflight
npm test
npm run test:layout
javac -encoding UTF-8 -d out/java android/src/com/rusbogdan/puzzley/NativeLanguage.java tests/NativeLanguageTest.java
java -cp out/java com.rusbogdan.puzzley.NativeLanguageTest
```

On Windows replace `python3` with `py -3`. Use a trusted local terminal. Set absolute paths for your installation.

```sh
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export BUNDLETOOL_JAR="$HOME/tools/bundletool-all-1.18.2.jar"
```

```powershell
$env:ANDROID_SDK_ROOT = "$env:LOCALAPPDATA\Android\Sdk"
$env:BUNDLETOOL_JAR = "$HOME\tools\bundletool-all-1.18.2.jar"
```

## 2. Android packaging and tests

```sh
python3 scripts/publish.py android
python3 scripts/publish.py verify
node tests/locale.cjs out/mobile/index.html
npm run test:store
adb install -r out/puzzley-preview.apk
```

The build refreshes generated `out/mobile`, compiles Java and DEX, validates both bundle variants and checks the release manifest, asset bytes, APK identity, test signature and SDK levels. Inspect `out/puzzley-play-unsigned.xml` and `out/preview-badging.txt`. No requested permissions are expected. The release AAB contains no native libraries. The preview key in ignored `out/android-test.jks` is disposable and for local tests only. Keep it locally to update your own preview. A different preview certificate prevents in-place upgrades. Use a separate test device or profile to preserve old progress.

`out/puzzley-0.5.3-8-android.zip` contains the same three files as `out/puzzley-0.5.3-8/`. Verify SHA256SUMS with `sha256sum -c SHA256SUMS` in that directory, `shasum -a 256 -c SHA256SUMS` on macOS or compare `Get-FileHash *.aab,*.apk` in PowerShell. Hashes are per build. Test keys and browser encoders can change the bytes. Preserve the approved output before rebuilding.

```text
2a8372cd95db629d4acd66be9406e9ae1124defd7301470ccdf7f1ae1e1d6e4a  puzzley-play-unsigned.aab
3250b35586cacc1ef0f239cd956a339caf23dfd04b82a0e8d6b626fbcffd139b  puzzley-preview.apk
```

### Publisher signing and Play tests

1. In Play Console, select the existing record or create the game under the authorized account. Verify the package, developer verification association and Play App Signing setup under App integrity. Confirm the **upload** certificate SHA-256 separately from the app signing certificate. Confirm the approved identity and backup with the publisher. If unavailable, stop for the official recovery or first-time setup process. Never reuse a debug key or generate a substitute.
2. On the authorized machine use the approved external keystore. Replace the path, alias and fingerprint. The commands prompt locally for passwords. Do not paste credentials into chat, source, command arguments or logs.

```sh
python3 scripts/publish.py sign --keystore "/private/upload.p12" --alias APPROVED_ALIAS --fingerprint "PLAY_UPLOAD_CERT_SHA256"
```

The script compares the public certificate before signing, verifies the signature with jarsigner, revalidates the bundle and prints the SHA-256 of `out/puzzley-0.5.3-8/puzzley-0.5.3-8-upload.aab`. Keep it private. A failure leaves any pending file for inspection. No script submits a build.

For the existing Windows DPAPI workflow, use the publisher profile with its original protected files. Compare the upload certificate to Play first. Run `pwsh -File android/sign-upload.ps1` without any key creation switch. Check the printed hash of `out/Puzzley-Play.aab`, then run `keytool -printcert -jarfile out/Puzzley-Play.aab` and compare again. Keep the protected backup offline.

3. After owner approval create an internal testing release, upload only the verified signed AAB, check the processing report, install from Play with authorized testers and review pre-launch findings. Resolve signing, permission or compatibility changes. Promote the tested build without reusing an uploaded code for a rebuild. For [new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465) created after November 13, 2023, complete the required closed test with at least 12 testers opted in continuously for 14 days and apply for production access. Check account-specific requirements directly.

## 3. iPhone and iPad on macOS

Use [Xcode 26 or newer with iOS/iPadOS SDK 26 or newer](https://developer.apple.com/support/upcoming-requirements/). Install an iPhone and an iPad runtime. The simulator command restages offline resources, checks the SDK, lints plists, builds Debug without a signing identity and verifies the embedded files and IDs.

```sh
python3 scripts/publish.py simulator
xcrun simctl list devices available
# Boot a chosen simulator in Xcode. Repeat on the other device class.
xcrun simctl install booted out/DerivedData/Build/Products/Debug-iphonesimulator/Puzzley.app
xcrun simctl launch booted com.rusbogdan.puzzley.preview
```

Only the publisher can confirm Developer Program membership, agreements and legal contacts, register the explicit App ID, create or match the App Store Connect record and SKU, and approve the distribution identity. Use the approved team, local signing assets and provisioning profiles in Xcode. Run real devices from the shared Puzzley scheme. The following command requires a configured team and signing access.

```sh
export DEVELOPMENT_TEAM="TEAM_ID_FROM_APPLE"
python3 scripts/publish.py archive && open out/puzzley-0.5.3-8.xcarchive
```

**If any build, verification or export step fails, stop.** An archive folder alone proves nothing about validity. Do not upload it or continue in Organizer. Keep the log, archive, any partial export and matching `out/mobile` together in the original checkout. Compare the reported file under `Products/Applications/Puzzley.app/mobile/` inside the archive with the same relative path under `out/mobile/`. Correct the cause, then use a fresh checkout of the reviewed revision with an empty output directory. Repeat dependency setup, simulator verification and the archive command there. The script refuses existing archive and export paths before restaging. Proceed only after a successful exit and a printed IPA hash.

Run `python3 -m unittest discover -s tests -p test_ios_bundle.py` on any platform to exercise the verifier with temporary app folders. This does not run Xcode.

The Release archive is checked with codesign and its bundled assets are compared against staging. Local export writes `out/puzzley-0.5.3-8-export/` and prints the IPA hash. Preserve the archive and symbols. If export fails, inspect the archive and provisioning in Organizer. Review the privacy report and entitlements there, then use **Validate App**. Local verification cannot establish App Store acceptance. With separate approval choose Distribute App → App Store Connect, keep the tested number, complete export compliance, wait for processing, invite internal TestFlight users and test the exact build. External beta testing may require review.

## 4. Devices, languages and listing

Fresh installs choose the first supported English or Romanian OS language, then English if neither matches. Test English, Romanian, French followed by Romanian, and an unsupported-only list. Change language, background, force quit, restart, return to System and change OS language. Check Ă Â Î Ș Ț and lowercase forms, symbol fallback, accessibility labels with VoiceOver and TalkBack, smallest screen and tablet windows, cutouts, rotation, sound interruptions, offline cold start, long sessions, memory, saves and upgrades from an older signed build. Record device, OS and pass/fail for each. Do not claim screen-reader support solely from labels.

Use the EN/RO button to select System, English or Română. Completion and best stars stay in the original catalogue keys. Test all five counts, both cut styles, rotation, timed and untimed play, and clear-progress confirmation. Tap Privacy from the lobby. Check optional Gallery and Camera with permission denied, cancellation, no camera, invalid types, oversized files and process interruption. The OS controls picker and permission language. Apple purpose strings are in en.lproj and ro.lproj. On Android the external camera gets temporary URI access to a private cache file. Review cleanup and child safeguards for both system actions. No broad media permission is requested. The age band tunes timing for this session only. Never package the network-enabled web or developer variant.

Use `store/listings.json` for en-US and ro-RO. Map the English and Romanian fields to each console's locale names. Use short and full on Play, subtitle, full and keywords on Apple, review for reviewer instructions, and release-notes for Play or Apple updates. Apple may omit What's New for a first release. Supply a real private reviewer contact and current legal copyright. Recheck rights to every illustration, music track, name and font including Nunito under web/OFL.txt.

- Use `store/media/icon-512.png` and `store/media/feature-1024x500.png` for Play and the opaque 1024 AppIcon in the Xcode asset catalog for Apple. Brand graphics contain only the shared brand or artwork.
- `python3 scripts/publish.py screens` rebuilds the review set in `store/browser-previews/{en-US,ro-RO}/`. It overwrites those drafts. Each language has eight gameplay scenes per profile. Phone and 7-inch tablet are 1920×1080, 10-inch tablet 2560×1440, iPhone 6.9-inch 2868×1320 and iPad 13-inch 2752×2064. The capture script uses the real board engine to place about 80% of 36, 64 and 100 pieces around the central characters. Keep faces intact when recapturing.
- Before submission recapture actual localized builds. On a booted simulator use `xcrun simctl io booted screenshot out/scene.png`. On Android use `adb shell screencap -p /sdcard/scene.png` then `adb pull /sdcard/scene.png out/scene.png`. Check orientation, safe areas, legibility, no alpha and no private photos or notifications. [Apple screenshot sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) allow 1–10 per set. [Google assets](https://support.google.com/googleplay/android-developer/answer/9866151) allow up to eight per device type. Use at least two overall and four or more for each supported phone and tablet group. Recheck any additional required slots.

## 5. Publisher declarations and release

1. Review the bilingual [privacy source](store/privacy.html) and [support source](store/support.html) with TIMEL.ES SRL, office@timel.es. Publish the approved HTML to a stable, public, non-geoblocked HTTPS host and open both pages and links signed out on mobile. Proposed URLs are `https://rusbogdan.github.io/puzzley/privacy.html` and `https://rusbogdan.github.io/puzzley/support.html`. Check hosting and ownership first. A feature branch does not deploy pages. Use the confirmed URLs in both records. Supply the real support email. Keep outbound links away from child gameplay.
2. Confirm all account agreements, entity and trader information directly. Earlier Google verification reports do not establish current dashboard status or [Apple EU trader verification](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/). Select authorized territories, price and tax setup, meet local game licensing and ratings rules or exclude unapproved regions. Review encryption/export compliance, rights and accessibility claims against the actual binaries.
3. Proposed category Games / Puzzle. The playful art and simple controls may appeal to children. Low content risk is a working assessment only. Complete Apple's current age questionnaire and Google's IARC, target age, app access, ads, government, health and other applicable forms. No sign-in, ads, purchases, chat, gambling or user sharing are expected. Select audiences honestly. For any included child audience apply [Play Families](https://support.google.com/googleplay/android-developer/answer/9893335). Assess COPPA, GDPR and local child privacy duties. If choosing Apple Kids, select the appropriate age band and review parental gates for external actions and restrictions on third-party analytics, ads and data under [Apple guidelines 1.3 and 5.1](https://developer.apple.com/app-store/review/guidelines/). Resolve any need for a gate before submission. Do not market as Kids without approval.
4. Complete [Play Data safety and privacy](https://support.google.com/googleplay/android-developer/answer/10144311) and [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/) after auditing the final archive and any support handling. Expected game behavior is on-device processing, no data sent to the publisher, no sharing, tracking, analytics, third-party SDKs or ad ID. Local progress and preferences clear with app storage or removal. Check OS backups and review required-reason APIs again if dependencies change. Do not certify from this draft alone.
5. Recheck [Play target API policy](https://support.google.com/googleplay/android-developer/answer/11926878) and Apple requirements at upload. Compare metadata and screenshots with the exact build. Owner reviews tester feedback and approves [Apple submission](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/) and Play production changes separately. Choose manual release or managed publishing where available. Confirm countries before rollout, monitor crashes and support, pause if necessary and use fresh numbers for fixes. No agreements, enrollment, upload, review submission or rollout is automated.


## Candidate verification record

Linux, Node 24, JDK 21, Android platform 36, Build Tools 36.0.0, bundletool 1.18.2. The Chromium runs used a standalone headless executable because the Playwright browser CDN was inaccessible. To reproduce the Chromium subset only, export CHROMIUM_ONLY=1 for npm test and test:layout. Leave it unset for the normal full matrix. Use `node tests/cold-start.cjs` and `node tests/store.cjs chromium` after packaging.

- Android build and verify passed with no requested permissions. The test signature verified under APK schemes v1, v2 and v3. Both variants matched the staged game files. Five Java locale fallback cases passed.
- Chromium layout passed three cases at 67 DPR 1 and six DPR 3 viewports each, 219 case/viewport combinations. Media validation passed 80 distinct JPEGs, three PNGs, two localized listings and two bilingual source pages.
- Chromium passed 15 reported npm test groups, including 255 translation pairs, 162 stable catalogue entries, 324 artwork decodes, 20 cut combinations, 32 rotation fixtures, 60 challenge cases and five track renders. Language tests passed on web, staged store and single-file export. The staged store passed three persistent launches and ten viewports. The offline pack contains 324 WebP files.
- Static checks parsed the Xcode project, scheme and plists. Linux did not run Swift, Xcode, simulator, Apple validation or export. WebKit, native Android runtime, real device upgrades, production signing, portal records, live policy URLs, tester access and store review remain unverified. The proposed numbers and compliance responses need publisher confirmation.
