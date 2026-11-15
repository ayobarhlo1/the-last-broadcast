// Render an episode thumbnail: node tools/thumb.js episodes/001-world-ends
// Loads the engine + the episode's thumb.js (which defines THUMB()) and saves thumbnail.png (1280×720).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const ep = path.resolve(process.argv[2]), eng = path.join(__dirname, '..', 'engine');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:'Nunito';font-weight:900;src:url(file://${path.join(eng, 'fonts', 'Nunito-900.ttf')})}@font-face{font-family:'Nunito';font-weight:800;src:url(file://${path.join(eng, 'fonts', 'Nunito-800.ttf')})}body{margin:0}text{font-family:'Inter Display','Inter',sans-serif}</style></head><body><div id="s"></div>` +
    ['rig.js', 'rig-cast.js', 'core.js', 'sets.js', 'thumbkit.js'].map(f => `<script src="file://${path.join(eng, f)}"></script>`).join('') +
    `<script src="file://${path.join(ep, 'thumb.js')}"></script></body></html>`;
  const tmp = path.join(ep, 'build', 'thumb.html'); fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 / 3 });
  await p.goto('file://' + tmp); await p.evaluate(async () => { await document.fonts.load('900 40px Nunito'); });
  const names = await p.evaluate(() => typeof THUMBS !== 'undefined' ? Object.keys(THUMBS) : ['thumbnail']);
  for (const n of names) {
    await p.evaluate(n => { document.getElementById('s').innerHTML = typeof THUMBS !== 'undefined' ? THUMBS[n]() : THUMB(); }, n);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(ep, n + '.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } }); console.log('thumbnail →', path.join(ep, n + '.png'));
  }
  await b.close();
})();
