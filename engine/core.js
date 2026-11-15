/* =====================================================================
   THE LAST BROADCAST — engine core
   Everything is a pure function of time → SVG string. The player calls
   renderFrame(f); the episode's film.js supplies SHOTS.
   Load order: rig.js, rig-cast.js, core.js, sets.js, film.js, player.js
   ===================================================================== */
const W = 1920, H = 1080;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));           // 0..1 progress of t through [a,b]
const ease = {
  in: x => x * x * x,
  out: x => 1 - Math.pow(1 - x, 3),
  inOut: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  back: x => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); },
  elastic: x => x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
};
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function lerpColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map(sh => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, clamp(t))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- camera ----------
   World space is 1920×1080. cam() frames point (x,y) at zoom z, with
   optional roll and seeded handheld shake (amp in px). */
function cam(inner, o = {}) {
  const x = o.x ?? 960, y = o.y ?? 540, z = o.z ?? 1, r = o.rot ?? 0, t = o.t ?? 0, a = o.shake ?? 0;
  const sx = a ? (Math.sin(t * 23.1) + Math.sin(t * 37.7) * 0.6) * a : 0;
  const sy = a ? (Math.sin(t * 29.3) + Math.sin(t * 41.9) * 0.6) * a : 0;
  return `<g transform="translate(${960 + sx},${540 + sy}) rotate(${r}) scale(${z}) translate(${-x},${-y})">${inner}</g>`;
}
/* push-in helper: zoom from z0 to z1 over the shot */
const push = (c, z0, z1, e = ease.inOut) => lerp(z0, z1, e(clamp(c.p)));

