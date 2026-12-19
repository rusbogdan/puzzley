# Puzzley for iPhone and iPad

The candidate uses SwiftUI and WKWebView with a local folder reference to `../out/mobile`. Keep that folder beside the project as supplied in the handoff ZIP. When working from source, run `npm ci`, `npx playwright install chromium` and `npm run build:store` from the repository root before opening Xcode.

## Build on macOS

Use [Apple's currently required toolchain](https://developer.apple.com/support/upcoming-requirements/) with the iOS 26 SDK or newer. From the extracted root, run an unsigned simulator build first.

```sh
xcodebuild -project ios/Puzzley.xcodeproj -scheme Puzzley \
  -configuration Debug -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath out/DerivedData CODE_SIGNING_ALLOWED=NO build
```

Open `ios/Puzzley.xcodeproj`, choose the Puzzley scheme and run on an iPhone simulator and iPad simulator. Check that the built app contains the mobile folder and 324 WebP assets. Use physical devices for camera, photo picker, interruptions, memory, sound and power testing. Confirm persistence after a cold launch, a store update and low memory eviction. Check the narrowest supported iPad window and both landscape directions. Verify gameplay works offline with all photo permissions denied. The minimum deployment target is iOS 16.

## Archive

1. Confirm the publisher owns the proposed bundle ID `com.rusbogdan.puzzley`. Select the correct team under Signing & Capabilities. The prepared marketing version is 0.5.0 and build number is 5. Confirm availability or increment before archiving.
2. Review the camera and library purpose strings in English and Romanian. Review the privacy manifest against the final archive and any changes. Verify app privacy, content ratings and audience declarations in App Store Connect. Decide separately whether to use the Kids category and review parental gates and media access for that choice.
3. Choose a generic iOS device and Product → Archive. Inspect the Organizer privacy report, validate, then distribute to TestFlight after publisher approval. Test the exact build and replace preview images with native screenshots.
4. Use the reviewed support and privacy URLs and the listing drafts. Complete publisher agreements and any regional declarations before submission.

This source package has no provisioning profile, signing identity, App Store record or verified iOS archive. Browser WebKit testing does not validate Swift compilation, WKWebView entitlements or native lifecycle behavior.
