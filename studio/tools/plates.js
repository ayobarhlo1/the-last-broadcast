// node tools/plates.js <outDir> A B C ...   — render 3D plates for animation shots
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [,, out, ...cams] = process.argv; fs.mkdirSync(out, {recursive:true});
  const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
  const anchors = fs.existsSync(path.join(out,'anchors.json')) ? JSON.parse(fs.readFileSync(path.join(out,'anchors.json'))) : {};
  await Promise.all(cams.map(async c => {
    const p = await b.newPage({ viewport:{width:1920,height:1080} });
    p.on('pageerror', e => console.log('[err]', c, e.message));
    await p.goto('file://' + path.resolve('anim/plate.html') + '?cam=' + c);
    await p.waitForFunction(() => window.READY === true, null, {timeout:180000});
    const o = await p.evaluate(() => window.OUT);
    const save = (name, url) => fs.writeFileSync(path.join(out, `${c}_${name}`), Buffer.from(url.split(',')[1], 'base64'));
    save('bg.jpg', o.bg); save('fg.png', o.fg); save('bloom.jpg', o.bloom);
    anchors[c] = o.anchors; console.log('plate', c, JSON.stringify(o.anchors));
    await p.close();
  }));
  fs.writeFileSync(path.join(out,'anchors.json'), JSON.stringify(anchors, null, 1));
  await b.close();
})();
