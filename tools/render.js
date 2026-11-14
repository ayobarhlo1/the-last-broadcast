// Render frames from a staged work dir with N parallel Chromium pages,
// piping JPEG frames straight into ffmpeg (one segment per worker).
// usage: node render.js <workdir> <outdir> [workers] [--from s --to s] [--stills t1,t2,...]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2);
const work = path.resolve(args[0]), out = path.resolve(args[1]);
const workers = parseInt(args[2] || '4');
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
fs.mkdirSync(out, { recursive: true });

async function openPage(browser) {
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.join(work, 'index.html'));
  await p.waitForFunction(() => typeof renderFrame === 'function');
  await p.evaluate(async () => { await document.fonts.load('900 40px Nunito'); await document.fonts.load('800 40px Nunito'); await document.fonts.ready; });
  return p;
}
(async () => {
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  const probe = await openPage(browser);
  const fps = await probe.evaluate(() => TIMELINE.fps);
  const total = await probe.evaluate(() => totalFrames());
  fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(await probe.evaluate(() => getCues()), null, 1));
  const stills = opt('--stills');
  if (stills) {
    for (const ts of stills.split(',')) {
      const f = Math.round(parseFloat(ts) * fps);
      await probe.evaluate(f => renderFrame(f), f);
      await probe.screenshot({ path: path.join(out, `still_${ts}.png`), clip: { x: 0, y: 0, width: 1920, height: 1080 } });
    }
    await browser.close(); console.log('stills done'); return;
  }
  await probe.close();
  const f0 = opt('--from') ? Math.round(parseFloat(opt('--from')) * fps) : 0;
  const f1 = opt('--to') ? Math.min(total, Math.round(parseFloat(opt('--to')) * fps)) : total;
  // queue of small contiguous chunks so heavy sections don't stall one worker
  const CH = 90, chunks = [];
  for (let a = f0; a < f1; a += CH) chunks.push([a, Math.min(f1, a + CH), chunks.length]);
  const t0 = Date.now(); let done = 0, next = 0; const segsOut = [];
  const jobs = [];
  for (let w = 0; w < workers; w++) jobs.push((async () => {
    const page = await openPage(browser);
    while (next < chunks.length) {
      const [a, b, idx] = chunks[next++];
      const seg = path.join(out, `seg_${String(idx).padStart(4, '0')}.mp4`); segsOut[idx] = seg;
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = a; f < b; f++) {
        await page.evaluate(f => renderFrame(f), f);
        const buf = await page.screenshot({ type: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (++done % 300 === 0) { const el = (Date.now() - t0) / 1000; console.log(`${done}/${f1 - f0} frames  ${(done / el).toFixed(1)} fps  eta ${((f1 - f0 - done) / (done / el)).toFixed(0)}s`); }
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
    }
    await page.close();
  })());
  await Promise.all(jobs); const segs = segsOut;
  fs.writeFileSync(path.join(out, 'segs.txt'), segs.map(s => `file '${s}'`).join('\n'));
  await browser.close();
  console.log('frames done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
})();
