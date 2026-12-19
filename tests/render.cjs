// Compare identical scenes and the same logical piece geometry on one host.
// The reference emulates v4's per-piece drawImage(SVG) and guide. Read back
// each frame to force deferred canvas work. This is not a battery measurement.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2 });
    const rows = [];
    for (const mode of ['vector-per-piece', 'one-sheet', 'packaged']) {
      const packed = mode === 'packaged';
      await page.unrouteAll();
      await page.route('https://puzzley.test/**', (route) => {
        const file = new URL(route.request().url()).pathname.slice(1);
        if (!/^[a-z0-9._/-]+$/.test(file) || file.includes('..')) return route.abort();
        const asset = path.join(packed ? 'out/mobile' : 'web', file);
        return fs.existsSync(asset) ? route.fulfill({ path: asset }) : route.abort();
      });
      await page.goto('https://puzzley.test/index.html');
      rows.push(
        await page.evaluate(async (mode) => {
          const values = [],
            ctx = Puzzle.canvas(1200, 900).getContext('2d', { willReadFrequently: true });
          for (const [w, i] of [
            [0, 0],
            [1, 0],
            [0, 2],
            [6, 0],
            [3, 2],
            [5, 4],
            [7, 10],
            [4, 2],
            [8, 0],
          ]) {
            const t = performance.now();
            const img = await decode(Gallery.source(w, i));
            const sheet =
              mode === 'vector-per-piece' ? { width: 1200, height: 900, bitmap: img, resolution: 4 / 3 } : illustration(img);
            const cut = new Puzzle.Board(sheet, 100, false);
            const mb = cut.parts.reduce((n, p) => n + p.sprite.width * p.sprite.height * 4, 0) / 1048576;
            for (const p of cut.parts) p.sprite.getContext('2d').getImageData(0, 0, 1, 1);
            const ready = performance.now();
            // Isolate cost of the picture guide from identical piece strokes.
            for (let j = 0; j < 12; j++) {
              ctx.setTransform(1, 0, 0, 1, j - 6, 0);
              ctx.drawImage(sheet.bitmap, 0, 0, 1200, 900);
              ctx.getImageData(600, 450, 1, 1);
            }
            values.push([ready - t, (performance.now() - ready) / 12, mb]);
            for (const p of cut.parts) p.sprite.width = 1;
          }
          const median = (i) =>
            +values
              .map((row) => row[i])
              .sort((a, b) => a - b)[4]
              .toFixed(2);
          return { mode, readyMs: median(0), guideMs: median(1), spriteMiB: median(2) };
        }, mode),
      );
    }
    console.table(rows);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
