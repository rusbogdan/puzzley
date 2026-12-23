# Play Puzzley

**Puzzley** is a puzzle game set in **Alidomia**. Meet Aru and Nox, chase a walking inn in felt slippers, follow Mac to school and join Bambus, Steve, Leia and their friends on the Cloud Express. Nine illustrated books contain 162 individually staged scenes, all drawn locally as vector art.

Open `index.html` in a recent browser. The artwork, scripts, typeface and synthesized music are all local. No build step, service worker, remote library, analytics, account or backend. Keep the files together, including [Nunito’s SIL Open Font License](OFL.txt). The included WOFF is a Latin/Romanian subset of Nunito Bold.

- Use the picture-book selector to browse **nine worlds of 18 pictures** each. The arrows below the pictures move through three pages of six. Use **My photo** for your own picture. The current language code opens [language settings](../docs/language.md). System uses the first supported device language and falls back to English. Choose one of 31 languages to save a manual override.
- Choose **10, 20, 36, 64 or 100** total pieces. **Classic** creates complementary randomly varied Bézier tabs. **Animal cuts** adds removable silhouettes (cat, rabbit, unicorn, butterfly) and their matching frames. At 10 pieces this is nine tiles plus one silhouette, not eleven.
- Drag a piece upward from the shuffled tray. Alternatively, tap it and then tap its destination. Swipe horizontally along the tray or use the arrow buttons to see more.
- Join neighbors anywhere on the table. The faded picture gives an optional target: nearby pieces also snap to their home positions. You can pick up and move an entire joined group. Dropping on unrelated pieces moves them aside without breaking their joins.
- Swipe empty space to pan. **− / +** change magnification, the four corners fit the picture and all loose groups, and the thumbnail shows the reference. The table extends half a picture beyond every edge. Panning is bounded around the pieces, not just the origin.
- The counter shows the largest connected group. **Hint** places one piece or joins an adjacent group. A complete group wins, even off-center. Play again reshuffles and recuts the picture.
- In **Options**, choose one of five original 16-bar themes with a varied second pass and turn the background picture guide on or off. The eye button also switches the guide during play without resetting your puzzle. The thumbnail can always be used to peek.
- Optional **Rotate pieces** starts the tray in mixed quarter-turns. Tap a tray piece or a placed group and use the clockwise arrow. On keyboard, press **R** while a piece is selected, then Enter to drop. Only neighbors facing the same way join. Groups stay together when turned. If the assembled picture is sideways or upside-down, turn it upright to win.
- Music starts with your first interaction in the menu and continues into the puzzle. The music note or the **Music** setting controls it independently. The speaker mutes everything. Music pauses when the page is hidden. System reduced motion disables flying particles. There’s no advertising.
- Keyboard: Tab to a tray piece and activate it with Enter or Space. On the board, Space cycles placed groups. Arrows move the selected piece or pan if none is selected. Shift takes bigger steps. Enter drops and Escape cancels.

## Progress and optional timer

Every built-in picture has a separate completion check for each piece count. Choose a picture to see which counts you’ve beaten, or change the count to see completion badges across the gallery. **Play again** always starts a fresh shuffle.

The timer is **off by default**. Before playing, enable it under **Options**, choose an age band (4–6, 7–9 or 10+), and see the two target times. The clock starts when the pieces are ready, pauses while a dialog is open or the page is hidden, and stops when the picture is complete. There is no time limit: finishing always earns at least one star. Hints and the picture guide carry no penalty. Stars are hidden when the timer is off.

These are deliberately generous starting targets for playtesting, not developmental norms. With `n` pieces, the base target in seconds is `8 + n × pace × (1 + 0.17 × log₂(n / 10))`, with 14, 9 or 6 seconds per piece respectively. The search allowance grows with tray size. Multiply by 1.55 for quarter-turns and by 1.12 for animal cuts. Three stars use the target rounded up to a whole second; two use 1.6 times the unrounded target, rounded up. Both limits are inclusive.

For progress, a stable built-in story ID, exact piece count and best star score (0 for an untimed-only finish) are saved locally. Different age bands, cut styles and rotation settings share that best score for the same story and count. Slower or untimed replays never lower it. No age band, time history or custom picture is saved. Use **Options → Clear progress** to erase these records while keeping your language choice. If browser storage is blocked, progress lasts only for this session. Progress is specific to the browser or installed app and does not sync.

## Pictures and privacy

Local pictures are decoded and fitted without cropping into a portrait or landscape puzzle. The browser keeps a resized copy in memory during the session, not in local storage or a database. Closing or reloading resets the puzzle. A browser may show its file picker instead of the camera depending on device support. See the Android shell guide for native capture and temporary files.

The offline store builds use pre-rendered WebP files made from the same vector sources. The offline store variant suppresses the URL form and its handler, and links to the locally packaged privacy notice. In browser and debug builds, for **HTTPS** links use a direct image URL, not a webpage or search result. The host sees your request and must allow cross-origin access. Fetch uses no credentials and no referrer. If an image is blocked or inaccessible, save the picture yourself and choose **Gallery**. The app does not provide a proxy. Use supported raster pictures, e.g. JPEG, PNG or WebP, up to 20 MiB. No photo is uploaded by this game.

## Browser tests

From the repository root, with Node.js, OpenSSL and Playwright installed:

```sh
npm ci
npx playwright install chromium
node tests/browser.cjs
node tests/v2.cjs
node tests/v3.cjs
node tests/v4.cjs
```

You can instead set `CHROMIUM=/path/to/chromium`. The suite launches the file entry point and two temporary loopback servers. It drives mouse and emulated touch, solves a shuffled puzzle, tests a panned 3-piece group colliding with an unrelated tile, checks reflow after rotation, exercises a 100-piece game, checks all 20 style/count/orientation combinations, and loads synthetic pictures including HTTPS/CORS success and refusal. File chooser tests supply an in-memory portrait, not a device camera. These are not physical Android tests.

The second suite checks all 162 full SVGs and thumbnails, distinct rendered pixel hashes, themed effects, language switching, guide and music selection, matching orientations, collision masks for rotated groups, and the offline store variant. The gallery constructs only the current page or the open nine-cover picker. Shape outlines and the logo are vector paths; the renderer draws the SVG master into a bounded reusable raster cache for each piece, rather than recalculating it on every pointer event. Display density is capped at 2×.

The third suite checks story IDs and timer thresholds, renders all five complete scores with Web Audio, and plays through untimed and timed finishes, pause/resume, slower replays, reloading, scoped erasure and unavailable storage. Audio tests check signal quality and scheduling, not subjective listening or phone-speaker output.

The fourth suite verifies all story IDs and both SVG dimensions. For the offline mobile packages, run the [store checks](../store/RELEASE.md) including the WebKit suite.
