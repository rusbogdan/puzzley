# Play Puzzley in a browser

## Phone downloads for 0.5.0

1. [Download the zipped web game](https://github.com/rusbogdan/puzzley/raw/refs/heads/main/downloads/puzzley-v0.5.0-web.zip). In Files or Downloads, extract the archive and open `puzzley-v0.5.0-web.html` in your browser. The nine storybooks and music are included. Tap a control to start the music.
2. If the phone previews the HTML as text or blocks scripts, use the local-network instructions below. The [single HTML file](https://raw.githubusercontent.com/rusbogdan/puzzley/main/downloads/puzzley-v0.5.0-web.html) also works when saved locally and opened in a compatible desktop browser.
3. On Android, [download the preview APK](https://github.com/rusbogdan/puzzley/raw/refs/heads/main/downloads/puzzley-v0.5.0-debug.apk) to test the optimized offline gallery, camera and photo picker. Open **Puzzley Preview**. Your existing Puzzley installation and its progress stay separate. The browser build additionally supports importing an online image.

## Run locally

Open `web/index.html` in a current desktop browser. For local-network testing, run `python3 -m http.server 8000 --bind 0.0.0.0 --directory web` in a trusted network, then open `http://<computer-LAN-IP>:8000` on your phone. The Android debug build is the recommended phone camera test; browser camera options vary by browser, installation and security context.

For one portable file, run `python3 scripts/export-web.py` from the checkout and open `out/puzzley-web.html` in the browser. The file embeds the same code, art, sound generation and licensed font. Bundled pictures work offline. For remote pictures use a direct HTTPS image that allows browser cross-origin use, or save the image and open it through the device file picker.
