// Mobile browser QA for the offline assets shared by both store shells.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const entry = pathToFileURL(path.resolve('out/mobile/index.html')).href;
const sizes = [
  [320, 568],
  [568, 320],
  [360, 640],
  [640, 360],
  [390, 844],
  [844, 390],
  [412, 915],
  [768, 1024],
  [1024, 768],
  [1280, 800],
];
async function test(type) {
  const browser = await type.launch();
  const errors = [];
  try {
    const page = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      locale: 'en-US',
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(6400);
    page.on('pageerror', (err) => errors.push(String(err)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.route(/^https?:/, (route) => {
      errors.push(route.request().url());
      return route.abort();
    });
    const tap = (sel) => page.locator(sel).first().tap();
    for (const [width, height] of sizes) {
      console.log(type.name(), width, height);
      await page.setViewportSize({ width, height });
      await page.goto(entry);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('#pictures img')].map((img) => img.decode()));
      });
      assert(await page.evaluate(() => Gallery.packed && storeMode && typeof PictureBook === 'undefined'));
      for (const language of ['en', 'ro']) {
        await tap('#language');
        await tap('[data-mode='+language+']');
        assert.equal(await page.getAttribute('html','lang'),language);
        const imprint = page.locator('#home h1 small');
        assert.equal(await imprint.textContent(), 'Alidomia');
        const box = await imprint.boundingBox();
        const books = await page.locator('#books').boundingBox();
        assert(box && box.height >= 9 && box.y + box.height <= books.y && box.x >= 0 && box.x + box.width <= width);
      }
      await tap('#books');
      await tap('#collections button');
      await tap('#later');
      await tap('#earlier');
      await tap('#settingsBtn');
      await page.selectOption('#track', '2');
      await tap('#options .primary.close');
      await tap('#openPhoto');
      assert(await page.isHidden('#urlForm'));
      await tap('#photo .close');
      await tap('#magic');
      await tap('#levels button:last-child');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert(overflow <= 1, 'horizontal menu overflow ' + overflow);
      await tap('#play');
      await page.waitForSelector('#tray button');
      const metrics = await page.evaluate(() => {
        const outside = [
          ...document.querySelectorAll('#game header button,#game .sideTools button,#game .boardTools button,footer>.round'),
        ]
          .filter((el) => {
            if (el.hidden) return false;
            const { x, y, width, height } = el.getBoundingClientRect();
            return (
              x < -0.5 ||
              y < -0.5 ||
              x + width > innerWidth + 0.5 ||
              y + height > innerHeight + 0.5 ||
              !el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
            );
          })
          .map((el) => el.id || el.className);
        return { outside, n: game.parts.length, h: board.clientHeight, packed: game.source.bitmap.src.endsWith('.webp') };
      });
      assert.deepEqual(metrics.outside, []);
      assert(metrics.n === 100 && metrics.h >= 120 && metrics.packed);
      await tap('#preview');
      await tap('#peek .close');
      await tap('#guideBtn');
      await tap('#guideBtn');
      await tap('#hint');
      await tap('#in');
      await tap('#fit');
      await tap('#playingOptions');
      await tap('#options .primary.close');
      await page.setViewportSize({ width: height, height: width });
      await page.waitForFunction(() => camera.w === board.getBoundingClientRect().width && camera.h === board.getBoundingClientRect().height);
      await tap('#hint');
      assert(await page.evaluate(() => game.tray.length <= 98));
      await tap('#leave');
      await tap('#goHome');
      await page.waitForSelector('#play');
      assert.deepEqual(errors, []);
    }
    await tap('#privacyPage');
    await page.waitForSelector('section[lang=ro] h1');
    assert(await page.isHidden('section[lang=en]'));
    await tap('a[href="index.html"]');
    await page.waitForSelector('#play');
    // Exercise both the low-memory branch and the local photo picker in the offline package.
    await page.addInitScript(() => Object.defineProperty(navigator, 'hardwareConcurrency', { value: 2 }));
    await page.reload();
    await tap('#levels button:first-child');
    await tap('#play');
    await page.waitForSelector('#tray button');
    assert(await page.evaluate(() => economy && camera.dpr <= 1.5 && game.parts.every((p) => p.scale === 1)));
    for (let i = 0; i < 10; i++) await tap('#hint');
    await tap('#new');
    await tap('#openPhoto');
    await page.setInputFiles('#gallery', 'store/media/icon-512.png');
    await page.waitForFunction(() => picture === -1);
    await tap('#play');
    await page.waitForSelector('#tray button');
    assert(await page.evaluate(() => game.source instanceof HTMLCanvasElement));
    await tap('#leave');
    await page.waitForSelector('#play');
    // Check every shipped filename and decode size, one image at a time.
    await page.evaluate(async () => {
      for (let b = 0; b < 9; b++)
        for (let i = 0; i < 18; i++)
          for (const small of [true, false]) {
            const img = await decode(Gallery.source(b, i, small));
            if (img.naturalWidth !== (small ? 400 : 1600) || img.naturalHeight !== (small ? 300 : 1200))
              throw Error(img.src);
          }
    });
    assert.deepEqual(errors, []);
    console.log('PASS', type.name(), sizes.length, 'viewports, offline menu, game, rotate, return and privacy');
  } catch (e) {
    console.error(errors);
    throw e;
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const t of [chromium, webkit]) if (!process.argv[2] || process.argv[2] === t.name()) await test(t);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