/* ---------- shared defs, injected once per frame ---------- */
const DEFS = `
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0"/></filter>
<filter id="dof" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="dof2"><feGaussianBlur stdDeviation="1.3"/></filter>
<linearGradient id="grade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB070"/><stop offset="0.5" stop-color="#808080"/><stop offset="1" stop-color="#1E6E8A"/></linearGradient>
<radialGradient id="bloom" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#FFD9B0" stop-opacity="0.16"/><stop offset="1" stop-color="#FFD9B0" stop-opacity="0"/></radialGradient>
<filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="textGlow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<radialGradient id="cardBgG" cx="0.5" cy="0.42" r="0.8"><stop offset="0" stop-color="#2E2878"/><stop offset="0.55" stop-color="#16123F"/><stop offset="1" stop-color="#06051A"/></radialGradient>
<linearGradient id="titleGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#FFD27A"/></linearGradient>
<linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA07A"/><stop offset="1" stop-color="#FF3D5E"/></linearGradient>
<linearGradient id="mustGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset="1" stop-color="#F2A305"/></linearGradient>
<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/></radialGradient>
<radialGradient id="glowCoral" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF5A4F" stop-opacity="0.6"/><stop offset="1" stop-color="#FF5A4F" stop-opacity="0"/></radialGradient>
<radialGradient id="glowMustard" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#F2B705" stop-opacity="0.55"/><stop offset="1" stop-color="#F2B705" stop-opacity="0"/></radialGradient>
<radialGradient id="cloudG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#5A4C9E" stop-opacity="0.75"/><stop offset="0.6" stop-color="#4A3D88" stop-opacity="0.35"/><stop offset="1" stop-color="#3A2F6B" stop-opacity="0"/></radialGradient>
<radialGradient id="cloudLitG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF8A66" stop-opacity="0.55"/><stop offset="0.5" stop-color="#E0506A" stop-opacity="0.22"/><stop offset="1" stop-color="#E0506A" stop-opacity="0"/></radialGradient>
<linearGradient id="horizonG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A5C" stop-opacity="0"/><stop offset="0.7" stop-color="#FF7A5C" stop-opacity="0.28"/><stop offset="1" stop-color="#FFB37A" stop-opacity="0.42"/></linearGradient>
<linearGradient id="rayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A7A" stop-opacity="0.32"/><stop offset="1" stop-color="#FF9A7A" stop-opacity="0"/></linearGradient>
<radialGradient id="bokehG" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE2BF" stop-opacity="0.55"/><stop offset="0.7" stop-color="#FFD0A0" stop-opacity="0.18"/><stop offset="1" stop-color="#FFD0A0" stop-opacity="0"/></radialGradient>
<radialGradient id="nebA" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#8A3FD0" stop-opacity="0.38"/><stop offset="1" stop-color="#8A3FD0" stop-opacity="0"/></radialGradient>
<radialGradient id="nebB" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF4F7A" stop-opacity="0.26"/><stop offset="1" stop-color="#FF4F7A" stop-opacity="0"/></radialGradient>
<radialGradient id="nebC" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#22B7C9" stop-opacity="0.22"/><stop offset="1" stop-color="#22B7C9" stop-opacity="0"/></radialGradient>
<linearGradient id="flareG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB49A" stop-opacity="0"/><stop offset="0.5" stop-color="#FFE9DA" stop-opacity="0.9"/><stop offset="1" stop-color="#FFB49A" stop-opacity="0"/></linearGradient>
<linearGradient id="hillG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C2768"/><stop offset="1" stop-color="#110E30"/></linearGradient>
<linearGradient id="wallG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3B3690"/><stop offset="0.6" stop-color="#2A2672"/><stop offset="1" stop-color="#1D1A55"/></linearGradient>
<radialGradient id="winG" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#FFF1C4"/><stop offset="0.6" stop-color="#FFC94A"/><stop offset="1" stop-color="#E89A1C"/></radialGradient>
<radialGradient id="sphereShade" cx="0.32" cy="0.3" r="0.85"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.28"/><stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.8" stop-color="#000016" stop-opacity="0.45"/><stop offset="1" stop-color="#000016" stop-opacity="0.75"/></radialGradient>
<radialGradient id="atmoG" cx="0.5" cy="0.5" r="0.5"><stop offset="0.86" stop-color="#5FD8FF" stop-opacity="0"/><stop offset="0.93" stop-color="#5FD8FF" stop-opacity="0.55"/><stop offset="1" stop-color="#5FD8FF" stop-opacity="0"/></radialGradient>
<radialGradient id="glowTeal" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#0FA3A3" stop-opacity="0.5"/><stop offset="1" stop-color="#0FA3A3" stop-opacity="0"/></radialGradient>
` + (typeof MARKER_DEFS !== 'undefined' ? MARKER_DEFS : '');

/* =====================================================================
   HUD — station bug, live clock, hour pill, forecast strip
   ===================================================================== */
