/* =====================================================================
   THE LAST BROADCAST No. 01 — What If The World Ended Today (~6 min)
   One entry per shot. Shots span script lines (from → to). All timing
   inside a shot is local (c.lt) and anchored to lines with c.at('Lxx'),
   so the film re-times itself to the real voiceover automatically.
   ===================================================================== */
const NO = '01';
const RIM = '#FF7A5C';
const blinkAt = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.9; return p < 0.13 ? Math.sin(p / 0.13 * Math.PI) : 0; };
const hud = (c, o = {}) => hudBug(NO, o.storm ?? 1) + hudLive(o.clock || '06:13', c.t, o.storm ?? 1) + (o.hour ? hudHour(o.hour, o.sub, c.lt) : '');
const HR = n => ({ hour: 'HOUR ' + String(n).padStart(2, '0'), sub: CH[n][0].toUpperCase() });
const CH = { 1: ['The alert', '06:13'], 2: ['The streets', '07:13'], 3: ['The science', '08:13'], 4: ['The list', '09:13'], 5: ['The shops', '10:13'], 6: ['The park', '11:13'], 7: ['The call', '12:13'], 8: ['The tea', '13:13'], 9: ['The roof', '14:13'] };
const clk = (n, m) => `${String(5 + n).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const extra = (style, p) => YOU({ style: { beanie: style.beanie, hoodie: style.hoodie, skin: style.skin, jeans: style.jeans || '#2A2A3A' }, ...p });
const EXTRAS = [
  { hoodie: '#6B5CA5', beanie: '#2A2770', skin: SKIN.e },
  { hoodie: PAL.mustard, beanie: PAL.teal, skin: SKIN.a },
  { hoodie: '#9ED8D6', beanie: PAL.indigo, skin: SKIN.c },
];
const chapter = n => ({ from: 'H' + n, cutSfx: 'whoosh', sfx: [[0.05, 'tick', 1], [0.35, 'pop', 0.8]],
  draw: c => cardChapter({ lt: c.lt, hour: n, title: CH[n][0], clock: CH[n][1] }), hud: c => hudBug(NO, 1), noCaptions: true });
const vig = `<rect width="1920" height="1080" fill="url(#vig)"/>`;
const phoneInHand = (x, y, s) => `<g transform="translate(${x + 72 * s},${y - 300 * s}) rotate(18)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="${PAL.teal}" opacity="0.8"/></g>`;

