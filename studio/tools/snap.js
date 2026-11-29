// node snap.js page.html out.png [w] [h]  — screenshot a local HTML page
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [,, page, out, w='1920', h='1080'] = process.argv;
  const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport:{ width:+w, height:+h } });
  p.on('console', m => console.log('[page]', m.text()));
  p.on('pageerror', e => console.log('[err]', e.message));
  const [f,q] = page.split('?'); await p.goto('file://' + path.resolve(f) + (q?'?'+q:''));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  await p.screenshot({ path: out });
  await b.close();
})();
