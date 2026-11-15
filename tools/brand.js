// Render channel art: node tools/brand.js brand   → brand/<name>.png for every entry of BRAND in brand/brand.js
// BRAND = { name: { w, h, svg: () => '<svg …>' } }
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const dir = path.resolve(process.argv[2] || 'brand'), eng = path.join(__dirname, '..', 'engine');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:'Nunito';font-weight:900;src:url(file://${path.join(eng, 'fonts', 'Nunito-900.ttf')})}@font-face{font-family:'Nunito';font-weight:800;src:url(file://${path.join(eng, 'fonts', 'Nunito-800.ttf')})}body{margin:0;background:transparent}</style></head><body><div id="s"></div>` +
    ['rig.js', 'rig-cast.js', 'core.js', 'sets.js', 'thumbkit.js'].map(f => `<script src="file://${path.join(eng, f)}"></script>`).join('') +
    `<script src="file://${path.join(dir, 'brand.js')}"></script></body></html>`;
  const tmp = path.join(dir, '.brand.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await p.goto('file://' + tmp); await p.evaluate(async () => { await document.fonts.load('900 40px Nunito'); });
  const names = await p.evaluate(() => Object.keys(BRAND));
  for (const n of names) {
    const { w, h, tr } = await p.evaluate(n => { const e = BRAND[n]; document.getElementById('s').innerHTML = e.svg(); return { w: e.w, h: e.h, tr: !!e.transparent }; }, n);
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(dir, n + '.png'), clip: { x: 0, y: 0, width: w, height: h }, omitBackground: tr }); console.log('→', path.join(dir, n + '.png'));
  }
  fs.unlinkSync(tmp); await b.close();
})();
