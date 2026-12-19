// Draft previews only. Recapture native UI from the release builds before submission.
const { chromium, webkit } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path'),
  fs = require('node:fs');
const sharp = require('sharp');
(async () => {
  for (const [name, type, width, height, deviceScaleFactor] of [
    ['android', chromium, 360, 640, 3],
    ['iphone', webkit, 440, 956, 3],
    ['ipad', webkit, 1032, 1376, 2],
  ]) {
    const browser = await type.launch();
    try {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor,
        isMobile: true,
        hasTouch: true,
        locale: 'en-US',
        reducedMotion: 'reduce',
      });
      await page.goto(pathToFileURL(path.resolve('out/mobile/index.html')).href);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('#pictures img')].map((img) => img.decode()));
      });
      const dir = path.resolve('out/store', name);
      fs.mkdirSync(dir, { recursive: true });
      const capture = async (label) => {
        const buf = await page.screenshot();
        await sharp(buf)
          .removeAlpha()
          .png()
          .toFile(path.join(dir, label + '.png'));
        await sharp(buf)
          .resize(410)
          .png()
          .toFile('out/' + name + label + '.png');
      };
      await capture('01-gallery');
      await page.tap('#levels button:first-child');
      await page.tap('#play');
      await page.waitForSelector('#tray button');
      for (let j = 0; j < 7; j++) await page.tap('#hint');
      await page.waitForFunction(() => !document.querySelector('#tips').textContent);
      await capture('02-playing');
      await page.tap('#leave');
      await page.tap('#goHome');
      await page.tap('#books');
      await page.evaluate(async () => {
        await Promise.all([...document.querySelectorAll('#collections img')].map((img) => img.decode()));
      });
      await capture('03-collections');
    } finally {
      await browser.close();
    }
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
