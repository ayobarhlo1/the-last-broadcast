// node storyboard/production/render_thumbs.js <project> [thumb.js] — renders every THUMBS entry at 1280×720 with the full engine
// AND this production's characters/, environments/ and assets/ (the studio's tools/thumb.js loads the engine only), + thumbkit.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const P = path.resolve(process.argv[2] || '.'), SRC = path.resolve(process.argv[3] || path.join(P, 'thumbs/thumb.js'));
const SKILL = process.env.STUDIO_SKILL || (() => { try { return JSON.parse(fs.readFileSync(path.join(P, 'project.json'))).studio_skill; } catch (e) { return null; } })() || [path.join(require('os').homedir(), '.claude/skills/what-if-cinematic-studio'), '/home/user/.claude/skills/what-if-cinematic-studio'].find(fs.existsSync);
const ENG = path.join(SKILL, 'engine/2d'), OUT = path.join(P, process.env.THUMB_OUT || 'final');
const ls = d => fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.js')).sort().map(f => path.join(d, f)) : [];
const scripts = ['rig.js', 'rig-cast.js', 'castkit.js', 'core.js', 'sets.js', 'lightkit.js', 'envkit.js', 'streetkit.js'].map(f => path.join(ENG, f)).filter(fs.existsSync)
  .concat(ls(path.join(P, 'characters')), ls(path.join(P, 'environments')).filter(f => !f.includes('references')), ls(path.join(P, 'assets')), [path.join(ENG, 'thumbkit.js'), SRC]);
const TL = JSON.parse(fs.readFileSync(path.join(P, 'renders/plan/timeline.json')));
const html = `<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:'Nunito';font-weight:900;src:url(file://${ENG}/fonts/Nunito-900.ttf)}@font-face{font-family:'Nunito';font-weight:800;src:url(file://${ENG}/fonts/Nunito-800.ttf)}body{margin:0}text{font-family:'Inter Display','Inter',sans-serif}</style></head><body><div id="s"></div><script>window.TIMELINE=${JSON.stringify(TL)};window.CHAR_SCALE=1;</script>${scripts.map(f => `<script src="file://${f}"></script>`).join('')}</body></html>`;
const hf = path.join(P, 'renders/thumb.html'); fs.writeFileSync(hf, html);
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 / 3 }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('file://' + hf); await pg.evaluate(async () => { await document.fonts.load('900 40px Nunito'); });
  const names = await pg.evaluate(() => Object.keys(THUMBS));
  for (const n of names) { await pg.evaluate(n => { document.getElementById('s').innerHTML = THUMBS[n](); }, n); await pg.waitForTimeout(200);
    await pg.screenshot({ path: path.join(OUT, n + '.png'), clip: { x: 0, y: 0, width: 1920, height: 1080 } }); console.log('thumbnail →', path.join(OUT, n + '.png')); }
  if (errs.length) console.log('ERR', errs.join('\n')); await b.close(); })();
