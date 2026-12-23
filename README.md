# Puzzley

[Current store candidate and publisher checklist](publication.md). The public downloads below are earlier builds.

## Test 0.5.2 on your phone

- [Download Puzzley Preview for Android](https://github.com/rusbogdan/puzzley/raw/refs/heads/main/downloads/puzzley-v0.5.2-debug.apk) (36 MiB). It runs offline and installs alongside Puzzley 0.4.0. Each app keeps its own progress.
- [Download the browser game as a ZIP](https://github.com/rusbogdan/puzzley/raw/refs/heads/main/downloads/puzzley-v0.5.2-web.zip) and extract the HTML file. Open it in a browser that runs local JavaScript. You can also [save the single HTML file](https://raw.githubusercontent.com/rusbogdan/puzzley/main/downloads/puzzley-v0.5.2-web.html) directly.
- [Phone testing guide](WEB-DOWNLOAD.md) · [SHA-256 checksums](downloads/SHA256SUMS)

[Support](https://rusbogdan.github.io/puzzley/support.html) · [Store privacy policy](https://rusbogdan.github.io/puzzley/privacy.html) · [Play Console walkthrough](store/PLAY-GUIDE.md)

The board now reserves space for the controls. Rotating or resizing fits the whole picture and all loose groups again, keeping your progress. Use the zoom buttons to inspect details and Fit to return to the whole puzzle.

Run `npm run test:layout` to check a gallery puzzle and two custom photo formats through 67 viewport sizes in Chromium and WebKit, plus six high-density cases with simulated cutouts and system bars. Pass a standalone file to `node tests/layout.cjs` to check an offline export.

## Run from source

A touch-first jigsaw game for little hands. The web game is a static, self-contained app in [web/](web/). Open `web/index.html` in a recent browser, or run:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open <http://127.0.0.1:8080/>. No npm install, sign-in or image upload is needed to play. See [the web guide](web/README.md) for controls, private photos, online images, puzzle cuts and browser tests.

## 0.6.0 mobile candidate · 31 languages

[Meet the Alidomia universe](docs/alidomia.md). The current source includes the new storybook art and arrangements. See the [publisher guide](publication.md) for reproduction steps, benchmarks and outstanding device tests. Run `npm ci`, `npx playwright install chromium webkit`, `npm run build:store` and `npm run test:store` to prepare the offline assets in out/mobile. Those assets are shared by [Android](android/README.md) and [iOS](ios/README.md).

## Previous downloads for 0.4.0


- [Download the Android debug APK](downloads/puzzley-v0.4.0-debug.apk)
- [Download the offline browser build](downloads/puzzley-v0.4.0-web.html) and open it locally
- [Android build instructions](android/README.md) · [Google Play preparation](store/README.md)

The APK runs immersive fullscreen with safe cutout padding and an Android 5.0 (API 21) install floor. The game requires a suitably updated Android System WebView. The portable game was also smoke-tested in Chromium 92, not on a physical Android 5 device. The gallery artwork is generated from SVG; the draggable board rasterizes it at an adaptive resolution for smooth play.
