// node tools/render_anim.js <previewDir> <outFramesDir> [--stills 1,2,3] [--workers 4]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const args = process.argv.slice(2); const dir = args[0], out = args[1];
  const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i+1] : null; };
  fs.mkdirSync(out, {recursive:true});
  const TL = JSON.parse(fs.readFileSync(path.join(dir,'timeline.json')));
  let idx = Array.from({length: Math.round(TL.total*TL.fps)}, (_,i)=> i);
  if(opt('--frames')){ const keep = new Set(); opt('--frames').split(',').forEach(r=>{ const [a,b] = r.split('-').map(Number); for(let i=a;i<=b;i++) keep.add(i); }); idx = idx.filter(i=>keep.has(i)); }
  const times = opt('--stills') ? opt('--stills').split(',').map(Number) : idx.map(i => i/TL.fps);
  const W = +(opt('--workers') || 4);
  const rel = path.relative(path.resolve('anim'), path.resolve(dir));
  const b = await chromium.launch({ args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'] });
  let next = 0; const t0 = Date.now();
  await Promise.all(Array.from({length:W}, async () => {
    const p = await b.newPage({ viewport:{width:1920,height:1080} });
    p.on('pageerror', e => console.log('[err]', e.message));
    await p.goto('file://' + path.resolve(opt('--player') || 'anim/player.html') + '?dir=' + encodeURIComponent(rel));
    await p.waitForFunction(() => window.READY === true, null, {timeout:120000});
    while(next < times.length){
      const i = next++; const t = times[i];
      await p.evaluate(tt => window.renderAt(tt), t);
      const name = opt('--stills') ? `still_${t.toFixed(2)}.jpg` : `f${String(Math.round(t*TL.fps)).padStart(5,'0')}.jpg`;
      await p.screenshot({ path: path.join(out, name), type:'jpeg', quality: 92 });
      if(i % 60 === 0) console.log('frame', i, '/', times.length, ((Date.now()-t0)/1000).toFixed(0)+'s');
    }
    await p.close();
  }));
  await b.close();
})();
