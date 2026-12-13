# Play Puzzley

Open `index.html` in a recent browser. The artwork, scripts, typeface and synthesized music are all local. No build step, service worker, remote library, analytics, account or backend. Keep the files together, including [Nunito’s SIL Open Font License](OFL.txt). The included WOFF is a Latin/Romanian subset of Nunito Bold.

- Use the picture-book selector to browse **nine worlds of 18 pictures** each. The arrows below the pictures move through three pages of six. Use **My photo** for your own picture. **RO / EN** switches languages.
- Choose **10, 20, 36, 64 or 100** total pieces. **Classic** creates complementary randomly varied Bézier tabs. **Animal cuts** adds removable silhouettes (cat, rabbit, unicorn, butterfly) and their matching frames. At 10 pieces this is nine tiles plus one silhouette, not eleven.
- Drag a piece upward from the shuffled tray. Alternatively, tap it and then tap its destination. Swipe horizontally along the tray or use the arrow buttons to see more.
- Join neighbors anywhere on the table. The faded picture gives an optional target: nearby pieces also snap to their home positions. You can pick up and move an entire joined group. Dropping on unrelated pieces moves them aside without breaking their joins.
- Swipe empty space to pan. **− / +** change magnification, the four corners fit the picture and all loose groups, and the thumbnail shows the reference. The table extends half a picture beyond every edge. Panning is bounded around the pieces, not just the origin.
- The counter shows the largest connected group. **Hint** places one piece or joins an adjacent group. A complete group wins, even off-center. Play again reshuffles and recuts the picture.
- In **Options**, choose one of five original music loops and turn the background picture guide on or off. The eye button also switches the guide during play without resetting your puzzle. The thumbnail can always be used to peek.
- Optional **Rotate pieces** starts the tray in mixed quarter-turns. Tap a tray piece or a placed group and use the clockwise arrow. On keyboard, press **R** while a piece is selected, then Enter to drop. Only neighbors facing the same way join. Groups stay together when turned. If the assembled picture is sideways or upside-down, turn it upright to win.
- The music note controls music independently. The speaker mutes everything. System reduced motion disables flying stars. There is no timer, score penalty or advertising.
- Keyboard: Tab to a tray piece and activate it with Enter or Space. On the board, Space cycles placed groups. Arrows move the selected piece or pan if none is selected. Shift takes bigger steps. Enter drops and Escape cancels.

## Pictures and privacy

Local pictures are decoded and fitted without cropping into a portrait or landscape puzzle. The browser keeps a resized copy in memory during the session, not in local storage or a database. Closing or reloading resets the puzzle. A browser may show its file picker instead of the camera depending on device support. See the Android shell guide for native capture and temporary files.

The offline store variant suppresses the URL form and its handler, and links to the locally packaged privacy notice. In browser and debug builds, for **HTTPS** links use a direct image URL, not a webpage or search result. The host sees your request and must allow cross-origin access. Fetch uses no credentials and no referrer. If an image is blocked or inaccessible, save the picture yourself and choose **Gallery**. The app does not provide a proxy. Use supported raster pictures, e.g. JPEG, PNG or WebP, up to 20 MiB. No photo is uploaded by this game.

## Browser tests

From the repository root, with Node.js, OpenSSL and Playwright installed:

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/browser.cjs
node tests/v2.cjs
```

You can instead set `CHROMIUM=/path/to/chromium`. The suite launches the file entry point and two temporary loopback servers. It drives mouse and emulated touch, solves a shuffled puzzle, tests a panned 3-piece group colliding with an unrelated tile, checks reflow after rotation, exercises a 100-piece game, checks all 20 style/count/orientation combinations, and loads synthetic pictures including HTTPS/CORS success and refusal. File chooser tests supply an in-memory portrait, not a device camera. These are not physical Android tests.


The second suite checks all 162 full SVGs and thumbnails, distinct rendered pixel hashes, themed effects, language switching, guide and music selection, matching orientations, collision masks for rotated groups, and the offline store variant. The gallery constructs only the current page or the open nine-cover picker. Shape outlines and the logo are vector paths; the renderer draws the SVG master into a bounded reusable raster cache for each piece, rather than recalculating it on every pointer event. Display density is capped at 2×.
