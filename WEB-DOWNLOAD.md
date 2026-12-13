# Play Puzzley in a browser

Open `web/index.html` in a current desktop browser. For local-network testing, run `python3 -m http.server 8000 --bind 0.0.0.0 --directory web` in a trusted network, then open `http://<computer-LAN-IP>:8000` on your phone. The Android debug build is the recommended phone camera test; browser camera options vary by browser, installation and security context.

For one portable file, run `python3 scripts/export-web.py` from the checkout and open `out/puzzley-web.html` in the browser. The file embeds the same code, art, sound generation and licensed font. Bundled pictures work offline. For remote pictures use a direct HTTPS image that allows browser cross-origin use, or save the image and open it through the device file picker.