/* ---------- episode props & sets ---------- */
function screensWall(c) {
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}"/>`;
  const kinds = ['TV', 'PHONE', 'LAPTOP', 'BILLBOARD', 'PHONE', 'TV', 'WATCH', 'TABLET', 'PHONE', 'TV', 'CAR', 'PHONE'];
  kinds.forEach((k, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = 250 + col * 470, y = 300 + row * 270, on = c.lt > i * 0.12;
    const w = k === 'PHONE' || k === 'WATCH' ? 150 : 360, h = k === 'WATCH' ? 150 : 220;
    const fl = 0.5 + 0.5 * Math.sin(c.t * 9 + i);
    s += `<g transform="translate(${x},${y})"><rect x="${-w / 2 - 10}" y="${-h / 2 - 10}" width="${w + 20}" height="${h + 20}" rx="18" fill="${PAL.ink}"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="${on ? lerpColor('#3A1E3A', PAL.coral, fl * 0.6) : '#1B1845'}"/>
      ${on ? `<path d="M0 ${-h / 2 + 24} L22 ${-h / 2 + 64} H-22Z" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="4"/>${T(0, 26, 'LOOK UP', w > 200 ? 46 : 26, PAL.cream, { stroke: PAL.ink, sw: 8 })}` : ''}
      ${T(0, h / 2 + 46, k, 18, PAL.cream, { op: 0.5, weight: 700, ls: 4 })}</g>`;
  });
  return s;
}
function teapot(x, y, s, steam = 0) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40 -10 C -46 -50, 46 -50, 40 -10 C 36 10, -36 10, -40 -10Z" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="5"/>
  <path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.ink}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.teal}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M-40 -30 C -62 -30, -62 0, -40 -4" stroke="${PAL.ink}" stroke-width="7" fill="none"/><ellipse cx="0" cy="-44" rx="20" ry="6" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><circle cx="0" cy="-52" r="6" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="3"/>
  ${steam ? `<path d="M70 ${-64 - steam % 10} q8 -14 0 -26 q-8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" opacity="0.6"/>` : ''}</g>`;
}
const cup = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-16 -20 h32 l-4 26 h-24Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><path d="M16 -14 q12 0 8 12 q-4 6 -10 4" stroke="${PAL.ink}" stroke-width="4" fill="none"/></g>`;
function cake(x, y, s, bites = 0) {
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="8" rx="90" ry="16" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/>
  <rect x="-70" y="-60" width="140" height="64" rx="10" fill="#FFB3C1" stroke="${PAL.ink}" stroke-width="5"/><path d="M-70 -40 q18 14 35 0 q18 14 35 0 q18 14 35 0 q18 14 35 0" stroke="#fff" stroke-width="10" fill="none"/>
  <rect x="-46" y="-104" width="92" height="46" rx="8" fill="#FFB3C1" stroke="${PAL.ink}" stroke-width="5"/>
  ${bites ? `<circle cx="70" cy="-30" r="${16 * bites}" fill="${PAL.deep}"/>` : ''}<rect x="-3" y="-140" width="6" height="36" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="2"/><path d="M0 -150 q8 -10 0 -18 q-8 8 0 18" fill="${PAL.coral}"/></g>`;
}
function listCard(c, items, at) {   // the bucket list, ticks as each item comes up
  const k = ease.back(seg(c.lt, 0, 0.5));
  let s = `<g transform="translate(1340,520) rotate(4) scale(${k})"><rect x="-300" y="-330" width="600" height="660" rx="14" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="6"/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="-260" y1="${-200 + i * 62}" x2="260" y2="${-200 + i * 62}" stroke="${PAL.teal}" stroke-width="2" opacity="0.4"/>`;
  s += T(0, -240, 'ONE DAY…', 50, PAL.ink, { ls: 4 });
  items.forEach((it, i) => { const y = -150 + i * 120, done = c.lt > at[i]; s += `<rect x="-250" y="${y - 30}" width="44" height="44" rx="6" fill="none" stroke="${PAL.ink}" stroke-width="5"/>${done ? `<path d="M-244 ${y - 10} l14 16 l28 -36" stroke="${PAL.coral}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${T(-180, y + 4, it, 34, PAL.ink, { anchor: 'start', weight: 800, ls: 1 })}${done ? `<line x1="-184" y1="${y - 8}" x2="${-180 + it.length * 21}" y2="${y - 8}" stroke="${PAL.coral}" stroke-width="5"/>` : ''}`; });
  return s + '</g>';
}
function notes(t, x, y) { let s = ''; for (let i = 0; i < 6; i++) { const p = (t * 0.6 + i / 6) % 1; s += `<g transform="translate(${x + Math.sin(p * 6 + i) * 60 + i * 20},${y - p * 260})" opacity="${1 - p}">${T(0, 0, i % 2 ? '♪' : '♫', 48, [PAL.mustard, PAL.coral, PAL.teal][i % 3], { stroke: PAL.ink, sw: 6 })}</g>`; } return s; }
function birds(t, n = 7) { let s = ''; const r = rng(4); for (let i = 0; i < n; i++) { const x = ((t * (40 + r() * 30) + r() * 2400) % 2400) - 300, y = 160 + r() * 260, f = Math.sin(t * 10 + i) * 10; s += `<path d="M${x - 18} ${y + f} Q${x - 8} ${y - 4} ${x} ${y + 4} Q${x + 8} ${y - 4} ${x + 18} ${y + f}" stroke="${PAL.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`; } return s; }
function setPark(o = {}) {
  const t = o.t ?? 0;
  let s = sky({ ...o, dawn: o.dawn ?? 0.55 });
  s += birds(t);
  s += `<path d="M-600 760 C 0 640, 500 700, 900 680 C 1300 660, 1700 600, 2520 680 L2520 1480 L-600 1480Z" fill="#2F6E5A"/>
  <path d="M-600 860 C 200 800, 800 840, 1200 820 C 1600 800, 2000 840, 2520 820 L2520 1480 L-600 1480Z" fill="#3C8A6A"/>`;
  // pond with ripples
  s += `<ellipse cx="1420" cy="900" rx="300" ry="56" fill="#2A4E8A" stroke="${PAL.ink}" stroke-width="5"/>`;
  for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; s += `<ellipse cx="1420" cy="900" rx="${60 + p * 220}" ry="${10 + p * 40}" fill="none" stroke="#9ED8F0" stroke-width="3" opacity="${1 - p}"/>`; }
  // tree with swaying canopy
  const sw = Math.sin(t * 1.2) * 3;
  s += `<path d="M330 820 C 340 700, 320 620, 350 520" stroke="${PAL.ink}" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M330 820 C 340 700, 320 620, 350 520" stroke="#6B4A2A" stroke-width="28" fill="none" stroke-linecap="round"/>
  <g transform="rotate(${sw},350,560)"><circle cx="280" cy="470" r="110" fill="#2E8B57" stroke="${PAL.ink}" stroke-width="6"/><circle cx="420" cy="440" r="120" fill="#38A169" stroke="${PAL.ink}" stroke-width="6"/><circle cx="350" cy="370" r="110" fill="#48BB78" stroke="${PAL.ink}" stroke-width="6"/></g>`;
  // bench
  s += `<rect x="760" y="840" width="300" height="20" rx="6" fill="#8A5A3A" stroke="${PAL.ink}" stroke-width="5"/><rect x="760" y="790" width="300" height="20" rx="6" fill="#8A5A3A" stroke="${PAL.ink}" stroke-width="5"/><path d="M780 860 v50 M1040 860 v50" stroke="${PAL.ink}" stroke-width="8"/>`;
  return s;
}
function diagramImpact(lt) {
  const k = ease.in(seg(lt, 0.4, 2.0)), hit = lt > 2.0;
  let s = `<circle cx="960" cy="1500" r="900" fill="#2F72A8" stroke="${PAL.ink}" stroke-width="8"/><path d="M300 900 C 500 760, 800 700, 1100 720 C 1300 740, 1500 800, 1640 900 L1640 1080 L300 1080Z" fill="#6B9A4A" opacity="0.9"/>`;
  const ax = lerp(1700, 1080, k), ay = lerp(80, 640, k);
  if (!hit) s += `<path d="M${ax} ${ay} L${ax + 260} ${ay - 230}" stroke="${PAL.coral}" stroke-width="40" stroke-linecap="round" opacity="0.4" filter="url(#blur6)"/><circle cx="${ax}" cy="${ay}" r="44" fill="#8A7A6A" stroke="${PAL.ink}" stroke-width="6"/>`;
  else { const e = seg(lt, 2.0, 3.2); s += `<circle cx="1080" cy="660" r="${80 + e * 700}" fill="url(#glowCoral)" opacity="${1 - e * 0.6}"/><circle cx="1080" cy="660" r="${40 + e * 160}" fill="${PAL.mustard}" opacity="${0.8 * (1 - e)}"/>`; }
  // a small, sad dinosaur silhouette
  s += `<g transform="translate(560,820) scale(1.2)"><path d="M0 0 C 20 -40, 70 -46, 100 -30 C 120 -60, 150 -70, 170 -60 C 180 -54, 176 -44, 160 -44 C 150 -30, 140 -20, 120 -10 L 110 20 L 96 20 L 96 0 L 50 4 L 46 22 L 32 22 L 32 2 C 10 4, -40 10, -70 0 C -40 -6, -20 -6, 0 0Z" fill="#4A7A3A" stroke="${PAL.ink}" stroke-width="5"/><circle cx="160" cy="-56" r="4" fill="${PAL.ink}"/>${hit ? `<path d="M150 -70 l6 8 M168 -70 l-6 8" stroke="${PAL.ink}" stroke-width="3"/>` : ''}</g>`;
  return s;
}
function diagramDART(lt, after) {
  const cx = 960, cy = 520;
  let s = `<circle cx="${cx}" cy="${cy}" r="120" fill="#8A7A6A" stroke="${PAL.ink}" stroke-width="7"/><circle cx="${cx - 30}" cy="${cy - 30}" r="18" fill="#000" opacity="0.15"/><circle cx="${cx + 40}" cy="${cy + 20}" r="24" fill="#000" opacity="0.15"/>`;
  const shrink = after ? ease.out(seg(lt, 0.1, 1.2)) : 0, rx = lerp(420, 380, shrink), ry = lerp(150, 132, shrink);
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${420}" ry="${150}" fill="none" stroke="${PAL.cream}" stroke-width="3" stroke-dasharray="10 12" opacity="${after ? 0.3 : 0.7}"/>`;
  if (after) s += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${PAL.teal}" stroke-width="4"/>`;
  const a = lt * (after ? 1.1 : 0.9), mx = cx + Math.cos(a) * (after ? rx : 420), my = cy + Math.sin(a) * (after ? ry : 150);
  s += `<circle cx="${mx}" cy="${my}" r="34" fill="#A89A8A" stroke="${PAL.ink}" stroke-width="5"/>`;
  if (!after) { const k = seg(lt % 4, 0.5, 3.5), sx = lerp(1900, mx, k), sy = lerp(80, my, k);
    if (k < 1) s += `<path d="M${sx} ${sy} l60 -40" stroke="${PAL.mustard}" stroke-width="6" opacity="0.6"/><rect x="${sx - 14}" y="${sy - 10}" width="28" height="20" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><rect x="${sx - 44}" y="${sy - 4}" width="30" height="8" fill="${PAL.teal}"/><rect x="${sx + 14}" y="${sy - 4}" width="30" height="8" fill="${PAL.teal}"/>`;
    else s += `<circle cx="${mx}" cy="${my}" r="60" fill="url(#glowMustard)"/>`; }
  s += T(cx, cy + 220, 'DIDYMOS', 22, PAL.cream, { op: 0.6, ls: 5, weight: 700 }) + T(mx, my - 50, 'DIMORPHOS', 18, PAL.cream, { op: 0.6, ls: 4, weight: 700 });
  return s;
}
function moneyGrid(lt) {
  let s = ''; const k = seg(lt, 0.3, 2.0);
  for (let i = 0; i < 100; i++) { const x = 560 + (i % 20) * 40, y = 640 + Math.floor(i / 20) * 40, cash = i >= 97, on = i / 100 < k;
    s += `<rect x="${x}" y="${y}" width="32" height="32" rx="5" fill="${!on ? '#2A2770' : cash ? PAL.mustard : PAL.teal}" stroke="${PAL.ink}" stroke-width="2"/>${on && !cash ? T(x + 16, y + 22, (i * 7 % 2) ? '1' : '0', 16, PAL.ink, { mono: true, weight: 700, ls: 0 }) : ''}${on && cash ? T(x + 16, y + 23, '£', 20, PAL.ink, { ls: 0 }) : ''}`; }
  return s;
}