function hudBug(no, storm = 0) {
  const bg = lerpColor(PAL.indigo, '#0B0A22', storm), dot = lerpColor(PAL.teal, PAL.coral, storm);
  return `<g><rect x="56" y="44" width="540" height="56" rx="28" fill="${bg}" opacity="0.92"/>
  <circle cx="92" cy="72" r="14" fill="${dot}"/><circle cx="92" cy="72" r="5" fill="${PAL.cream}"/>
  <text x="118" y="81" font-size="24" font-weight="800" fill="${PAL.cream}" letter-spacing="3">THE LAST BROADCAST</text>
  <text x="490" y="81" font-size="20" font-weight="700" fill="${storm > 0.5 ? PAL.coral : PAL.mustard}" letter-spacing="2">No. ${no}</text></g>`;
}
function hudLive(clock, t = 0, storm = 0) {
  const bg = lerpColor(PAL.indigo, '#0B0A22', storm), blink = (Math.floor(t * 1.4) % 2) ? 0.35 : 1;
  return `<g><rect x="1640" y="44" width="224" height="56" rx="28" fill="${bg}" opacity="0.92"/>
  <circle cx="1674" cy="72" r="9" fill="${PAL.coral}" opacity="${blink}"/><text x="1694" y="81" font-size="24" font-weight="800" fill="${PAL.cream}" letter-spacing="2">LIVE</text>
  <text x="1838" y="81" text-anchor="end" font-family="DejaVu Sans Mono" font-size="24" font-weight="700" fill="${PAL.cream}">${clock}</text></g>`;
}
function hudHour(label, sub, lt = 9) {
  const a = ease.out(seg(lt, 0, 0.4)), w = 30 + label.length * 15 + (sub ? sub.length * 12 + 30 : 0);
  return `<g opacity="${a}" transform="translate(${lerp(-40, 0, a)},0)"><rect x="56" y="114" width="${w}" height="42" rx="21" fill="${PAL.coral}"/>
  <text x="76" y="143" font-size="21" font-weight="900" fill="${PAL.ink}" letter-spacing="3">${esc(label)}</text>
  ${sub ? `<text x="${86 + label.length * 15}" y="143" font-size="19" font-weight="700" fill="${PAL.ink}" opacity="0.75" letter-spacing="2">${esc(sub)}</text>` : ''}</g>`;
}
/* weather icons for the 5-day row */
function wxIcon(type, x, y, s = 1) {
  let g2 = '';
  if (type === 'sun') { g2 += `<circle r="16" fill="${PAL.mustard}"/>`; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g2 += `<line x1="${Math.cos(a) * 22}" y1="${Math.sin(a) * 22}" x2="${Math.cos(a) * 30}" y2="${Math.sin(a) * 30}" stroke="${PAL.mustard}" stroke-width="5" stroke-linecap="round"/>`; } }
  if (type === 'cloud') g2 += `<path d="M-26 10 a12 12 0 0 1 4 -22 a16 16 0 0 1 30 -4 a12 12 0 0 1 18 14 a10 10 0 0 1 -4 12 Z" fill="#cfd6ea"/>`;
  if (type === 'crack') g2 += `<circle r="26" fill="none" stroke="${PAL.coral}" stroke-width="4"/><path d="M-4 -26 L4 -8 L-6 4 L6 26" stroke="${PAL.coral}" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
  if (type === 'blank') g2 += `<rect x="-24" y="-24" width="48" height="48" rx="8" fill="none" stroke="${PAL.cream}" stroke-width="3" stroke-dasharray="6 6" opacity="0.6"/>`;
  if (type === 'q') g2 += `<text y="16" text-anchor="middle" font-size="48" font-weight="900" fill="${PAL.cream}" opacity="0.8">?</text>`;
  if (type === 'clock') g2 += `<circle r="24" fill="none" stroke="${PAL.teal}" stroke-width="4"/><path d="M0 0 V-16 M0 0 L11 6" stroke="${PAL.teal}" stroke-width="4" stroke-linecap="round"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${g2}</g>`;
}
/* Forecast strip. word flips from `from` to `to`, letter by letter,
   starting at local time flipAt. Returns {svg, flipping} */
function strip(o) {
  const lt = o.lt ?? 9, storm = o.storm ?? 0, y = 900 + (1 - ease.out(seg(lt, 0, 0.5))) * (o.enter ? 200 : 0);
  const bg = lerpColor(PAL.indigo, PAL.deep, storm), acc = lerpColor(PAL.teal, PAL.coral, storm);
  let s = `<g transform="translate(0,${y - 900})"><rect x="0" y="900" width="1920" height="180" fill="${bg}"/><rect x="0" y="900" width="1920" height="8" fill="${acc}"/>
  <rect x="60" y="938" width="150" height="40" rx="6" fill="${acc}"/><text x="135" y="966" text-anchor="middle" font-size="24" font-weight="800" fill="${PAL.cream}" letter-spacing="3">${o.tag || 'TODAY'}</text>
  <text x="232" y="970" font-size="34" font-weight="700" fill="${PAL.cream}" letter-spacing="2">${esc(o.label)}</text>`;
  const from = (o.from || '').toUpperCase(), to = (o.to || '').toUpperCase(), n = Math.max(from.length, to.length);
  const fa = o.flipAt ?? 1e9;
  let fx = 232;
  for (let i = 0; i < n; i++) {
    const st = fa + i * 0.07, k = seg(lt, st, st + 0.22);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ%?';
    let ch = k <= 0 ? (from[i] || ' ') : k >= 1 ? (to[i] || ' ') : chars[Math.floor((lt * 40 + i * 7) % chars.length)];
    const col = (k >= 1 ? (o.toColor || PAL.coral) : (o.fromColor || PAL.mustard));
    const sq = k > 0 && k < 1 ? Math.abs(Math.cos(k * Math.PI * 3)) : 1;
    s += `<rect x="${fx}" y="992" width="52" height="66" rx="5" fill="#0B0A22"/>
    <g transform="translate(${fx + 26},1025) scale(1,${0.3 + 0.7 * sq})"><text y="17" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="50" font-weight="700" fill="${col}">${ch === ' ' ? '' : esc(ch)}</text></g>
    <line x1="${fx}" y1="1025" x2="${fx + 52}" y2="1025" stroke="#000" stroke-width="2" opacity="0.5"/>`;
    fx += 58;
  }
  const names = o.dayNames || ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  (o.days || []).forEach((d, i) => {
    const cx = 1250 + i * 128;
    const dd = (o.daysTo && lt > fa + 0.4 + i * 0.12) ? o.daysTo[i] : d;
    s += `<rect x="${cx - 54}" y="928" width="108" height="128" rx="12" fill="#fff" opacity="${i === 0 ? 0.12 : 0.05}"/>
    <text x="${cx}" y="958" text-anchor="middle" font-size="20" font-weight="700" fill="${PAL.cream}" opacity="0.8" letter-spacing="2">${names[i]}</text>${wxIcon(dd, cx, 1008, 0.95)}`;
  });
  return s + '</g>';
}

/* =====================================================================
   CAPTIONS — 1–3 word chunks, bottom centre, pop-in.
   Script markup: *word* = coral keyword. ^WORD^ = full-screen SLAM.
   ===================================================================== */
function parseWords(text) {
  const out = []; const re = /\^([^^]+)\^|\*([^*]+)\*|(\S+)/g; let m;
  while ((m = re.exec(text))) {
    if (m[1]) out.push({ w: m[1], slam: true });
    else if (m[2]) m[2].split(/\s+/).forEach(w => out.push({ w, key: true }));
    else out.push({ w: m[3] });
  }
  return out;
}
function chunkLine(line) {
  const words = parseWords(line.text), chunks = []; let cur = [];
  const weight = w => w.w.length + 2 + (/[.,!?—…:]$/.test(w.w) ? 6 : 0);
  const flush = () => { if (cur.length) chunks.push(cur), cur = []; };
  words.forEach(w => {
    if (w.slam) { flush(); chunks.push([w]); return; }
    cur.push(w); if (cur.length >= 4 || (/[.,!?—…:]$/.test(w.w) && cur.length >= 2) || /[.!?…]$/.test(w.w)) flush();
  });
  flush();
  if (line.words && line.words.length === words.length) {          // real word timing from the voice clip
    let k = 0; const out = [];
    chunks.forEach((c, ci) => { const st = line.words[k]; k += c.length; const en = k < line.words.length ? line.words[k] : line.end - (line.gap || 0) + 0.05;
      out.push({ words: c, start: st, end: en, slam: c[0].slam, wt: line.words.slice(k - c.length, k) }); });
    return out;
  }
  const total = chunks.reduce((a, c) => a + c.reduce((b, w) => b + weight(w), 0), 0);
  let t = line.start; const span = (line.end - line.start) - (line.gap || 0);
  return chunks.map(c => { const d = span * c.reduce((b, w) => b + weight(w), 0) / total; const r = { words: c, start: t, end: t + d, slam: c[0].slam }; t += d; return r; });
}
/* Subtitles v2 — Nunito 900, sentence case, small, karaoke highlight.
   Active word = mustard, *keywords* = coral, the rest warm cream, on a soft ink pill. */
const SUB = { font: "Nunito", size: 46, cream: '#FFF4DC', active: '#FFC93C', key: '#FF7A6B' };
function captionLayer(chunks, t, o = {}) {
  const ch = chunks.find(c => t >= c.start && t < c.end + (c.slam ? 0.4 : 0.1));
  if (!ch) return '';
  const lt = t - ch.start;
  if (ch.slam) {
    const k = ease.back(seg(lt, 0, 0.3)), z = lerp(1.9, 1, k), op = seg(lt, 0, 0.06) * (1 - seg(t, ch.end + 0.2, ch.end + 0.4));
    const word = ch.words[0].w.replace(/[^\w%'.!?-]/g, '');
    const size = Math.min(230, 1300 / Math.max(4, word.length));
    return `<g opacity="${op}" transform="translate(960,540) scale(${z}) rotate(${lerp(-8, -3, k)})"><text text-anchor="middle" y="${size * 0.35}" font-family="${SUB.font}" font-size="${size}" font-weight="900" fill="${PAL.coral}" filter="url(#textGlow)" stroke="${PAL.ink}" stroke-width="16" paint-order="stroke" stroke-linejoin="round" letter-spacing="3">${esc(word.toUpperCase())}</text></g>`;
  }
  // per-word timing inside the chunk
  const W = ch.words, wt = W.map(w => w.w.length + 2), tot = wt.reduce((a, b) => a + b, 0);
  let acc = 0; const starts = ch.wt || wt.map(v => { const s0 = ch.start + (ch.end - ch.start) * acc / tot; acc += v; return s0; });
  const k = ease.out(seg(lt, 0, 0.16)), y = o.y ?? 1000, size = SUB.size;
  const text = W.map(w => w.w).join(' '), wpx = text.length * size * 0.53 + 56;
  const spans = W.map((w, i) => {
    const on = t >= starts[i] && (i === W.length - 1 || t < starts[i + 1]);
    const col = on ? SUB.active : w.key ? SUB.key : SUB.cream;
    return `<tspan fill="${col}"${on ? ' dy="0"' : ''}>${esc(w.w)}${i < W.length - 1 ? ' ' : ''}</tspan>`;
  }).join('');
  return `<g transform="translate(960,${y + (1 - k) * 14})" opacity="${k}">
    <rect x="${-wpx / 2}" y="${-size * 0.98}" width="${wpx}" height="${size * 1.42}" rx="${size * 0.71}" fill="${PAL.ink}" opacity="0.42"/>
    <text text-anchor="middle" font-family="${SUB.font}" font-size="${size}" font-weight="900" letter-spacing="0.5" stroke="${PAL.ink}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${spans}</text></g>`;
}

