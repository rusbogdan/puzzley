# Puzzley

A touch-first jigsaw game for little hands. The web game is a static, self-contained app in [web/](web/). Open `web/index.html` in a recent browser, or run:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open <http://127.0.0.1:8080/>. No npm install, sign-in or image upload is needed to play. See [the web guide](web/README.md) for controls, private photos, online images, puzzle cuts and browser tests.

## Test Puzzley 0.2.0

- [Download the Android debug APK](downloads/puzzley-v0.2.0-debug.apk)
- [Download the offline browser build](downloads/puzzley-v0.2.0-web.html) and open it locally
- [Android build instructions](android/README.md) · [Google Play preparation](store/README.md)

The APK runs immersive fullscreen with safe cutout padding and an Android 5.0 (API 21) install floor. The game requires a suitably updated Android System WebView. The portable game was also smoke-tested in Chromium 92, not on a physical Android 5 device. The gallery artwork is generated from SVG; the draggable board rasterizes it at an adaptive resolution for smooth play.
