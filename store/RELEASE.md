> Historical kit. Use [publication.md](../publication.md) for the current candidate. Earlier signing and testing claims apply only to the old kit.

# Puzzley 0.5.1 · release candidate report

Alidomia is now visible beneath the Puzzley wordmark in both languages. Existing progress uses the previous storage key for continuity. The previous builds in downloads remain unchanged. The candidate uses build number 6 and the existing Android identifier com.rusbogdan.puzzley. The same identifier is proposed for iOS. Check both consoles for ownership and version availability.

The downloadable 0.5.1 APK is the separately signed Puzzley Preview variant. It shares the candidate's offline assets and uses com.rusbogdan.puzzley.preview so phone testers can keep their previous installation. The Play bundle retains its original application identifier.

## Art and sound

The gallery contains 162 scenes across nine books. The vector source uses shared drawings for the cast, scenery and props, with individual staging in web/gallery.js. Changes include the new Aru cover, poseable unicorn layers, redrawn eyes, horns, expressions, costume details, lighting, clouds, foliage, water, sky and indoor decoration. Several compositions were reframed. Many original poses, objects and layouts remain. All existing save identifiers and English and Romanian puzzle titles are retained.

Five original tunes now have a quieter menu arrangement, musical phrasing, chord-aware answers, instrumental variation in the second pass and reduced synthesis on constrained hardware. Each keeps its place across the menu and game. Offline stereo rendering of both passes yielded peaks of 0.112–0.130 and RMS of 0.016–0.025 before the master gain. The separate 50-second listening sample uses ten seconds of each tune with level matching and fades.

## Rendering choice

Keep SVG for authoring. Bake 1600 × 1200 masters and 400 × 300 thumbnails into the store packages as WebP. This uses 35.73 MiB of artwork and avoids runtime SVG generation in both app shells. The standalone web game still generates SVG and flattens it once for gameplay. Both versions use one shared source bitmap and cached clipped sprites. Drag and pan draws are coalesced to animation frames. There is no continuous board redraw while idle.

Baseline measurements from 0.5.0, before the name change. Median of nine illustrations in headless desktop Chromium, 1024 × 768 viewport at 2× density, 100 classic pieces. The comparison holds sprite resolution constant at 4/3 for a fair comparison. It models the previous repeated vector draw using the new art. Setup includes decode, cut and forced canvas readback. The guide benchmark times only guide drawing plus readback over 12 iterations, excluding other game work. Values vary by renderer and machine.

| Path | Setup | Guide draw | Sprite storage |
| --- | ---: | ---: | ---: |
| Repeated SVG | 439.9 ms | 65.57 ms | 11.31 MiB |
| Web, one raster sheet | 181.1 ms | 3.69 ms | 11.30 MiB |
| Store WebP | 112.7 ms | 3.53 ms | 11.31 MiB |

Reported memory covers sprite pixels only. Decoding a full WebP to RGBA can add 7.32 MiB. The screen buffer, gallery, masks and browser overhead are separate. At four or fewer reported logical processors or 4 GiB or less reported device memory, the game caps board density at 1.5×, uses 1× sprites, removes idle piece blur, limits particles and trims synthesizer voices. This is a heuristic. Device characteristics may be unavailable.

## Verification

- All 162 SVG masters and thumbnails decoded with distinct rendered scenes, opaque backgrounds, valid references and unchanged catalogue IDs. Tested the exported single HTML file as well.
- Browser tests covered mouse and touch input, 20 cut/count/orientation combinations, joined group collisions, 100 pieces, quarter turns, guides, music switching, saved scores, timing, photo inputs, and offline behavior.
- Both Chromium and WebKit decoded the complete store pack. Both passed gallery, options, music, language, 100-piece animal cuts, guide, zoom, hints, rotation of the viewport, return to menu and local privacy navigation at 320×568, 568×320, 360×640, 640×360, 390×844, 844×390, 412×915, 768×1024, 1024×768 and 1280×800. Also exercised simulated two-core mode, a 10-piece finish, and a local test picture.
- Android was compiled with SDK 36. Bundletool validated the signed Play bundle and jarsigner verified the signature against the local upload certificate. The manifest targets API 36 with no internet permission. A universal test APK built from the same unsigned bundle ran on an Android 14 emulator with a test certificate. The gallery, both languages, game, hint-assisted finish and saved progress after restart were exercised. An early launch during emulator startup stalled. The game launched successfully after boot. A different signing certificate can prevent updates over an existing installation. Use a separate device or profile for testing to preserve progress.
- The iOS project structure, resource references, scheme and property lists were checked on Windows. The native build has not run. The iOS screenshot drafts use browser rendering. The Play kit uses Android emulator captures.

## Reproduce

From the repository root with Node 22.14 or compatible, npm, Python 3.10+ and OpenSSL on PATH, run the following. On Windows, Git for Windows includes OpenSSL in its usr/bin directory.

```sh
npm ci
npx playwright install chromium webkit
npm test
npm run build:store
npm run test:store
node tests/render.cjs
node scripts/screenshots.cjs
python scripts/export-web.py out/Puzzley-0.5.1.html
```

With JDK 17, Android SDK 36, ANDROID_SDK_ROOT and BUNDLETOOL_JAR configured, run `python android/build-store.py` after baking. For iOS see [the Xcode instructions](../ios/README.md).

## Remaining publisher checks

1. Confirm publishing rights, IDs, version numbers, organization and contact details, audience bands, content ratings and any child-directed app obligations. Review the [Google Play checklist](README.md) and [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/). Confirm the current [Play target](https://developer.android.com/google/play/requirements/target-sdk) and [Apple SDK requirements](https://developer.apple.com/support/upcoming-requirements/) before upload.
2. Review the published [support](https://rusbogdan.github.io/puzzley/support.html) and [privacy](https://rusbogdan.github.io/puzzley/privacy.html) pages against the final distribution. Review Data safety, App Privacy, privacy manifests, region-specific disclosures and the final permission set.
3. Build iOS on a Mac. Validate signing and perform native tests on both platforms. Include real camera and photo picker use, permission denial, HEIC photos, safe areas, orientation, audio interruptions, sleep, memory pressure, offline relaunch, and progress after updating. Verify any unexpectedly large imported photo is rejected cleanly.
4. Measure energy on an older Android phone and the oldest supported iPhone available. Compare equal brightness and audio levels across a ten-minute idle menu, a ten-minute 100-piece game with guide and repeated drags, and ten minutes backgrounded. Repeat muted. Record CPU, memory, thermal state, dropped frames and battery use with Android Studio Profiler or Perfetto and Xcode Instruments. Browser timings do not establish device battery life.
5. Follow the [Play walkthrough](PLAY-GUIDE.md) for internal testing and review. Capture native iOS screenshots, archive with the publisher's team and test via TestFlight. No store upload or submission has been made.
