// Render an episode thumbnail: node tools/thumb.js episodes/001-world-ends
// Loads the engine + the episode's thumb.js (which defines THUMB()) and saves thumbnail.png (1280×720).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const ep = path.resolve(process.argv[2]), eng = path.join(__dirname, '..', 'engine');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}text{font-family:'Inter Display','Inter',sans-serif}</style></head><body><div id="s"></div>` +
    ['rig.js', 'rig-cast.js', 'core.js', 'sets.js'].map(f => `<script src="file://${path.join(eng, f)}"></script>`).join('') +
    `<script src="file://${path.join(ep, 'thumb.js')}"></script><script>document.getElementById('s').innerHTML=THUMB();</script></body></html>`;
  const tmp = path.join(ep, 'build', 'thumb.html'); fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 / 3 });
  await p.goto('file://' + tmp); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(ep, 'thumbnail.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await b.close(); console.log('thumbnail →', path.join(ep, 'thumbnail.png'));
})();