/* ---------- keyframed camera ----------
   keys: [{t, x, y, z, rot, e:'inOut'|'out'|'back'|'snap'}]; returns a cam() options object */
function camK(keys, lt, extra = {}) {
  let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (lt >= keys[i].t) { a = keys[i]; b = keys[i + 1] || keys[i]; } }
  const span = Math.max(0.001, b.t - a.t), raw = clamp((lt - a.t) / span);
  const e = b.e === 'snap' ? ease.out(clamp((lt - a.t) / 0.28)) : b.e === 'out' ? ease.out(raw) : b.e === 'back' ? ease.back(raw) : b.e === 'linear' ? raw : ease.inOut(raw);
  const v = k => lerp(a[k] ?? (k === 'z' ? 1 : k === 'rot' ? 0 : k === 'x' ? 960 : 540), b[k] ?? (k === 'z' ? 1 : k === 'rot' ? 0 : k === 'x' ? 960 : 540), e);
  return { x: v('x'), y: v('y'), z: v('z'), rot: v('rot'), t: lt, ...extra };
}
/* parallax: far layer moves `depth` as much as the near layer */
function layers(far, near, c, depth = 0.35) {
  const f = { ...c, x: 960 + ((c.x ?? 960) - 960) * depth, y: 540 + ((c.y ?? 540) - 540) * depth, z: 1 + ((c.z ?? 1) - 1) * depth, rot: (c.rot || 0) * depth, shake: (c.shake || 0) * 0.5 };
  return `<g filter="url(#dof)">${cam(far, f)}</g>` + cam(near, c);   // soft background = depth of field
}
/* floating dust / embers overlay */
function dust(t, col = '#FFE9C9', n = 26, op = 0.35) {
  const r = rng(77); let s = '';
  for (let i = 0; i < n; i++) { const sp = 8 + r() * 22, x = (r() * 2200 + t * sp * (r() < 0.5 ? 1 : -1)) % 2200 - 140, y = ((r() * 1300 - t * sp * 0.7) % 1300 + 1300) % 1300 - 110, rad = 1.2 + r() * 2.6;
    s += `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" opacity="${op * (0.4 + 0.6 * Math.sin(t * (0.8 + r()) + i) ** 2)}"/>`; }
  return s;
}
/* light sweep across the frame (motion-graphics accent) */
function lightSweep(lt, d = 0.9, col = '#FFFFFF') {
  if (lt < 0 || lt > d) return '';
  const k = ease.inOut(lt / d), x = lerp(-700, 2600, k);
  return `<g opacity="0.22"><path d="M${x} -100 L${x + 260} -100 L${x - 140} 1180 L${x - 400} 1180Z" fill="${col}" filter="url(#blur30)"/></g>`;
}
/* animated underline / highlight bar for fact cards */
const underline = (x, y, w, lt, col = PAL.coral, d = 0.5) => `<rect x="${x - w / 2}" y="${y}" width="${w * ease.out(seg(lt, 0, d))}" height="10" rx="5" fill="${col}"/>`;

