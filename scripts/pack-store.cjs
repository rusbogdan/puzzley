// Bake masters once on the build host. No vector generator, network or image encoder at runtime.
const fs = require('node:fs'),
  path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..'),
  web = path.join(root, 'web'),
  dest = path.join(root, 'out/mobile');
const read = (f) => fs.readFileSync(path.join(web, f), 'utf8');
function stage() {
  fs.mkdirSync(dest, { recursive: true });
  const html = read('index.html')
    .replace('data-store-mode="false"', 'data-store-mode="true" data-baked')
    .replace(/  <script defer src="(?:illustrations|unicorn)\.js"><\/script>\r?\n/g, '')
    .replace(
      '<title>',
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
  <title>`,
    );
  if (!html.includes('data-baked') || html.includes('illustrations.js')) throw Error('check store template');
  fs.writeFileSync(path.join(dest, 'index.html'), html);
  for (const name of ['mark.svg', 'nunito.woff', 'OFL.txt', 'style.css', 'gallery.js', 'world.js', 'locale.js', 'game.js', 'audio.js', 'puzzle.js'])
    fs.copyFileSync(path.join(web, name), path.join(dest, name));
  const privacy = fs.readFileSync(path.join(root, 'store/privacy.html'), 'utf8');
  fs.writeFileSync(path.join(dest, 'privacy.html'), privacy.replace('</main>', '</main><script src="world.js"></script><script src="locale.js"></script>'));
}
async function bake() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(web, 'index.html')).href);
    let bytes = 0;
    for (let b = 0; b < 9; b++) {
      for (let i = 0; i < 18; i++) {
        const { id, files } = await page.evaluate(
          async ([b, i]) => {
            const img = new Image();
            img.src = Gallery.draw(b, i);
            await img.decode();
            const c = document.createElement('canvas'),
              ctx = c.getContext('2d', { alpha: false });
            const files = [1600, 400].map((width) => {
              c.width = width;
              c.height = (width * 3) / 4;
              ctx.drawImage(img, 0, 0, width, c.height);
              const url = c.toDataURL('image/webp', width === 400 ? 0.86 : 0.91);
              if (!url.startsWith('data:image/webp;')) throw Error('WebP required');
              return url.split(',')[1];
            });
            return { id: Gallery.id(b, i), files };
          },
          [b, i],
        );
        const target = path.join(dest, 'art', id);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        files.forEach((v, j) => {
          const data = Buffer.from(v, 'base64');
          bytes += data.length;
          fs.writeFileSync(target + (j ? '-small' : '') + '.webp', data);
        });
      }
      console.log('Book', b + 1, 'of 9, cumulative MiB', (bytes / 1048576).toFixed(2));
    }
    stage();
  } finally {
    await browser.close();
  }
}
if (require.main === module)
  bake().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { stage };