const MOODS = [
  { at: 'L01', mood: 'sunny' }, { at: 'L02', mood: 'silence' }, { at: 'L03', mood: 'tense' },
  { at: 'L14', mood: 'silence' }, { at: 'L15', mood: 'hopeful', gain: 0.9 }, { at: 'H3', mood: 'tense', gain: 0.6 },
  { at: 'H4', mood: 'sunny', gain: 0.75 }, { at: 'H6', mood: 'hopeful', gain: 0.8 }, { at: 'H7', mood: 'tense', gain: 0.5 },
  { at: 'L41', mood: 'silence' }, { at: 'H8', mood: 'hopeful', gain: 0.8 }, { at: 'H9', mood: 'hopeful', gain: 1.1 }, { at: 'L52', mood: 'tense', gain: 0.7 },
];

const SHOTS = [
  /* =================== COLD OPEN =================== */
  { from: 'L01', cutSfx: false, sfx: [[0, 'chime', 0.6]], captionY: 850,
    draw: c => {
      const glitch = c.lt > c.d - 0.35;
      let w = setStudio({ storm: 0, t: c.t, screen: glitch ? 'static' : 'sunny' });
      w += place(1250, 900, 1.55, VALE({ expression: 'happy', pose: 'pointing', look: [-0.6, -0.1], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'neutral', angle: 82, flutter: 0.1, t: c.t, blink: blinkAt(c.t, 2) }));
      return cam(w, { x: 1000, y: 540, z: push(c, 1.0, 1.06), t: c.t, shake: glitch ? 6 : 0 })
        + strip({ lt: 9, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0 });
    }, hud: c => hudBug(NO, 0) + hudLive('06:12', c.t, 0) },
  { from: 'L02', cutSfx: 'static',
    draw: c => {
      let w = setStudio({ storm: 0.15, t: c.t, screen: 'static' });
      w += place(1250, 900, 1.55, VALE({ expression: 'neutral', pose: 'idle', look: [-0.9, -0.3], blink: blinkAt(c.t), t: c.t, marker: false }));
      return cam(w, { x: 1250, y: 470, z: 1.75, t: c.t, shake: 1.5 }) + `<rect width="1920" height="1080" fill="#000" opacity="${0.15 * (Math.sin(c.t * 47) > 0.6 ? 1 : 0)}"/>`;
    }, hud: c => hudBug(NO, 0.2) + hudLive('06:13', c.t, 0.2) },
  { from: 'L03', captionY: 850, sfx: [[0.2, 'glitch', 0.8]],
    draw: c => {
      const fl = Math.max(0.5, c.line('L03').end - 2.6), st = ease.inOut(seg(c.lt, 0.3, 1.6));
      let pins = ''; const r = rng(9);
      for (let i = 0; i < 14; i++) { const x = 380 + r() * 900, y0 = 230 + r() * 380, d0 = 0.6 + r() * (c.d - 1.5), k = seg(c.lt, d0, d0 + 1.1);
        pins += `<g transform="translate(${x + k * 40},${y0 + ease.in(k) * 700}) rotate(${k * 160}) scale(0.5)"><path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/></g>`; }
      let w = setStudio({ storm: st, t: c.t, screen: c.lt < 0.6 ? 'static' : 'signal', screenInner: pins });
      w += `<rect x="1100" y="560" width="700" height="400" fill="url(#glowCoral)" opacity="${st}"/>`;
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fl + 0.9 ? 'neutral' : c.lt > fl ? 'shocked' : 'neutral', pose: 'idle', look: c.lt > fl ? [0.2, 0.2] : [0, 0], blink: blinkAt(c.t), t: c.t, marker: false, rimLightColor: st > 0.5 ? RIM : null }));
      w += place(1830, 790, 1.35, GUST({ expression: c.lt > fl ? 'smug' : 'neutral', angle: lerp(82, 180, ease.back(seg(c.lt, fl - 0.2, fl + 0.6))), flutter: 0.2 + st * 0.6, t: c.t, look: [-0.8, 0] }));
      return cam(w, { x: 1040, y: 540, z: push(c, 1.12, 1.0), t: c.t })
        + strip({ lt: c.lt, label: c.lt > fl ? '100% CHANCE OF:' : 'FORECAST:', from: 'SUNNY', to: 'ENDING', flipAt: fl, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['crack', 'blank', 'blank', 'blank', 'q'], storm: st });
    }, hud: c => hudBug(NO, ease.inOut(seg(c.lt, 0.3, 1.6))) + hudLive('06:13', c.t, 1) },
  { from: 'L04', to: 'L05', sfx: [[0.1, 'riser', 0.9], [1.6, 'slam', 0.7], [0.0, 'crowd', 0.5]],
    draw: c => {
      const cr = ease.inOut(seg(c.lt, 0.2, 1.8)), five = c.at('L05');
      let w = setStreet({ t: c.t, crack: cr, dawn: 0.05, lit: 0.6 });
      w += place(470, 1000, 1.5, HALE({ expression: 'shocked', pose: 'idle', look: [0.3, -0.9], t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'crack', t: c.t } }));
      w += place(1480, 1000, 1.35, PIP({ expression: 'shocked', pose: 'wave', look: [-0.3, -0.9], bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'crack', t: c.t } }));
      w += place(960, 1060, 1.95, YOU({ expression: 'shocked', pose: 'idle', look: c.lt > five + 0.4 ? [0, 0] : [-0.2, -0.95], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM,
        marker: { state: c.lt > five ? 'alert' : 'calm', icon: 'crack', color: PAL.coral, label: c.lt > five ? '9 HRS' : null, labelColor: PAL.coral, t: c.t } }));
      const k = ease.inOut(seg(c.lt, 0, 2.4));
      return cam(w, { x: 960, y: lerp(260, 560, k), z: lerp(1.35, 1.02, k), t: c.t, shake: cr < 1 && cr > 0 ? 3 : 0.6 }) + vig;
    }, hud: c => hud(c, { clock: '06:13' }), trans: c => rippleIn(c.lt, { color: PAL.coral }) },
  { from: 'L06', sfx: [[0.65, 'slam', 0.6], [0.95, 'slam', 0.45]], captionY: 1030,
    draw: c => cardTitle({ lt: c.lt, lines: ['WHAT IF THE WORLD', 'ENDED TODAY?'], no: NO }), hud: c => '' },

  /* =================== HOUR 1 — THE ALERT =================== */
  chapter(1),
  { from: 'L07', sfx: [[0.0, 'alert', 1]],
    draw: c => {
      const bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.05 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.45"/>`;
      const buzz = Math.sin(c.lt * 90) * 6 * (c.lt < 1.8 ? 1 : 0.3);
      return bg + cam(phoneProp(960 + buzz, 560, 1.2, { lt: c.lt, state: 'alert', clock: '06:13', count: Math.min(47, 1 + Math.floor(c.lt * 26)), rot: -4 + buzz * 0.3 }), { z: push(c, 1, 1.08), t: c.t, shake: 2 }) + vig;
    }, hud: c => hud(c, { clock: clk(1, 13), ...HR(1) }) },
  { from: 'L08', to: 'L09', sfx: [[0.1, 'crowd', 0.4]],
    draw: c => {
      const nine = c.at('L09'), k = ease.out(seg(c.lt, 0, nine - 0.2)), yx = 1280, yy = 368, zk = ease.inOut(seg(c.lt, nine - 0.1, nine + 1.0));
      let w = setPinMap({ t: c.t, reveal: k, n: 950 });
      w += place(yx, yy + 30, 0.9, marker({ state: c.lt > nine ? 'alert' : 'calm', color: PAL.coral, label: c.lt > nine ? 'YOU' : null, labelColor: PAL.coral, t: c.t }));
      const num = c.lt < nine ? `<g opacity="${seg(c.lt, 0.2, 0.6)}"><rect x="0" y="90" width="1920" height="300" fill="${PAL.deep}" opacity="0.82"/><rect x="460" y="110" width="1000" height="260" fill="url(#glowMustard)"/>${T(960, 250, (Math.round(82 * ease.out(seg(c.lt, 0.2, nine - 0.5))) / 10).toFixed(1) + ' BILLION', 150, PAL.mustard, { stroke: PAL.deep, sw: 14 })}${T(960, 320, 'PHONES BUZZ AT ONCE', 34, PAL.cream, { ls: 8, weight: 800 })}${T(960, 360, 'SOURCE · UN WORLD POPULATION PROSPECTS 2024', 18, PAL.cream, { ls: 3, weight: 600, op: 0.55 })}</g>` : '';
      return cam(w, { x: lerp(960, yx, zk), y: lerp(540, yy, zk), z: lerp(1, 3.2, zk), t: c.t }) + num + vig;
    }, hud: c => hud(c, { clock: clk(1, 14), ...HR(1) }) },
  { from: 'L10', sfx: [[0.3, 'static', 0.6], [1.0, 'alert', 0.4]],
    draw: c => cam(screensWall(c), { z: push(c, 1.0, 1.12), t: c.t, shake: 0.8 }) + vig, hud: c => hud(c, { clock: clk(1, 16), ...HR(1) }) },
  { from: 'L11', sfx: [[0.2, 'glitch', 0.6], [1.3, 'glitch', 0.4]],
    draw: c => {
      const bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.1 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.5"/>`;
      let w = phoneProp(700, 560, 1.15, { lt: c.lt, state: 'sending', sent: c.lt < 1 ? 3 : 1, bars: Math.max(0, 4 - Math.floor(c.lt * 1.6)), clock: '06:21', rot: -3 });
      w += place(1380, 1080, 1.7, YOU({ expression: 'panicked', pose: 'handsOnHead', look: [-0.6, 0.2], t: c.t, marker: { state: 'alert', icon: 'bang', t: c.t } }));
      return bg + cam(w, { z: push(c, 1, 1.06), t: c.t, shake: 1 }) + vig;
    }, hud: c => hud(c, { clock: clk(1, 21), ...HR(1) }) },
  { from: 'L12', captionY: 850, sfx: [[0.2, 'chime', 0.35]],
    draw: c => {
      let w = setStudio({ storm: 0.85, t: c.t, screen: 'signal' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > c.d * 0.6 ? 'happy' : 'neutral', pose: 'idle', look: [0, 0], blink: blinkAt(c.t), t: c.t, marker: false, rimLightColor: RIM }));
      w += place(1830, 790, 1.35, GUST({ expression: 'neutral', angle: 120, flutter: 0.5, t: c.t }));
      return cam(w, { x: lerp(1100, 1250, ease.inOut(c.p)), y: lerp(540, 470, ease.inOut(c.p)), z: push(c, 1.1, 1.75), t: c.t })
        + strip({ lt: 9, label: '100% CHANCE OF:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral });
    }, hud: c => hudBug(NO, 0.85) + hudLive(clk(1, 40), c.t, 0.85) },

  /* =================== HOUR 2 — THE STREETS =================== */
  chapter(2),
  { from: 'L13', sfx: [[0.3, 'heartbeat', 0.8], [1.5, 'heartbeat', 0.9]],
    draw: c => {
      const k = seg(c.lt, 0, c.d);
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.3, lit: 0.8 });
      for (let i = 0; i < 4; i++) { const x = [140, 380, 1500, 1730][i], f = 0.6 + 0.4 * Math.sin(c.t * (9 + i * 3)); w += `<ellipse cx="${x}" cy="520" rx="${180 * f}" ry="${220 * f}" fill="url(#glowCoral)" opacity="${0.9 * k + 0.2}"/>`; }
      w += place(960, 1080, 2.0, YOU({ expression: 'panicked', pose: 'handsOnHead', look: [Math.sin(c.t * 3) * 0.8, -0.2], t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }));
      return cam(w, { y: 560, z: push(c, 1.05, 1.25), t: c.t, shake: 2 + k * 5, rot: Math.sin(c.t * 2) * 1.2 }) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="${0.12 * k}"/>` + vig;
    }, hud: c => hud(c, { clock: clk(2, 13), ...HR(2) }) },
  { from: 'L14', cutSfx: 'tick',
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.35, lit: 0.8 });
      w += place(960, 1080, 2.0, YOU({ expression: 'neutral', pose: 'idle', look: [Math.sin(c.lt * 1.4) * 0.9, 0], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, icon: 'q', t: c.t } }));
      return cam(w, { x: 960, y: 520, z: push(c, 1.25, 1.45), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(2, 14), ...HR(2) }) },
  { from: 'L15', sfx: [[0.4, 'pop', 0.9]], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: 'RARE', bigY: 380, bigSize: 230, bigColor: PAL.mustard, lines: ['MASS PANIC IN REAL DISASTERS', 'MOST PEOPLE STAY CALM — AND HELP'], lineSize: 40, source: 'Disaster Research Center, University of Delaware (Quarantelli)', sourceY: 580,
      bgInner: (() => { let s = ''; for (let i = 0; i < 9; i++) { const x = 330 + i * 160, show = c.lt > 2.2; s += place(x, 980, 0.55, YOU({ style: { hoodie: [PAL.cream, PAL.mustard, PAL.teal][i % 3], beanie: [PAL.coral, PAL.indigo, '#6B5CA5'][i % 3], skin: [SKIN.a, SKIN.c, SKIN.e, SKIN.b][i % 4] }, expression: show ? 'happy' : 'neutral', pose: show && i % 2 ? 'shrug' : 'idle', t: c.t + i, marker: { state: 'calm', t: c.t + i } })); } return s; })() }),
    hud: c => hud(c, { clock: clk(2, 20), ...HR(2) }) },
  { from: 'L16', to: 'L17', sfx: [[0.2, 'crowd', 0.6]],
    draw: c => {
      const kettle = c.at('L17');
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.55, lit: 0.9, chairs: chairProp(1180, 900, 1.3, PAL.coral) + chairProp(1330, 910, 1.3, PAL.mustard) + chairProp(1480, 905, 1.3, PAL.teal) });
      const hx = lerp(380, 780, ease.inOut(seg(c.lt, 0, kettle))), bob = c.lt < kettle ? Math.abs(Math.sin(c.lt * 7)) * 8 : 0;
      w += place(1400, 980, 1.35, extra(EXTRAS[0], { expression: 'happy', pose: 'shrug', look: [-0.6, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(1650, 990, 1.3, extra(EXTRAS[1], { expression: c.lt > kettle ? 'happy' : 'smug', pose: 'idle', look: [-0.8, 0], t: c.t + 1, marker: { state: 'calm', t: c.t + 1 } }));
      w += place(hx, 1000 - bob, 1.6, HALE({ expression: 'happy', pose: 'carry', look: [0.6, 0], t: c.t, blink: blinkAt(c.t), marker: { state: 'calm', t: c.t } }));
      w += c.lt < kettle ? chairProp(hx + 10, 1000 - bob - 40, 1.25, PAL.cream) : teapot(hx + 20, 1000 - 190, 1.3, c.t * 20);
      if (c.lt > kettle) w += bubble(hx + 160, 560, 'TEA, ANYONE?', { lt: c.lt - kettle, size: 32, tail: -80 });
      return cam(w, { x: lerp(820, 1000, c.p), y: 560, z: 1.08, t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(2, 40), ...HR(2) }) },
  { from: 'L18', to: 'L19', sfx: [[0.3, 'pop', 0.8]],
    draw: c => {
      const yes = c.lt > c.at('L19');
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.6, lit: 0.9 });
      w += place(960, 1000, 2.3, PIP({ expression: yes ? 'happy' : 'neutral', pose: yes ? 'handsOnHead' : 'wave', look: [0, -0.2], t: c.t, bounce: yes ? Math.abs(Math.sin(c.lt * 7)) : 0, blink: blinkAt(c.t), marker: { state: 'calm', label: 'PIP', t: c.t } }));
      w += yes ? bubble(1330, 430, 'YESSSS!', { lt: c.lt - c.at('L19'), size: 46, tail: -60 }) : bubble(1380, 470, 'IS SCHOOL CANCELLED?', { lt: c.lt - 0.3, size: 34, tail: -120 });
      return cam(w, { x: 1050, y: 560, z: 1.05, t: c.t });
    }, hud: c => hud(c, { clock: clk(2, 52), ...HR(2) }) },
  { from: 'L20', sfx: [[0.1, 'whoosh', 0.4], [1.0, 'pop', 0.7]],
    draw: c => {
      let w = setStudio({ storm: 1, t: c.t, screen: 'signal' });
      w += place(1150, 900, 1.55, VALE({ expression: 'smug', pose: 'idle', look: [0.9, 0], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'happy', angle: 182, flutter: 0.6, t: c.t, look: [-0.9, 0] }));
      w += `<g opacity="${seg(c.lt, 1.5, 1.9)}">${bubble(1640, 300, 'COFFEE = DANGER', { lt: c.lt - 1.5, size: 30, tail: 40 })}</g>`;
      const k = ease.inOut(seg(c.lt, 0.3, 2.5));
      return cam(w, { x: lerp(1150, 1720, k), y: lerp(540, 500, k), z: lerp(1.0, 1.75, k), t: c.t });
    }, hud: c => hud(c, { clock: clk(2, 58) }) },

  /* =================== HOUR 3 — THE SCIENCE =================== */
  chapter(3),
  { from: 'L21', to: 'L22', captionY: 850, sfx: [[0.2, 'static', 0.4]],
    draw: c => {
      let inner = ''; const r = rng(2);
      for (let i = 0; i < 6; i++) { const x = 420 + (i % 3) * 320, y = 260 + Math.floor(i / 3) * 210; inner += `<rect x="${x}" y="${y}" width="290" height="180" rx="10" fill="#0B0A22" stroke="${PAL.teal}" stroke-width="3"/><path d="M${x + 20} ${y + 150} L${x + 70} ${y + 40} L${x + 120} ${y + 120} L${x + 170} ${y + 60} L${x + 270} ${y + 140}" stroke="${PAL.coral}" stroke-width="5" fill="none"/>${T(x + 145, y + 30, ['NASA', 'ESA', 'JAXA', 'CERN', 'ISRO', 'CNSA'][i] + ' · ???', 20, PAL.cream, { weight: 800, op: 0.8 })}`; }
      let w = setStudio({ storm: 1, t: c.t, screen: 'signal', screenInner: `<rect x="330" y="180" width="1020" height="500" fill="#0B0A22" opacity="0.85"/>` + inner });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > c.at('L22') ? 'smug' : 'neutral', pose: 'pointing', look: [-0.7, -0.2], blink: blinkAt(c.t), t: c.t, marker: false, rimLightColor: RIM }));
      return cam(w, { x: 1000, y: 520, z: push(c, 1.0, 1.1), t: c.t })
        + strip({ lt: 9, label: '100% CHANCE OF:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral });
    }, hud: c => hudBug(NO, 1) + hudLive(clk(3, 13), c.t, 1) + hudHour('HOUR 03', 'THE SCIENCE', c.lt) },
  { from: 'L23', sfx: [[2.0, 'slam', 0.9], [0.4, 'riser', 0.6]], captionY: 1050,
    draw: c => {
      let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(diagramImpact(c.lt), { z: 1, t: c.t, shake: c.lt > 2 && c.lt < 2.8 ? 10 : 0 });
      s += `<g opacity="${seg(c.lt, 0.2, 0.6)}"><rect x="60" y="126" width="250" height="46" rx="8" fill="${PAL.teal}"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 800 })}</g>`;
      s += T(960, 250, '66 MILLION YEARS AGO', 96, PAL.mustard, { stroke: PAL.deep, sw: 14, op: seg(c.lt, 0.2, 0.7) }) + T(960, 320, 'A ~10 KM ROCK HIT WHAT IS NOW MEXICO', 34, PAL.cream, { ls: 5, weight: 800, op: seg(c.lt, 0.8, 1.2) });
      return s + T(960, 370, 'SOURCE · NASA', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 });
    }, hud: c => hud(c, { clock: clk(3, 20), ...HR(3) }) },
  { from: 'L24', to: 'L25', sfx: [[1.0, 'whoosh', 0.6]], captionY: 1050,
    draw: c => {
      const after = c.lt > c.at('L25'), la = after ? c.lt - c.at('L25') : c.lt;
      let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t) + diagramDART(la, after);
      s += `<g><rect x="60" y="126" width="250" height="46" rx="8" fill="${PAL.teal}"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 800 })}</g>`;
      s += T(960, 190, after ? '−32 MINUTES' : 'NASA · DART · 2022', after ? 120 : 70, after ? PAL.teal : PAL.mustard, { stroke: PAL.deep, sw: 12 });
      if (after) s += T(960, 250, 'CHANGE IN THE MOONLET’S ORBIT AFTER IMPACT', 30, PAL.cream, { ls: 4, weight: 800, op: seg(la, 0.4, 0.8) });
      return s + T(960, 900, 'SOURCE · NASA DOUBLE ASTEROID REDIRECTION TEST, 2022', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 });
    }, hud: c => hud(c, { clock: clk(3, 34), ...HR(3) }), get sfx() { return [[1.0, 'whoosh', 0.5]]; } },
  { from: 'L26', sfx: [[0.3, 'heartbeat', 0.6]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.4, lit: 0.6 });
      w += place(960, 1080, 1.9, YOU({ expression: 'sad', pose: 'idle', look: [0, -0.9], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'crack', t: c.t } }));
      const k = ease.inOut(c.p);
      return cam(w, { x: 960, y: lerp(560, 300, k), z: lerp(1.1, 1.3, k), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(3, 50), ...HR(3) }) },

  /* =================== HOUR 4 — THE LIST =================== */
  chapter(4),
  { from: 'L27', to: 'L28', sfx: [[0.3, 'pop', 0.7], [1.2, 'pop', 0.6], [2.0, 'pop', 0.6]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.65, lit: 0.9 });
      w += place(560, 1060, 1.9, YOU({ expression: c.lt > c.at('L28') ? 'smug' : 'neutral', pose: 'pointing', look: [0.9, -0.2], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }));
      return cam(w, { z: 1.0, t: c.t }) + listCard(c, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [9e9, 9e9, 9e9]);
    }, hud: c => hud(c, { clock: clk(4, 13), ...HR(4) }) },
  { from: 'L29', sfx: [[0.5, 'pop', 0.6], [1.4, 'pop', 0.6], [2.3, 'pop', 0.6]],
    draw: c => {
      const poses = ['wave', 'pointing', 'handsOnHead', 'carry'], pi = Math.floor(c.lt * 2.6) % 4, hop = Math.abs(Math.sin(c.lt * Math.PI * 2.6)) * 22;
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.7, lit: 0.9 });
      w += place(1450, 990, 1.3, extra(EXTRAS[0], { expression: 'happy', pose: Math.floor(c.lt * 2.6) % 2 ? 'shrug' : 'idle', look: [-0.7, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(480, 990, 1.25, PIP({ expression: 'happy', pose: 'wave', look: [0.7, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(960, 1010 - hop, 1.75, HALE({ expression: 'happy', pose: poses[pi], look: [Math.sin(c.lt * 3) * 0.5, -0.2], t: c.t, blink: blinkAt(c.t), marker: { state: 'calm', t: c.t } }));
      w += notes(c.t, 1100, 520);
      return cam(w, { y: 560, z: 1.08, t: c.t, rot: Math.sin(c.lt * Math.PI * 1.3) * 1.5 }) + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 9e9, 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 22), ...HR(4) }) },
  { from: 'L30', sfx: [[0.3, 'pop', 0.7], [1.5, 'pop', 0.7], [2.6, 'pop', 0.8]],
    draw: c => {
      const bites = Math.min(3, Math.floor(c.lt / 1.1));
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.72, lit: 0.9 });
      w += place(960, 1020, 2.2, PIP({ expression: 'happy', pose: 'idle', look: [0.3, 0.4], bounce: Math.abs(Math.sin(c.lt * 5)) * 0.6, t: c.t, blink: blinkAt(c.t), marker: { state: 'calm', label: ['BREAKFAST', 'LUNCH', '2ND BREAKFAST', '2ND BREAKFAST'][bites], t: c.t } }));
      w += cake(1260, 1000, 1.4, bites / 3);
      return cam(w, { x: 1060, y: 580, z: 1.1, t: c.t }) + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 0, 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 40), ...HR(4) }) },
  { from: 'L31', sfx: [[0.6, 'tick', 0.6]],
    draw: c => {
      const down = c.lt > 1.0;
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.75, lit: 0.6 });
      w += place(960, 1080, 2.1, YOU({ expression: down ? 'happy' : 'neutral', pose: down ? 'idle' : 'phone', look: down ? [0, -0.5] : [0.3, 0.3], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, icon: 'heart', t: c.t } }));
      if (!down) w += phoneInHand(960, 1080, 2.1);
      else w += `<g transform="translate(1240,1050) rotate(-80)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="#1B1845"/></g>`;
      return cam(w, { x: 960, y: 480, z: push(c, 1.2, 1.4), t: c.t }) + vig + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 0, down ? 0 : 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 55), ...HR(4) }) },

  /* =================== HOUR 5 — THE SHOPS =================== */
  chapter(5),
  { from: 'L32', sfx: [[0.3, 'crowd', 0.5], [0.8, 'chime', 0.4]],
    draw: c => {
      let w = setShop({ t: c.t, empty: 0.3 });
      w += place(560, 1000, 1.35, extra(EXTRAS[2], { expression: 'happy', pose: 'pointing', look: [0.7, -0.3], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(1400, 1000, 1.4, HALE({ expression: 'smug', pose: 'wave', look: [-0.6, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(960, 1040, 1.75, YOU({ expression: 'smug', pose: 'shrug', blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, { x: lerp(860, 1000, c.p), y: 540, z: 1.05, t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(5, 13), ...HR(5) }) },
  { from: 'L33', sfx: [[0.4, 'pop', 0.8]], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: '~97%', bigY: 330, bigSize: 200, bigColor: PAL.teal, lines: ['OF UK MONEY ISN’T CASH', 'IT’S NUMBERS IN BANK COMPUTERS'], lineSize: 38, source: 'Bank of England, Money creation in the modern economy (2014)', bgInner: '' }) + moneyGrid(c.lt),
    hud: c => hud(c, { clock: clk(5, 30), ...HR(5) }) },
  { from: 'L34', sfx: [[0.3, 'crowd', 0.4]],
    draw: c => {
      let w = setShop({ t: c.t, empty: 0.4 + c.p * 0.4 });
      const r = rng(3);
      for (let i = 0; i < 18; i++) { const x = r() * 1920, sp = 60 + r() * 60, y = ((c.t * sp + r() * 1200) % 1300) - 150;
        w += `<g transform="translate(${x + Math.sin(c.t + i) * 30},${y}) rotate(${Math.sin(c.t * 2 + i) * 40})"><rect x="-40" y="-20" width="80" height="40" rx="4" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="3"/>${T(0, 10, '$', 26, PAL.ink)}</g>`; }
      w += place(960, 1040, 1.9, YOU({ expression: 'smug', pose: 'shrug', look: [0, -0.4], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, { x: 960, y: 520, z: push(c, 1.1, 1.3), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(5, 45), ...HR(5) }) },

  /* =================== HOUR 6 — THE PARK =================== */
  chapter(6),
  { from: 'L35', to: 'L36', sfx: [[0.2, 'chime', 0.3]],
    draw: c => {
      let w = setPark({ t: c.t, crack: 1, dawn: 0.6 });
      w += place(1720, 990, 1.0, GUST({ expression: c.lt > c.at('L36') ? 'happy' : 'neutral', angle: 20 + Math.sin(c.t) * 10, flutter: 0.4, t: c.t }));
      const k = ease.inOut(c.p);
      return cam(w, { x: lerp(700, 1200, k), y: lerp(420, 600, k), z: 1.15, t: c.t });
    }, hud: c => hud(c, { clock: clk(6, 13), ...HR(6) }) },
  { from: 'L37', sfx: [[0.3, 'chime', 0.25]],
    draw: c => {
      let w = setPark({ t: c.t, crack: 1, dawn: 0.62 });
      w += place(910, 900, 1.5, YOU({ expression: c.lt > 1.5 ? 'happy' : 'neutral', pose: 'idle', look: [0.2, -0.95], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } }));
      return cam(w, { x: 910, y: lerp(560, 360, ease.inOut(c.p)), z: lerp(1.6, 1.15, ease.inOut(c.p)), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(6, 40), ...HR(6) }) },

  /* =================== HOUR 7 — THE CALL =================== */
  chapter(7),
  { from: 'L38', sfx: [[0.6, 'tick', 0.6], [1.6, 'ring', 0.8]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.75, lit: 0.4 });
      w += place(960, 1080, 2.1, YOU({ expression: 'sad', pose: 'phone', look: [-0.3, 0.2], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'bang', label: '9%', t: c.t } })) + phoneInHand(960, 1080, 2.1);
      return cam(w, { x: 960, y: 480, z: push(c, 1.15, 1.4), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(7, 13), ...HR(7) }) },
  { from: 'L39', to: 'L40', sfx: [[0.3, 'pop', 0.5]], captionY: 1050,
    draw: c => {
      const q = c.at('L40') + 1.4;
      return cardFact({ lt: c.lt, lines: c.lt < q ? ['THE MOST COMMON REGRET', 'OF THE DYING'] : ['THE MOST COMMON REGRET OF THE DYING'], lineSize: c.lt < q ? 56 : 36, bigY: c.lt < q ? 420 : 380,
        big: c.lt < q ? '' : '“I WISH I’D HAD THE COURAGE.”', bigSize: 96, bigColor: PAL.cream, source: 'Bronnie Ware, The Top Five Regrets of the Dying' });
    }, hud: c => hud(c, { clock: clk(7, 20), ...HR(7) }) },
  { from: 'L41', cutSfx: false, sfx: [[0.2, 'heartbeat', 0.5]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.8, lit: 0.4 });
      w += place(960, 1080, 2.1, YOU({ expression: c.lt > 1.0 ? 'happy' : 'sad', pose: 'phone', look: [0, 0.1], blink: blinkAt(c.t + 1), t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } })) + phoneInHand(960, 1080, 2.1);
      return cam(w, { x: 990, y: 420, z: push(c, 1.6, 1.85), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(7, 31), ...HR(7) }), trans: c => dip(c.lt, c.d, 0.4, 0.01) },

  /* =================== HOUR 8 — THE TEA =================== */
  chapter(8),
  { from: 'L42', to: 'L44', sfx: [[0.2, 'chime', 0.3]],
    draw: c => {
      const keep = c.at('L44');
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.85, lit: 1, chairs: chairProp(700, 960, 1.4, PAL.coral) + chairProp(1230, 960, 1.4, PAL.mustard) });
      w += place(720, 1000, 1.7, HALE({ expression: c.lt > keep ? 'happy' : 'neutral', pose: 'carry', look: [0.7, 0], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'calm', label: '81', t: c.t } }));
      w += teapot(760, 1000 - 200, 1.3, c.t * 20);
      w += place(1220, 1010, 1.75, YOU({ expression: c.lt > keep ? 'happy' : 'neutral', pose: 'idle', look: [-0.8, 0], blink: blinkAt(c.t, 1), t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } }));
      w += cup(1170, 790, 1.6);
      if (c.lt > keep) w += bubble(540, 420, 'THE PEOPLE.', { lt: c.lt - keep, size: 40, tail: 60 });
      return cam(w, { x: 960, y: lerp(560, 600, c.p), z: push(c, 1.05, 1.25), t: c.t }) + vig;
    }, hud: c => hud(c, { clock: clk(8, 13), ...HR(8) }) },
  { from: 'L45', to: 'L46', sfx: [[0.4, 'pop', 0.7]], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: c.lt > c.at('L46') ? 'RELATIONSHIPS > MONEY' : 'SINCE 1938', bigY: 330, bigSize: c.lt > c.at('L46') ? 110 : 170, bigColor: PAL.mustard,
      lines: c.lt > c.at('L46') ? ['THE BIGGEST PREDICTOR OF A HAPPY, HEALTHY LIFE'] : ['HARVARD HAS FOLLOWED THE SAME LIVES', 'FOR MORE THAN 85 YEARS'], lineSize: 38, source: 'Harvard Study of Adult Development', sourceY: 540,
      bgInner: (() => { let s = ''; for (let i = 0; i < 7; i++) s += place(420 + i * 180, 990, 0.62, YOU({ style: { hoodie: [PAL.cream, PAL.mustard, PAL.teal, '#6B5CA5'][i % 4], beanie: [PAL.indigo, PAL.teal, '#6B5CA5', PAL.mustard][i % 4], skin: [SKIN.a, SKIN.c, SKIN.e, SKIN.b, SKIN.d][i % 5] }, expression: 'happy', pose: i % 3 ? 'idle' : 'shrug', t: c.t + i, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t + i } })); return s; })() }),
    hud: c => hud(c, { clock: clk(8, 40), ...HR(8) }) },

  /* =================== HOUR 9 — THE ROOF =================== */
  chapter(9),
  { from: 'L47', to: 'L49', sfx: [[0.2, 'crowd', 0.4], [2.0, 'riser', 0.6]],
    draw: c => {
      const pull = ease.inOut(seg(c.lt, 0.3, c.at('L49') + 1.5)), up = [0, -0.95];
      let w = setRooftop({ t: c.t, crack: 1 });
      w += place(330, 900, 1.25, extra(EXTRAS[0], { expression: 'neutral', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(600, 905, 1.3, HALE({ expression: 'happy', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1300, 905, 1.2, PIP({ expression: 'happy', pose: 'idle', look: up, bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1560, 900, 1.25, extra(EXTRAS[1], { expression: 'neutral', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1790, 905, 1.2, extra(EXTRAS[2], { expression: 'sad', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(960, 920, 1.5, YOU({ expression: 'neutral', pose: 'idle', look: up, blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }));
      let s = cam(w, { x: 960, y: lerp(520, 470, pull), z: lerp(2.0, 0.92, pull), t: c.t }) + vig;
      const a = c.at('L48'), b = c.at('L49');
      const op = seg(c.lt, a, a + 0.5) * (1 - seg(c.lt, b + 0.5, b + 1.2));
      if (op > 0) s += `<g opacity="${op}">${T(960, 210, '117 BILLION', 140, PAL.mustard, { glow: true, stroke: PAL.deep, sw: 12 })}${T(960, 268, 'HUMANS HAVE EVER LIVED', 32, PAL.cream, { ls: 8, weight: 800 })}${T(960, 302, 'SOURCE · POPULATION REFERENCE BUREAU', 18, PAL.cream, { ls: 3, weight: 600, op: 0.6 })}</g>`;
      return s;
    }, hud: c => hud(c, { clock: clk(9, 13), ...HR(9) }) },

  /* =================== SIGN-OFF & TEASE =================== */
  { from: 'L50', to: 'L51', sfx: [[0.2, 'chime', 0.5]], captionY: 850,
    draw: c => {
      const fl = Math.max(0.8, c.line('L50').end - 1.6), q = c.at('L51'), m = ease.inOut(seg(c.lt, q - 0.3, q + 0.8));
      let w = setStudio({ storm: lerp(0.9, 0.35, seg(c.lt, fl, fl + 1.5)), t: c.t, screen: 'sunny' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fl ? 'happy' : 'neutral', pose: 'idle', look: c.lt > q ? [0, 0] : [-0.3, 0], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'happy', angle: lerp(180, 82, ease.out(seg(c.lt, fl, fl + 1))), flutter: 0.15, t: c.t }));
      return cam(w, { x: lerp(1000, 1250, m), y: lerp(540, 470, m), z: lerp(1.0, 1.7, m), t: c.t })
        + strip({ lt: c.lt, label: 'STATUS:', from: 'ENDING', to: 'STILL HERE', flipAt: fl, fromColor: PAL.coral, toColor: PAL.mustard, days: ['crack', 'blank', 'blank', 'blank', 'q'], daysTo: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: lerp(1, 0.3, seg(c.lt, fl, fl + 1)) });
    }, hud: c => hudBug(NO, 0.5) + hudLive('15:12', c.t, 0.5) },
  { from: 'L52', pad: 3.2, captionY: 850, sfx: [[0.3, 'tick', 0.8], [0.6, 'flap', 0.8]],
    draw: c => {
      const fz = c.line('L52').end * 0.55, tt = c.lt > fz ? fz : c.lt;
      let w = setStudio({ storm: 0.6, t: tt, screen: 'static' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fz ? 'shocked' : 'smug', pose: 'idle', look: [-0.4, 0], t: tt, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'shocked', angle: -20, flutter: 1, t: tt }));
      const end = c.line('L52').end, k = ease.out(seg(c.lt, end + 0.2, end + 1.0));
      let s = cam(w, { x: 1000, y: 540, z: push(c, 1.0, 1.1), t: tt })
        + strip({ lt: c.lt, tag: 'TOMORROW', label: 'FORECAST:', from: 'STILL HERE', to: 'TIME STOPS', flipAt: 0.6, fromColor: PAL.mustard, toColor: PAL.teal, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['clock', 'clock', 'clock', 'clock', 'clock'], storm: 0.6 });
      if (c.lt > fz) s += `<rect width="1920" height="1080" fill="${PAL.teal}" opacity="0.12"/>`;
      if (k > 0) s += `<rect width="1920" height="1080" fill="${PAL.deep}" opacity="${0.92 * k}"/><g opacity="${k}">${T(960, 470, 'THE LAST BROADCAST', 70, PAL.cream, { ls: 12 })}${T(960, 560, 'NEXT FORECAST: WHAT IF TIME STOPPED FOR EVERYONE EXCEPT YOU?', 30, PAL.mustard, { ls: 3, weight: 800 })}${T(960, 650, 'SUBSCRIBE · STAY TUNED', 26, PAL.coral, { ls: 8, weight: 800 })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 0.6) + hudLive('15:13', c.t, 0.6) },
];