/* =====================================================================
   TRANSITIONS — contour ripple (signature), flash, black dip
   ===================================================================== */
function rippleIn(lt, o = {}) {           // draw on top of a shot's first ~0.7s
  const d = o.d ?? 0.7; if (lt > d) return '';
  const k = lt / d, cx = o.x ?? 960, cy = o.y ?? 540, col = o.color || PAL.teal;
  let s = `<rect width="1920" height="1080" fill="${o.bg || PAL.deep}" opacity="${(1 - ease.out(k)) * 0.9}"/>`;
  for (let i = 0; i < 9; i++) {
    const r = (ease.out(k) * 1.6 + i * 0.09) * 1200;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.2}" ry="${r}" fill="none" stroke="${col}" stroke-width="${6 - i * 0.4}" opacity="${(1 - k) * (1 - i / 10)}"/>`;
  }
  return s;
}
const flash = (lt, d = 0.25, col = '#fff') => lt >= 0 && lt < d ? `<rect width="1920" height="1080" fill="${col}" opacity="${0.85 * (1 - lt / d)}"/>` : '';
const dip = (lt, d, from, to) => { const a = Math.max(1 - seg(lt, 0, from), seg(lt, d - to, d)); return a > 0 ? `<rect width="1920" height="1080" fill="#05040F" opacity="${a}"/>` : ''; };

/* generic text helpers */
const T = (x, y, s, size, col, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}"${o.mono ? '' : ` font-family="${o.font || 'Nunito'}"`}${o.grad ? ` fill-opacity="1"` : ''} font-size="${size}" font-weight="${o.weight || 900}" fill="${col}" letter-spacing="${o.ls ?? 2}"${o.mono ? ' font-family="DejaVu Sans Mono"' : ''}${o.glow ? ' filter="url(#textGlow)"' : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 10}" paint-order="stroke" stroke-linejoin="round"` : ''} opacity="${o.op ?? 1}">${esc(s)}</text>`;
const counter = (v, k) => Math.round(v * ease.out(clamp(k))).toLocaleString('en-US');
