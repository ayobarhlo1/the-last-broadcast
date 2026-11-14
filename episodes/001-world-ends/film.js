/* =====================================================================
   THE LAST BROADCAST No. 01 — What If The World Ended Today (~6 min)
   v2: flash-forward hook, keyframed cameras (camK), parallax (layers),
   gestures (gesture), emotion keys (emotion), squash takes (take).
   All timing is shot-local and anchored to lines with c.at('Lxx').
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
const chapter = n => ({ from: 'H' + n, transType: 'zoom', sfx: [[0, 'swell', 0.5]],
  draw: c => cardChapter({ lt: c.lt, hour: n, title: CH[n][0], clock: CH[n][1] }) + lightSweep(c.lt - 0.2, 0.9), hud: c => hudBug(NO, 1), noCaptions: true });
const vig = `<rect width="1920" height="1080" fill="url(#vig)"/>`;
const phoneInHand = (x, y, s) => `<g transform="translate(${x + 72 * s},${y - 300 * s}) rotate(18)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="${PAL.teal}" opacity="0.8"/></g>`;
/* scene helpers: parallax street / roof / park, plain studio */
const street = (c, k, o, chars) => layers(sky({ t: c.t, crack: 1, ...o }), streetNear({ t: c.t, crack: 1, ...o }) + chars, { ...k, t: c.t }, 0.3) + vig;
const roof = (c, k, o, chars) => layers(sky({ t: c.t, crack: 1, dawn: 0.15, ...o }), rooftopNear({ t: c.t, ...o }) + chars, { ...k, t: c.t }, 0.25) + vig;
const valeAt = (c, o) => place(1250, 900, 1.55, VALE({ t: c.t, blink: blinkAt(c.t), marker: false, ...o }));
const gustAt = (c, o) => place(1830, 790, 1.35, GUST({ t: c.t, blink: blinkAt(c.t, 2), ...o }));
const E = (c, keys) => emotion(keys, c.lt);                 // {expression, blink}
const stamp = (txt, lt, x = 960, y = 200, col = PAL.coral) => { const k = ease.back(seg(lt, 0, 0.18)); return `<g transform="translate(${x},${y}) scale(${lerp(1.6, 1, k)}) rotate(-4)" opacity="${seg(lt, 0, 0.06)}"><rect x="-150" y="-52" width="300" height="80" rx="40" fill="${col}" stroke="${PAL.ink}" stroke-width="6"/>${T(0, 10, txt, 46, PAL.ink, { ls: 5 })}</g>`; };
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
  let s = o.noSky ? '' : sky({ ...o, dawn: o.dawn ?? 0.55 }) + birds(t);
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
  { at: 'L04', mood: 'tense', gain: 0.8 }, { at: 'L01', mood: 'sunny', gain: 0.6 }, { at: 'L02', mood: 'silence' }, { at: 'L03', mood: 'tense', gain: 0.7 },
  { at: 'L14', mood: 'silence' }, { at: 'L15', mood: 'hopeful', gain: 0.6 }, { at: 'H3', mood: 'tense', gain: 0.5 },
  { at: 'L26', mood: 'piano', gain: 0.8 },                                   // "nobody has practised for this"
  { at: 'H4', mood: 'sunny', gain: 0.5 }, { at: 'H6', mood: 'hopeful', gain: 0.55 },
  { at: 'H7', mood: 'piano', gain: 1.0 },                                    // the call → the tea: one long piano piece
  { at: 'H9', mood: 'piano', gain: 1.15 },                                   // the roof
  { at: 'L52', mood: 'tense', gain: 0.6 },
];

/* ---------- the flash-forward montage frames (used by the hook) ---------- */
const FLASH = [
  ['HOUR 01', c => `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}"/>` + phoneProp(960 + Math.sin(c.t * 90) * 8, 560, 1.25, { lt: 0.5, state: 'alert', count: 47, rot: -6 })],
  ['HOUR 02', c => street(c, { z: 1.4, y: 520 }, { dawn: 0.3, lit: 0.9 }, crowd([[((200 + c.t * 520) % 2300) - 150, 900, 0.9, 0, { expression: 'terrified', pose: 'handsOnHead', walk: c.t * 14, t: c.t }], [2150 - ((c.t * 470) % 2300), 910, 0.95, 2, { expression: 'terrified', walk: c.t * 14, t: c.t }], [((900 + c.t * 400) % 2300) - 150, 885, 0.85, 7, { expression: 'crying', walk: c.t * 12, t: c.t }], [2150 - ((700 + c.t * 560) % 2300), 895, 0.85, 11, { expression: 'terrified', pose: 'handsOnHead', walk: c.t * 15, t: c.t }]], { far: true }) + place(960, 1080, 2.1, YOU({ expression: 'terrified', pose: 'handsOnHead', t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }))) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="0.18"/>`],
  ['HOUR 04', c => street(c, { z: 1.25, y: 560 }, { dawn: 0.7, lit: 0.9 }, place(960, 1010 - Math.abs(Math.sin(c.t * 8)) * 26, 1.8, HALE({ expression: 'joyful', pose: ['wave', 'pointing', 'handsOnHead'][Math.floor(c.t * 5) % 3], t: c.t, marker: false })) + notes(c.t, 1120, 520))],
  ['HOUR 07', c => street(c, { z: 1.7, y: 420, x: 990 }, { dawn: 0.8, lit: 0.4 }, place(960, 1080, 2.1, YOU({ expression: 'crying', pose: 'phone', t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } })) + phoneInHand(960, 1080, 2.1))],
  ['HOUR 09', c => roof(c, { z: 1.0, y: 500 }, {}, [330, 600, 960, 1300, 1560].map((x, i) => place(x, 905, i === 2 ? 1.5 : 1.25, i === 1 ? HALE({ expression: 'awe', look: [0, -0.95], t: c.t, rimLightColor: RIM, marker: false }) : i === 3 ? PIP({ expression: 'awe', look: [0, -0.95], bounce: 0, t: c.t, rimLightColor: RIM, marker: false }) : i === 2 ? YOU({ expression: 'awe', look: [0, -0.95], t: c.t, rimLightColor: RIM, marker: false }) : extra(EXTRAS[i % 3], { expression: 'awe', look: [0, -0.95], t: c.t + i, rimLightColor: RIM, marker: false }))).join(''))],
];

const SHOTS = [
  /* =================== HOOK: the sky splits =================== */
  { from: 'L04', cutSfx: false, noIntro: true, sfx: [[0.18, 'slam', 1.0], [1.4, 'heartbeat', 0.6]],
    draw: c => {
      const cr = ease.inOut(seg(c.lt, 0.15, 1.2));
      const ex = E(c, [[0, 'shocked'], [1.3, 'terrified']]), sq = take(c.lt, 0.2, 1.4);
      const chars = crowd([[230, 900, 1.05, 0, { ...E(c, [[0, 'shocked'], [1.6, 'terrified']]), pose: 'handsOnHead', look: [0.2, -0.95], t: c.t }], [700, 880, 0.95, 1, { expression: 'shocked', look: [0, -0.9], t: c.t }], [1230, 885, 0.95, 2, { ...E(c, [[0, 'shocked'], [1.4, 'terrified']]), pose: 'pointing', look: [-0.2, -0.95], t: c.t }], [1700, 895, 1.0, 4, { expression: 'terrified', look: [-0.3, -0.9], t: c.t }], [1880, 880, 0.9, 6, { expression: 'shocked', look: [-0.4, -0.9], t: c.t }]], { far: true }) + place(470, 1000, 1.5, HALE({ ...E(c, [[0, 'shocked'], [1.5, 'terrified']]), pose: gesture(HALE_POSES, [[0, 'idle'], [1.5, 'handsOnHead']], c.lt), look: [0.3, -0.9], t: c.t, squash: take(c.lt, 0.25), rimLightColor: RIM, marker: { state: c.lt > 1.2 ? 'panic' : 'calm', icon: 'crack', t: c.t } }))
        + place(1480, 1000, 1.35, PIP({ ...E(c, [[0, 'shocked'], [1.7, 'crying']]), pose: gesture(PIP_POSES, [[0, 'wave'], [1.7, 'handsOnHead']], c.lt), look: [-0.3, -0.9], bounce: 0, t: c.t, squash: take(c.lt, 0.3), rimLightColor: RIM, marker: { state: c.lt > 1.4 ? 'panic' : 'calm', icon: 'crack', t: c.t } }))
        + place(960, 1060, 1.95, YOU({ ...ex, pose: gesture(YOU_POSES, [[0, 'idle'], [1.3, 'handsOnHead']], c.lt), look: [-0.1, -0.95], t: c.t, squash: sq, rimLightColor: PAL.rimRed, marker: { state: c.lt > 1.0 ? 'panic' : 'alert', icon: 'crack', t: c.t } }));
      let s = street(c, camK([{ t: 0, y: 170, z: 1.7 }, { t: 0.9, y: 220, z: 1.55 }, { t: 2.6, y: 560, z: 1.02 }, { t: c.d, y: 500, z: 1.18 }], c.lt, { shake: cr > 0 && cr < 1 ? 7 : 1.2 }), { crack: cr, dawn: 0.05, lit: 0.6 }, chars);
      s += flash(c.lt - 0.15, 0.35);
      s += `<g opacity="${seg(c.lt, 0.6, 0.9) * (1 - seg(c.lt, 1.6, 2.0))}">${T(960, 175, '06:13 AM', 40, PAL.coral, { mono: true, weight: 700, ls: 8, stroke: PAL.ink, sw: 8 })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 1) + hudLive('06:13', c.t, 1) },
  { from: 'L05', transType: 'zoom', get sfx() { return [...Array(7).keys()].map(i => [0.3 + i, 'tick', 0.9]).concat([[0.1, 'heartbeat', 0.8]]); },
    draw: c => {
      const left = 9 * 3600 - Math.floor(c.lt), hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left / 60) % 60).padStart(2, '0'), ss = String(left % 60).padStart(2, '0');
      const pulse = 1 + 0.06 * Math.exp(-(c.lt % 1) * 8);
      const chars = place(960, 1080, 2.25, YOU({ expression: 'terrified', pose: 'idle', look: [0, -0.4], t: c.t, rimLightColor: PAL.rimRed, marker: false }));
      let s = street(c, camK([{ t: 0, y: 470, z: 1.25 }, { t: c.d, y: 430, z: 1.5 }], c.lt, { shake: 1.5 }), { dawn: 0.08, lit: 0.6 }, chars);
      s += `<rect x="0" y="0" width="1920" height="300" fill="${PAL.deep}" opacity="0.55"/><g transform="translate(960,215) scale(${pulse})">${T(0, 0, `${hh}:${mm}:${ss}`, 150, PAL.coral, { mono: true, weight: 700, glow: true, stroke: PAL.ink, sw: 10, ls: 4 })}</g>${T(960, 270, 'UNTIL THE END OF THE WORLD', 26, PAL.cream, { ls: 10, weight: 800, op: 0.85 })}`;
      return s;
    }, hud: c => hudBug(NO, 1) + hudLive('06:13', c.t, 1) },
  { from: 'M1', cutSfx: false, noCaptions: true, noIntro: true,
    get sfx() { return [[0, 'impact', 0.6], [0.6, 'whoosh', 0.5], [1.22, 'whoosh', 0.5], [1.84, 'whoosh', 0.5], [2.46, 'whoosh', 0.6], [3.1, 'tape', 0.9]]; },
    draw: c => {
      if (c.lt < 3.1) {
        const i = Math.min(4, Math.floor(c.lt / 0.62)), u = c.lt - i * 0.62, [lab, fn] = FLASH[i];
        let s = `<g transform="translate(960,540) scale(${1 + u * 0.35}) rotate(${(i % 2 ? 1 : -1) * u * 3}) translate(-960,-540)">${fn(c)}</g>`;
        s += stamp(lab, u, 960, 175) + flash(u, 0.12) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
        // chromatic glitch bars
        const r = rng(Math.floor(c.lt * 20)); for (let k = 0; k < 4; k++) s += `<rect x="0" y="${r() * 1080}" width="1920" height="${4 + r() * 18}" fill="${[PAL.coral, PAL.teal][k % 2]}" opacity="${0.25 * (u < 0.15 ? 1 : 0.3)}"/>`;
        return s;
      }
      // rewind: the day runs backwards to 06:12
      const u = (c.lt - 3.1) / (c.d - 3.1), mins = Math.round(lerp(14 * 60 + 13, 6 * 60 + 12, ease.inOut(u)));
      let s = `<g filter="url(#blur6)">${street(c, { z: 1.1, y: 520 }, { crack: 1 - ease.inOut(u), dawn: lerp(0.8, 0.05, u), lit: 0.6 }, '')}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.45"/>`;
      for (let k = 0; k < 14; k++) { const y = ((k * 97 + c.lt * 900) % 1180) - 50; s += `<rect x="0" y="${y}" width="1920" height="${3 + (k % 3) * 3}" fill="#fff" opacity="0.18"/>`; }
      s += T(960, 470, '◀◀ REWIND', 110, PAL.cream, { stroke: PAL.ink, sw: 12, ls: 8 }) + T(960, 600, `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')} AM`, 70, PAL.mustard, { mono: true, weight: 700, stroke: PAL.ink, sw: 8 });
      s += `<g opacity="${seg(u, 0.55, 0.8)}">${T(960, 700, 'ONE MINUTE EARLIER…', 38, PAL.coral, { ls: 10, weight: 800, stroke: PAL.ink, sw: 6 })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 1) },

  /* =================== THE FORECAST =================== */
  { from: 'L01', transType: 'flash', noBars: true, sfx: [], captionY: 862,
    draw: c => {
      const glitch = c.lt > c.d - 0.35;
      let w = setStudio({ storm: 0, t: c.t, screen: glitch ? 'static' : 'sunny' });
      w += valeAt(c, { expression: c.lt < 1.6 ? 'joyful' : 'happy', pose: gesture(VALE_POSES, [[0, 'present'], [1.8, 'pointing'], [4.2, 'explain']], c.lt), look: c.lt < 1.8 ? [0.2, 0] : [-0.6, -0.1], squash: take(c.lt, 0.05, 0.6) });
      w += gustAt(c, { expression: 'happy', angle: 70 + Math.sin(c.t * 1.3) * 10, flutter: 0.2 });
      return cam(w, camK([{ t: 0, x: 1180, y: 480, z: 1.45 }, { t: 1.8, x: 1050, y: 520, z: 1.08 }, { t: c.d, x: 980, y: 540, z: 1.02 }], c.lt, { shake: glitch ? 7 : 0 }))
        + strip({ lt: c.lt, enter: true, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0 })
        + `<g opacity="${1 - seg(c.lt, 2.2, 2.6)}"><rect x="700" y="108" width="520" height="48" rx="24" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="4"/>${T(960, 141, '06:12 AM · ONE MINUTE EARLIER', 24, PAL.ink, { ls: 4, weight: 900 })}</g>`;
    }, hud: c => hudBug(NO, 0) + hudLive('06:12', c.t, 0) },
  { from: 'L02', transType: 'zoom', noBars: true, sfx: [[0, 'glitch', 0.5]],
    draw: c => {
      let w = setStudio({ storm: 0.15, t: c.t, screen: 'static' });
      w += valeAt(c, { ...E(c, [[0, 'happy'], [0.25, 'shocked']]), pose: gesture(VALE_POSES, [[0, 'explain'], [0.25, 'idle']], c.lt), look: [-0.9, -0.3], squash: take(c.lt, 0.25, 1.2) });
      return cam(w, camK([{ t: 0, x: 1250, y: 470, z: 1.6 }, { t: c.d, x: 1240, y: 440, z: 2.0 }], c.lt, { shake: 1.5 })) + `<rect width="1920" height="1080" fill="#000" opacity="${0.15 * (Math.sin(c.t * 47) > 0.6 ? 1 : 0)}"/>`;
    }, hud: c => hudBug(NO, 0.2) + hudLive('06:13', c.t, 0.2) },
  { from: 'L03', captionY: 862, noBars: true, sfx: [[0.2, 'glitch', 0.8]],
    draw: c => {
      const fl = Math.max(0.5, c.line('L03').end - 2.6), st = ease.inOut(seg(c.lt, 0.3, 1.6));
      let pins = ''; const r = rng(9);
      for (let i = 0; i < 14; i++) { const x = 380 + r() * 900, y0 = 230 + r() * 380, d0 = 0.6 + r() * (c.d - 1.5), k = seg(c.lt, d0, d0 + 1.1);
        pins += `<g transform="translate(${x + k * 40},${y0 + ease.in(k) * 700}) rotate(${k * 160}) scale(0.5)"><path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/></g>`; }
      let w = setStudio({ storm: st, t: c.t, screen: c.lt < 0.6 ? 'static' : 'signal', screenInner: pins });
      w += `<rect x="1100" y="560" width="700" height="400" fill="url(#glowCoral)" opacity="${st}"/>`;
      w += valeAt(c, { ...E(c, [[0, 'neutral'], [fl, 'shocked'], [fl + 1.0, 'determined']]), pose: gesture(VALE_POSES, [[0, 'idle'], [0.6, 'explain'], [fl - 0.3, 'idle'], [fl + 1.1, 'present']], c.lt), look: c.lt > fl ? [0.2, 0.2] : [0, 0], squash: take(c.lt, fl), rimLightColor: st > 0.5 ? RIM : null });
      w += gustAt(c, { expression: c.lt > fl ? 'smug' : 'neutral', angle: lerp(82, 180, ease.back(seg(c.lt, fl - 0.2, fl + 0.6))), flutter: 0.2 + st * 0.6, look: [-0.8, 0] });
      return cam(w, camK([{ t: 0, x: 1100, y: 520, z: 1.2 }, { t: fl - 0.2, x: 1040, y: 540, z: 1.0 }, { t: fl + 0.25, x: 1250, y: 470, z: 1.55, e: 'snap' }, { t: c.d, x: 1240, y: 460, z: 1.62 }], c.lt))
        + strip({ lt: c.lt, label: c.lt > fl ? '100% CHANCE OF:' : 'FORECAST:', from: 'SUNNY', to: 'ENDING', flipAt: fl, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['crack', 'blank', 'blank', 'blank', 'q'], storm: st });
    }, hud: c => hudBug(NO, ease.inOut(seg(c.lt, 0.3, 1.6))) + hudLive('06:13', c.t, 1) },
  { from: 'L06', transType: 'zoom', sfx: [[0.65, 'braam', 0.7]], captionY: 1030,
    draw: c => cardTitle({ lt: c.lt, lines: ['WHAT IF THE WORLD', 'ENDED TODAY?'], no: NO }) + lightSweep(c.lt - 1.0, 1.0), hud: c => '' },

  /* =================== HOUR 1 — THE ALERT =================== */
  chapter(1),
  { from: 'L07', sfx: [[0.0, 'buzz', 0.9]],
    draw: c => {
      const bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.05 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.45"/>`;
      const buzz = Math.sin(c.lt * 90) * 7 * (c.lt < 1.8 ? 1 : 0.3);
      return bg + cam(phoneProp(960 + buzz, 560, 1.2, { lt: c.lt, state: 'alert', clock: '06:13', count: Math.min(47, 1 + Math.floor(c.lt * 26)), rot: -4 + buzz * 0.3 }), camK([{ t: 0, z: 0.9, rot: -6 }, { t: 0.35, z: 1.08, rot: 2, e: 'back' }, { t: c.d, z: 1.18, rot: -1 }], c.lt, { shake: 2 })) + vig;
    }, hud: c => hud(c, { clock: clk(1, 13), ...HR(1) }) },
  { from: 'L08', to: 'L09', sfx: [],
    draw: c => {
      const nine = c.at('L09'), k = ease.out(seg(c.lt, 0, nine - 0.2)), yx = 1280, yy = 368, zk = ease.inOut(seg(c.lt, nine - 0.1, nine + 1.0));
      let w = setPinMap({ t: c.t, reveal: k, n: 950 });
      w += place(yx, yy + 30, 0.9, marker({ state: c.lt > nine ? 'alert' : 'calm', color: PAL.coral, label: c.lt > nine ? 'YOU' : null, labelColor: PAL.coral, t: c.t }));
      const num = c.lt < nine ? `<g opacity="${seg(c.lt, 0.2, 0.6)}"><rect x="0" y="90" width="1920" height="300" fill="${PAL.deep}" opacity="0.82"/><rect x="460" y="110" width="1000" height="260" fill="url(#glowMustard)"/>${T(960, 250, (Math.round(82 * ease.out(seg(c.lt, 0.2, nine - 0.5))) / 10).toFixed(1) + ' BILLION', 150, PAL.mustard, { stroke: PAL.deep, sw: 14 })}${T(960, 320, 'PHONES BUZZ AT ONCE', 34, PAL.cream, { ls: 8, weight: 800 })}${underline(960, 338, 520, c.lt - 0.6)}${T(960, 375, 'SOURCE · UN WORLD POPULATION PROSPECTS 2024', 18, PAL.cream, { ls: 3, weight: 600, op: 0.55 })}</g>` : '';
      return cam(w, { x: lerp(960, yx, zk), y: lerp(540, yy, zk), z: lerp(1 + c.lt * 0.02, 3.4, zk), rot: lerp(0, -3, zk), t: c.t }) + num + vig;
    }, hud: c => hud(c, { clock: clk(1, 14), ...HR(1) }) },
  { from: 'L10', sfx: [],
    draw: c => cam(screensWall(c), camK([{ t: 0, x: 600, y: 420, z: 1.6 }, { t: c.d * 0.5, x: 1300, y: 600, z: 1.3 }, { t: c.d, x: 960, y: 560, z: 1.0 }], c.lt, { shake: 0.8 })) + lightSweep(c.lt - 0.5, 0.9) + vig,
    hud: c => hud(c, { clock: clk(1, 16), ...HR(1) }) },
  { from: 'L11', sfx: [[0.2, 'glitch', 0.45]],
    draw: c => {
      const bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.1 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.5"/>`;
      let w = phoneProp(700, 560, 1.15, { lt: c.lt, state: 'sending', sent: c.lt < 1 ? 3 : 1, bars: Math.max(0, 4 - Math.floor(c.lt * 1.6)), clock: '06:21', rot: -3 });
      w += place(1380, 1080, 1.7, YOU({ ...E(c, [[0, 'shocked'], [1.4, 'angry'], [c.d - 1.5, 'terrified']]), pose: gesture(YOU_POSES, [[0, 'phone'], [1.4, 'shrug'], [c.d - 1.5, 'handsOnHead']], c.lt), look: [-0.6, 0.2], t: c.t, squash: take(c.lt, 1.4), marker: { state: 'alert', icon: 'bang', t: c.t } }));
      return bg + cam(w, camK([{ t: 0, x: 760, z: 1.25 }, { t: c.d, x: 1150, z: 1.1 }], c.lt, { shake: 1 })) + vig;
    }, hud: c => hud(c, { clock: clk(1, 21), ...HR(1) }) },
  { from: 'L12', captionY: 862, noBars: true, sfx: [],
    draw: c => {
      let w = setStudio({ storm: 0.85, t: c.t, screen: 'signal' });
      w += valeAt(c, { ...E(c, [[0, 'determined'], [c.d * 0.55, 'tearsHappy']]), pose: gesture(VALE_POSES, [[0, 'explain'], [c.d * 0.5, 'present']], c.lt), look: [0, 0], rimLightColor: RIM });
      w += gustAt(c, { expression: 'sad', angle: 120, flutter: 0.5 });
      return cam(w, camK([{ t: 0, x: 1000, y: 540, z: 1.0 }, { t: c.d, x: 1250, y: 450, z: 1.85 }], c.lt))
        + strip({ lt: 9, label: '100% CHANCE OF:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral });
    }, hud: c => hudBug(NO, 0.85) + hudLive(clk(1, 40), c.t, 0.85) },

  /* =================== HOUR 2 — THE STREETS =================== */
  chapter(2),
  { from: 'L13', sfx: [[0.4, 'heartbeat', 0.8]],
    draw: c => {
      const k = seg(c.lt, 0, c.d);
      let fire = ''; for (let i = 0; i < 4; i++) { const x = [140, 380, 1500, 1730][i], f = 0.6 + 0.4 * Math.sin(c.t * (9 + i * 3)); fire += `<ellipse cx="${x}" cy="520" rx="${180 * f}" ry="${220 * f}" fill="url(#glowCoral)" opacity="${0.9 * k + 0.2}"/>`; }
      const chars = fire + crowd([[((200 + c.t * 520) % 2300) - 150, 900, 0.9, 0, { expression: 'terrified', pose: 'handsOnHead', walk: c.t * 14, t: c.t }], [2150 - ((c.t * 470) % 2300), 910, 0.95, 2, { expression: 'terrified', walk: c.t * 14, t: c.t }], [((900 + c.t * 400) % 2300) - 150, 885, 0.85, 7, { expression: 'crying', walk: c.t * 12, t: c.t }], [2150 - ((700 + c.t * 560) % 2300), 895, 0.85, 11, { expression: 'terrified', pose: 'handsOnHead', walk: c.t * 15, t: c.t }]], { far: true }) + place(960, 1080, 2.0, YOU({ ...E(c, [[0, 'shocked'], [1.2, 'terrified']]), pose: gesture(YOU_POSES, [[0, 'idle'], [1.2, 'handsOnHead']], c.lt), look: [Math.sin(c.t * 3) * 0.8, -0.2], t: c.t, squash: take(c.lt, 1.2), rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }));
      return street(c, camK([{ t: 0, y: 600, z: 1.0 }, { t: c.d, y: 520, z: 1.35, rot: 3 }], c.lt, { shake: 2 + k * 6, rot: Math.sin(c.t * 2) * 1.5 }), { dawn: 0.3, lit: 0.8 }, chars) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="${0.14 * k}"/>`;
    }, hud: c => hud(c, { clock: clk(2, 13), ...HR(2) }) },
  { from: 'L14', transType: 'flash',
    draw: c => street(c, camK([{ t: 0, y: 520, z: 1.3 }, { t: c.d, y: 470, z: 1.55 }], c.lt), { dawn: 0.35, lit: 0.8 },
      crowd([[300, 890, 0.9, 1, { expression: 'neutral', look: [0.5, 0], t: c.t }], [470, 895, 0.9, 3, { expression: 'happy', pose: 'wave', t: c.t }], [1450, 890, 0.9, 6, { expression: 'happy', look: [-0.6, 0], t: c.t }], [1620, 900, 0.95, 7, { expression: 'neutral', pose: 'present', t: c.t }]], { far: true }) + place(960, 1080, 2.0, YOU({ ...E(c, [[0, 'shocked'], [0.6, 'neutral']]), pose: 'idle', look: [Math.sin(c.lt * 1.6) * 0.9, 0], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, icon: 'q', t: c.t } }))),
    hud: c => hud(c, { clock: clk(2, 14), ...HR(2) }) },
  { from: 'L15', sfx: [], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: 'RARE', bigY: 380, bigSize: 230, bigColor: PAL.mustard, lines: ['MASS PANIC IN REAL DISASTERS', 'MOST PEOPLE STAY CALM — AND HELP'], lineSize: 40, source: 'Disaster Research Center, University of Delaware (Quarantelli)', sourceY: 580,
      bgInner: (() => { let s = ''; const show = c.lt > c.d * 0.5; for (let i = 0; i < 9; i++) { const x = 330 + i * 160; s += place(x, 980, 0.55, YOU({ style: { hoodie: [PAL.cream, PAL.mustard, PAL.teal][i % 3], beanie: [PAL.coral, PAL.indigo, '#6B5CA5'][i % 3], skin: [SKIN.a, SKIN.c, SKIN.e, SKIN.b][i % 4] }, expression: show ? 'joyful' : 'shocked', pose: show && i % 2 ? 'shrug' : 'idle', t: c.t + i, seed: i, squash: take(c.lt, c.d * 0.5 + i * 0.05), marker: { state: show ? 'calm' : 'alert', t: c.t + i } })); } return s; })() })
      + underline(960, 412, 420, c.lt - 0.5, PAL.coral) + lightSweep(c.lt - 0.3, 0.9),
    hud: c => hud(c, { clock: clk(2, 20), ...HR(2) }) },
  { from: 'L16', to: 'L17', sfx: [],
    draw: c => {
      const kettle = c.at('L17'), walking = c.lt < kettle;
      const hx = lerp(380, 780, ease.inOut(seg(c.lt, 0, kettle))), bob = walking ? Math.abs(Math.sin(c.lt * 7)) * 8 : 0;
      let ch = crowd([[1100, 890, 0.85, 5, { expression: 'joyful', t: c.t }], [1790, 900, 0.9, 13, { expression: 'happy', pose: 'present', look: [-0.6, 0], t: c.t }]], { far: true }) + place(250, 960, 1.15, person(8, { expression: 'happy', walk: c.lt * 6, t: c.t, look: [0.6, 0] })) + chairProp(1180, 900, 1.3, PAL.coral) + chairProp(1330, 910, 1.3, PAL.mustard) + chairProp(1480, 905, 1.3, PAL.teal);
      ch += place(1400, 980, 1.35, extra(EXTRAS[0], { expression: c.lt > kettle ? 'joyful' : 'happy', pose: Math.floor(c.lt * 2.5) % 2 ? 'shrug' : 'idle', look: [-0.6, 0], t: c.t, seed: 2, marker: { state: 'calm', t: c.t } }));
      ch += place(1650, 990, 1.3, extra(EXTRAS[1], { expression: c.lt > kettle ? 'tearsHappy' : 'smug', pose: 'idle', look: [-0.8, 0], t: c.t + 1, seed: 4, marker: { state: 'calm', t: c.t + 1 } }));
      ch += place(hx, 1000 - bob, 1.6, HALE({ expression: 'joyful', pose: 'carry', look: [0.6, 0], walk: walking ? c.lt * 7 : null, t: c.t, squash: walking ? [1, 1] : take(c.lt, kettle), marker: { state: 'calm', t: c.t } }));
      ch += walking ? chairProp(hx + 10, 1000 - bob - 40, 1.25, PAL.cream) : teapot(hx + 20, 1000 - 190, 1.3, c.t * 20);
      if (!walking) ch += bubble(hx + 160, 560, 'TEA, ANYONE?', { lt: c.lt - kettle, size: 32, tail: -80 });
      return street(c, camK([{ t: 0, x: 600, y: 600, z: 1.35 }, { t: kettle, x: 900, y: 600, z: 1.2 }, { t: c.d, x: 1050, y: 560, z: 1.05 }], c.lt), { dawn: 0.55, lit: 0.9 }, ch);
    }, hud: c => hud(c, { clock: clk(2, 40), ...HR(2) }) },
  { from: 'L18', to: 'L19', sfx: [],
    draw: c => {
      const yes = c.at('L19'), y = c.lt > yes;
      let ch = place(960, 1000, 2.3, PIP({ ...E(c, [[0, 'neutral'], [yes, 'joyful']]), pose: gesture(PIP_POSES, [[0, 'wave'], [yes, 'handsOnHead']], c.lt), look: [0, -0.2], t: c.t, bounce: y ? Math.abs(Math.sin(c.lt * 8)) : 0, squash: take(c.lt, yes, 1.5), marker: { state: 'calm', label: 'PIP', t: c.t } }));
      ch += y ? bubble(1330, 430, 'YESSSS!', { lt: c.lt - yes, size: 46, tail: -60 }) : bubble(1380, 470, 'IS SCHOOL CANCELLED?', { lt: c.lt - 0.3, size: 34, tail: -120 });
      if (y) for (let i = 0; i < 18; i++) { const r = rng(i + 3), a = r() * 6.28, u = seg(c.lt, yes, yes + 1.4), d = 200 + r() * 400; ch += `<rect x="${960 + Math.cos(a) * d * u}" y="${560 + Math.sin(a) * d * u + u * u * 300}" width="16" height="10" fill="${[PAL.coral, PAL.mustard, PAL.teal][i % 3]}" transform="rotate(${u * 720 + i * 20},${960 + Math.cos(a) * d * u},${560 + Math.sin(a) * d * u})" opacity="${1 - u}"/>`; }
      return street(c, camK([{ t: 0, x: 1120, y: 520, z: 1.3 }, { t: yes, x: 1050, y: 560, z: 1.05 }, { t: yes + 0.2, x: 1000, y: 540, z: 1.2, e: 'snap' }, { t: c.d, z: 1.25, x: 1000, y: 540 }], c.lt), { dawn: 0.6, lit: 0.9 }, ch);
    }, hud: c => hud(c, { clock: clk(2, 52), ...HR(2) }) },
  { from: 'L20', transType: 'whipL', noBars: true, sfx: [],
    draw: c => {
      let w = setStudio({ storm: 1, t: c.t, screen: 'signal' });
      w += place(1150, 900, 1.55, VALE({ ...E(c, [[0, 'neutral'], [c.d * 0.6, 'smug']]), pose: gesture(VALE_POSES, [[0, 'idle'], [0.8, 'present']], c.lt), look: [0.9, 0], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += gustAt(c, { expression: 'joyful', angle: 182 + Math.sin(c.t * 3) * 6, flutter: 0.6, look: [-0.9, 0] });
      w += `<g opacity="${seg(c.lt, 1.5, 1.9)}">${bubble(1640, 300, 'COFFEE = DANGER', { lt: c.lt - 1.5, size: 30, tail: 40 })}</g>`;
      return cam(w, camK([{ t: 0, x: 1150, y: 540, z: 1.0 }, { t: 2.3, x: 1720, y: 500, z: 1.75 }, { t: c.d - 1.6, x: 1720, y: 500, z: 1.8 }, { t: c.d, x: 1300, y: 480, z: 1.5 }], c.lt));
    }, hud: c => hud(c, { clock: clk(2, 58) }) },

  /* =================== HOUR 3 — THE SCIENCE =================== */
  chapter(3),
  { from: 'L21', to: 'L22', captionY: 862, noBars: true, sfx: [],
    draw: c => {
      let inner = '';
      for (let i = 0; i < 6; i++) { const x = 420 + (i % 3) * 320, y = 260 + Math.floor(i / 3) * 210, ph = c.t * 2 + i; inner += `<rect x="${x}" y="${y}" width="290" height="180" rx="10" fill="#0B0A22" stroke="${PAL.teal}" stroke-width="3"/><path d="M${x + 20} ${y + 150} L${x + 70} ${y + 40 + Math.sin(ph) * 20} L${x + 120} ${y + 120 + Math.cos(ph) * 15} L${x + 170} ${y + 60 + Math.sin(ph * 1.3) * 25} L${x + 270} ${y + 140}" stroke="${PAL.coral}" stroke-width="5" fill="none"/>${T(x + 145, y + 30, ['NASA', 'ESA', 'JAXA', 'CERN', 'ISRO', 'CNSA'][i] + ' · ???', 20, PAL.cream, { weight: 800, op: 0.8 })}`; }
      let w = setStudio({ storm: 1, t: c.t, screen: 'signal', screenInner: `<rect x="330" y="180" width="1020" height="500" fill="#0B0A22" opacity="0.85"/>` + inner });
      w += valeAt(c, { ...E(c, [[0, 'neutral'], [c.at('L22'), 'determined']]), pose: gesture(VALE_POSES, [[0, 'pointing'], [c.at('L22'), 'explain']], c.lt), look: c.lt < c.at('L22') ? [-0.7, -0.2] : [0, 0], rimLightColor: RIM });
      return cam(w, camK([{ t: 0, x: 820, y: 420, z: 1.5 }, { t: c.at('L22'), x: 980, y: 520, z: 1.05 }, { t: c.d, x: 1220, y: 470, z: 1.6 }], c.lt))
        + strip({ lt: 9, label: '100% CHANCE OF:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral });
    }, hud: c => hudBug(NO, 1) + hudLive(clk(3, 13), c.t, 1) + hudHour('HOUR 03', 'THE SCIENCE', c.lt) },
  { from: 'L23', sfx: [[0.3, 'riser', 0.6], [2.0, 'impact', 1.0]], captionY: 1050,
    draw: c => {
      let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(diagramImpact(c.lt), camK([{ t: 0, x: 1300, y: 400, z: 1.3 }, { t: 2.0, x: 1080, y: 620, z: 1.25 }, { t: 2.1, x: 960, y: 560, z: 1.0, e: 'snap' }, { t: c.d, x: 960, y: 600, z: 1.08 }], c.lt, { shake: c.lt > 2 && c.lt < 2.8 ? 14 : 0 }));
      s += `<g opacity="${seg(c.lt, 0.2, 0.6)}"><rect x="60" y="126" width="250" height="46" rx="8" fill="${PAL.teal}"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 800 })}</g>`;
      s += T(960, 250, '66 MILLION YEARS AGO', 96, PAL.mustard, { stroke: PAL.deep, sw: 14, op: seg(c.lt, 0.2, 0.7) }) + T(960, 320, 'A ~10 KM ROCK HIT WHAT IS NOW MEXICO', 34, PAL.cream, { ls: 5, weight: 800, op: seg(c.lt, 0.8, 1.2) }) + underline(960, 336, 640, c.lt - 1.0);
      return s + T(960, 380, 'SOURCE · NASA', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 }) + flash(c.lt - 2.0, 0.3, '#FFE3C9');
    }, hud: c => hud(c, { clock: clk(3, 20), ...HR(3) }) },
  { from: 'L24', to: 'L25', captionY: 1050, get sfx() { return [[1.0, 'whoosh', 0.5]]; },
    draw: c => {
      const after = c.lt > c.at('L25'), la = after ? c.lt - c.at('L25') : c.lt;
      let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t) + cam(diagramDART(la, after), camK([{ t: 0, z: 1.25, x: 1100 }, { t: c.at('L25'), z: 1.0, x: 960 }, { t: c.d, z: 1.1, x: 960 }], c.lt));
      s += `<g><rect x="60" y="126" width="250" height="46" rx="8" fill="${PAL.teal}"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 800 })}</g>`;
      s += `<g transform="translate(960,190) scale(${after ? lerp(1.4, 1, ease.back(seg(la, 0, 0.3))) : 1})">${T(0, 0, after ? '−32 MINUTES' : 'NASA · DART · 2022', after ? 120 : 70, after ? PAL.teal : PAL.mustard, { stroke: PAL.deep, sw: 12 })}</g>`;
      if (after) s += T(960, 250, 'CHANGE IN THE MOONLET’S ORBIT AFTER IMPACT', 30, PAL.cream, { ls: 4, weight: 800, op: seg(la, 0.4, 0.8) }) + underline(960, 266, 760, la - 0.5, PAL.teal);
      return s + T(960, 900, 'SOURCE · NASA DOUBLE ASTEROID REDIRECTION TEST, 2022', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 });
    }, hud: c => hud(c, { clock: clk(3, 34), ...HR(3) }) },
  { from: 'L26', sfx: [],
    draw: c => street(c, camK([{ t: 0, y: 600, z: 1.15 }, { t: c.d, y: 260, z: 1.35 }], c.lt), { dawn: 0.4, lit: 0.6 },
      place(960, 1080, 1.9, YOU({ ...E(c, [[0, 'sad'], [c.d * 0.5, 'heartbroken']]), pose: 'idle', look: [0, -0.9], t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'crack', t: c.t } }))),
    hud: c => hud(c, { clock: clk(3, 50), ...HR(3) }) },

  /* =================== HOUR 4 — THE LIST =================== */
  chapter(4),
  { from: 'L27', to: 'L28', sfx: [],
    draw: c => street(c, camK([{ t: 0, x: 700, y: 560, z: 1.3 }, { t: c.d, x: 1060, y: 540, z: 1.05 }], c.lt), { dawn: 0.65, lit: 0.9 },
        crowd([[1200, 900, 0.9, 0, { expression: 'joyful', pose: 'shrug', t: c.t }], [1450, 905, 0.9, 4, { expression: 'happy', pose: 'explain', t: c.t }], [1750, 900, 0.9, 6, { expression: 'joyful', pose: 'pointing', t: c.t }]], { far: true }) + place(560, 1060, 1.9, YOU({ ...E(c, [[0, 'determined'], [c.at('L28'), 'smug']]), pose: gesture(YOU_POSES, [[0, 'idle'], [0.6, 'pointing']], c.lt), look: [0.9, -0.2], blink: blinkAt(c.t), t: c.t, squash: take(c.lt, 0.6, 0.6), marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } })))
      + listCard(c, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [9e9, 9e9, 9e9]),
    hud: c => hud(c, { clock: clk(4, 13), ...HR(4) }) },
  { from: 'L29', sfx: [],
    draw: c => {
      const beat = c.lt * 2.6, pi = Math.floor(beat) % 4, hop = Math.abs(Math.sin(beat * Math.PI)) * 26;
      const poses = ['wave', 'pointing', 'handsOnHead', 'carry'];
      let ch = crowd([[700, 880, 0.85, 12, { expression: 'joyful', pose: 'present', t: c.t }], [1250, 880, 0.85, 13, { expression: 'joyful', pose: Math.floor(c.lt * 2.6) % 2 ? 'shrug' : 'pointing', t: c.t }], [1720, 925, 1.0, 2, { expression: 'joyful', pose: Math.floor(c.lt * 2.6) % 2 ? 'shrug' : 'idle', t: c.t }], [250, 920, 1.0, 7, { expression: 'joyful', pose: 'explain', t: c.t }]], { far: true }) + place(1450, 990, 1.3, extra(EXTRAS[0], { expression: 'joyful', pose: gesture(YOU_POSES, [[0, 'idle'], [0.8, 'shrug']], c.lt % 1.6), look: [-0.7, 0], t: c.t, seed: 3, marker: { state: 'calm', t: c.t } }));
      ch += place(480, 990, 1.25, PIP({ expression: 'joyful', pose: 'wave', look: [0.7, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      ch += place(960, 1010 - hop, 1.75, HALE({ expression: 'joyful', pose: gesture(HALE_POSES, [[0, poses[(pi + 3) % 4]], [Math.floor(beat) / 2.6, poses[pi]]], c.lt, 0.18), look: [Math.sin(c.lt * 3) * 0.5, -0.2], t: c.t, walk: c.lt * 9, squash: [1 + (hop < 4 ? 0.06 : 0), 1 - (hop < 4 ? 0.06 : 0)], marker: { state: 'calm', t: c.t } }));
      ch += notes(c.t, 1100, 520);
      return street(c, camK([{ t: 0, y: 560, z: 1.35 }, { t: c.d, y: 580, z: 1.05 }], c.lt, { rot: Math.sin(c.lt * Math.PI * 1.3) * 2 }), { dawn: 0.7, lit: 0.9 }, ch)
        + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 9e9, 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 22), ...HR(4) }) },
  { from: 'L30', sfx: [],
    draw: c => {
      const bites = Math.min(3, Math.floor(c.lt / 1.1));
      let ch = place(960, 1020, 2.2, PIP({ expression: bites % 2 ? 'joyful' : 'awe', pose: 'idle', look: [0.3, 0.4], bounce: Math.abs(Math.sin(c.lt * 5)) * 0.6, t: c.t, squash: take(c.lt % 1.1, 0.05, 0.8), marker: { state: 'calm', label: ['BREAKFAST', 'LUNCH', '2ND BREAKFAST', '2ND BREAKFAST'][bites], t: c.t } }));
      ch += cake(1260, 1000, 1.4, bites / 3);
      return street(c, camK([{ t: 0, x: 1150, y: 640, z: 1.4 }, { t: c.d, x: 1060, y: 580, z: 1.12 }], c.lt), { dawn: 0.72, lit: 0.9 }, ch)
        + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 0, 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 40), ...HR(4) }) },
  { from: 'L31', sfx: [],
    draw: c => {
      const down = c.lt > 1.0;
      let ch = place(960, 1080, 2.1, YOU({ ...E(c, [[0, 'neutral'], [1.0, 'joyful']]), pose: gesture(YOU_POSES, [[0, 'phone'], [1.0, 'idle']], c.lt, 0.5), look: down ? [0, -0.5] : [0.3, 0.3], t: c.t, squash: take(c.lt, 1.0, 0.5), rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, icon: 'heart', t: c.t } }));
      ch += !down ? phoneInHand(960, 1080, 2.1) : `<g transform="translate(${1240},${lerp(820, 1050, ease.in(seg(c.lt, 1.0, 1.4)))}) rotate(-80)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="#1B1845"/></g>`;
      return street(c, camK([{ t: 0, y: 480, z: 1.5 }, { t: c.d, y: 430, z: 1.25 }], c.lt), { dawn: 0.75, lit: 0.6 }, ch)
        + listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [0, 0, down ? 0 : 9e9]).replace('translate(1340,520) rotate(4)', 'translate(1700,250) rotate(6) scale(0.35)');
    }, hud: c => hud(c, { clock: clk(4, 55), ...HR(4) }) },

  /* =================== HOUR 5 — THE SHOPS =================== */
  chapter(5),
  { from: 'L32', sfx: [],
    draw: c => {
      let w = setShop({ t: c.t, empty: 0.3 });
      w += crowd([[260, 980, 1.15, 1, { expression: 'joyful', pose: 'present', t: c.t }], [1700, 985, 1.15, 9, { expression: 'smug', pose: 'wave', t: c.t }], [760, 930, 0.95, 5, { expression: 'joyful', t: c.t }], [1200, 930, 0.95, 12, { expression: 'awe', t: c.t }]], { far: true });
      w += place(560, 1000, 1.35, extra(EXTRAS[2], { expression: 'joyful', pose: gesture(YOU_POSES, [[0, 'idle'], [0.5, 'pointing']], c.lt), look: [0.7, -0.3], t: c.t, seed: 5, marker: { state: 'calm', t: c.t } }));
      w += place(1400, 1000, 1.4, HALE({ expression: 'smug', pose: 'wave', look: [-0.6, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(960, 1040, 1.75, YOU({ ...E(c, [[0, 'awe'], [1.4, 'smug']]), pose: gesture(YOU_POSES, [[0, 'idle'], [1.4, 'shrug']], c.lt), t: c.t, squash: take(c.lt, 1.4, 0.6), marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, camK([{ t: 0, x: 700, y: 500, z: 1.3 }, { t: c.d, x: 1050, y: 540, z: 1.05 }], c.lt)) + vig;
    }, hud: c => hud(c, { clock: clk(5, 13), ...HR(5) }) },
  { from: 'L33', sfx: [], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: c2 => '~' + Math.round(97 * ease.out(seg(c2, 0.2, 1.4))) + '%', bigY: 330, bigSize: 200, bigColor: PAL.teal, lines: ['OF UK MONEY ISN’T CASH', 'IT’S NUMBERS IN BANK COMPUTERS'], lineSize: 38, source: 'Bank of England, Money creation in the modern economy (2014)', bgInner: '' }) + moneyGrid(c.lt) + lightSweep(c.lt - 1.6, 0.9),
    hud: c => hud(c, { clock: clk(5, 30), ...HR(5) }) },
  { from: 'L34', sfx: [],
    draw: c => {
      let w = setShop({ t: c.t, empty: 0.4 + c.p * 0.4 });
      const r = rng(3);
      for (let i = 0; i < 18; i++) { const x = r() * 1920, sp = 60 + r() * 60, y = ((c.t * sp + r() * 1200) % 1300) - 150;
        w += `<g transform="translate(${x + Math.sin(c.t + i) * 30},${y}) rotate(${Math.sin(c.t * 2 + i) * 40})"><rect x="-40" y="-20" width="80" height="40" rx="4" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="3"/>${T(0, 10, '$', 26, PAL.ink)}</g>`; }
      w += crowd([[420, 980, 1.2, 4, { expression: 'joyful', pose: 'explain', t: c.t }], [1500, 985, 1.2, 0, { expression: 'awe', pose: 'shrug', t: c.t }]]);
      w += place(960, 1040, 1.9, YOU({ ...E(c, [[0, 'smug'], [c.d * 0.55, 'awe']]), pose: gesture(YOU_POSES, [[0, 'shrug'], [c.d * 0.55, 'idle']], c.lt), look: [0, -0.4], t: c.t, marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, camK([{ t: 0, y: 560, z: 1.0 }, { t: c.d, y: 470, z: 1.4 }], c.lt)) + vig;
    }, hud: c => hud(c, { clock: clk(5, 45), ...HR(5) }) },

  /* =================== HOUR 6 — THE PARK =================== */
  chapter(6),
  { from: 'L35', to: 'L36', sfx: [],
    draw: c => {
      const k = camK([{ t: 0, x: 600, y: 360, z: 1.3 }, { t: c.d, x: 1250, y: 620, z: 1.1 }], c.lt);
      return layers(sky({ t: c.t, crack: 1, dawn: 0.6 }) + birds(c.t), setPark({ t: c.t, noSky: true }) + crowd([[820, 900, 0.85, 1, { expression: 'happy', look: [0.3, -0.6], t: c.t }], [980, 905, 0.85, 3, { expression: 'joyful', t: c.t }], [((300 + c.t * 45) % 1900), 960, 1.0, 5, { expression: 'joyful', walk: c.t * 7, t: c.t }], [1350, 850, 0.75, 12, { expression: 'awe', look: [0, -0.9], t: c.t }]]) + place(1720, 990, 1.0, GUST({ expression: c.lt > c.at('L36') ? 'joyful' : 'neutral', angle: 20 + Math.sin(c.t) * 10, flutter: 0.4, t: c.t })), k, 0.4);
    }, hud: c => hud(c, { clock: clk(6, 13), ...HR(6) }) },
  { from: 'L37', sfx: [],
    draw: c => {
      const k = camK([{ t: 0, x: 910, y: 600, z: 1.7 }, { t: c.d, x: 910, y: 360, z: 1.15 }], c.lt);
      return layers(sky({ t: c.t, crack: 1, dawn: 0.62 }) + birds(c.t), setPark({ t: c.t, noSky: true }) + crowd([[560, 860, 0.8, 6, { expression: 'awe', look: [0, -0.95], t: c.t }], [1300, 850, 0.75, 9, { expression: 'awe', look: [0, -0.95], t: c.t }], [1500, 860, 0.8, 1, { expression: 'neutral', look: [0, -0.95], t: c.t }]], { far: true }) + place(910, 900, 1.5, YOU({ ...E(c, [[0, 'neutral'], [1.5, 'awe']]), pose: 'idle', look: [0.2, -0.95], t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } })), k, 0.4) + vig;
    }, hud: c => hud(c, { clock: clk(6, 40), ...HR(6) }) },

  /* =================== HOUR 7 — THE CALL =================== */
  chapter(7),
  { from: 'L38', sfx: [[1.6, 'ring', 0.7]],
    draw: c => street(c, camK([{ t: 0, y: 520, z: 1.1 }, { t: c.d, y: 440, z: 1.45 }], c.lt), { dawn: 0.75, lit: 0.4 },
      place(960, 1080, 2.1, YOU({ ...E(c, [[0, 'sad'], [c.d * 0.6, 'heartbroken']]), pose: gesture(YOU_POSES, [[0, 'idle'], [c.d * 0.5, 'phone']], c.lt, 0.5), look: [-0.3, 0.2], t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'bang', label: '9%', t: c.t } })) + (c.lt > c.d * 0.6 ? phoneInHand(960, 1080, 2.1) : '')),
    hud: c => hud(c, { clock: clk(7, 13), ...HR(7) }) },
  { from: 'L39', to: 'L40', sfx: [], captionY: 1050,
    draw: c => {
      const q = c.at('L40') + 1.4;
      return cardFact({ lt: c.lt, lines: c.lt < q ? ['THE MOST COMMON REGRET', 'OF THE DYING'] : ['THE MOST COMMON REGRET OF THE DYING'], lineSize: c.lt < q ? 56 : 36, bigY: c.lt < q ? 420 : 380,
        big: c.lt < q ? '' : '“I WISH I’D HAD THE COURAGE.”', bigSize: 96, bigColor: PAL.cream, source: 'Bronnie Ware, The Top Five Regrets of the Dying' }) + (c.lt > q ? underline(960, 410, 900, c.lt - q, PAL.mustard, 0.8) : '');
    }, hud: c => hud(c, { clock: clk(7, 20), ...HR(7) }) },
  { from: 'L41', cutSfx: false, sfx: [],
    draw: c => street(c, camK([{ t: 0, x: 990, y: 440, z: 1.6 }, { t: c.d, x: 990, y: 400, z: 2.0 }], c.lt), { dawn: 0.8, lit: 0.4 },
      place(960, 1080, 2.1, YOU({ ...E(c, [[0, 'crying'], [1.3, 'tearsHappy']]), pose: 'phone', look: [0, 0.1], t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } })) + phoneInHand(960, 1080, 2.1)),
    hud: c => hud(c, { clock: clk(7, 31), ...HR(7) }), trans: c => dip(c.lt, c.d, 0.4, 0.01) },

  /* =================== HOUR 8 — THE TEA =================== */
  chapter(8),
  { from: 'L42', to: 'L44', sfx: [],
    draw: c => {
      const keep = c.at('L44');
      let ch = crowd([[300, 900, 0.9, 4, { expression: 'happy', pose: 'present', t: c.t }], [1600, 905, 0.95, 0, { expression: 'happy', look: [-0.5, 0], t: c.t }], [1800, 900, 0.9, 10, { expression: 'joyful', t: c.t }]], { far: true }) + chairProp(700, 960, 1.4, PAL.coral) + chairProp(1230, 960, 1.4, PAL.mustard);
      ch += place(720, 1000, 1.7, HALE({ ...E(c, [[0, 'happy'], [c.at('L43'), 'neutral'], [keep, 'tearsHappy']]), pose: gesture(HALE_POSES, [[0, 'carry'], [c.at('L43'), 'wave'], [keep - 0.3, 'carry']], c.lt), look: [0.7, 0], t: c.t, rimLightColor: RIM, marker: { state: 'calm', label: '81', t: c.t } }));
      if (c.lt < c.at('L43') || c.lt > keep - 0.3) ch += teapot(760, 1000 - 200, 1.3, c.t * 20);
      ch += place(1220, 1010, 1.75, YOU({ ...E(c, [[0, 'happy'], [c.at('L43'), 'neutral'], [keep, 'tearsHappy']]), pose: 'idle', look: [-0.8, 0], t: c.t, seed: 1, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } }));
      ch += cup(1170, 790, 1.6);
      if (c.lt > keep) ch += bubble(540, 420, 'THE PEOPLE.', { lt: c.lt - keep, size: 40, tail: 60 });
      return street(c, camK([{ t: 0, x: 960, y: 600, z: 1.05 }, { t: c.at('L43'), x: 820, y: 520, z: 1.45 }, { t: keep, x: 960, y: 560, z: 1.2 }, { t: c.d, x: 960, y: 540, z: 1.32 }], c.lt), { dawn: 0.85, lit: 1 }, ch);
    }, hud: c => hud(c, { clock: clk(8, 13), ...HR(8) }) },
  { from: 'L45', to: 'L46', sfx: [], captionY: 1050,
    draw: c => cardFact({ lt: c.lt, big: c.lt > c.at('L46') ? 'RELATIONSHIPS > MONEY' : 'SINCE 1938', bigY: 330, bigSize: c.lt > c.at('L46') ? 110 : 170, bigColor: PAL.mustard,
      lines: c.lt > c.at('L46') ? ['THE BIGGEST PREDICTOR OF A HAPPY, HEALTHY LIFE'] : ['HARVARD HAS FOLLOWED THE SAME LIVES', 'FOR MORE THAN 85 YEARS'], lineSize: 38, source: 'Harvard Study of Adult Development', sourceY: 540,
      bgInner: (() => { let s = ''; for (let i = 0; i < 7; i++) s += place(420 + i * 180, 990, 0.62, YOU({ style: { hoodie: [PAL.cream, PAL.mustard, PAL.teal, '#6B5CA5'][i % 4], beanie: [PAL.indigo, PAL.teal, '#6B5CA5', PAL.mustard][i % 4], skin: [SKIN.a, SKIN.c, SKIN.e, SKIN.b, SKIN.d][i % 5] }, expression: c.lt > c.at('L46') ? 'joyful' : 'happy', pose: i % 3 ? 'idle' : 'shrug', t: c.t + i, seed: i, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t + i } })); return s; })() }) + lightSweep(c.lt - c.at('L46'), 0.9),
    hud: c => hud(c, { clock: clk(8, 40), ...HR(8) }) },

  /* =================== HOUR 9 — THE ROOF =================== */
  chapter(9),
  { from: 'L47', to: 'L49', sfx: [[2.0, 'riser', 0.6]],
    draw: c => {
      const up = [0, -0.95], l49 = c.at('L49'), emo = E(c, [[0, 'neutral'], [1.2, 'awe'], [l49 + 2.5, 'tearsHappy']]);
      let ch = crowd([[180, 860, 0.95, 1, { ...emo, look: up, t: c.t }], [470, 855, 0.9, 9, { ...emo, look: up, t: c.t }], [780, 850, 0.9, 5, { expression: 'awe', look: up, t: c.t }], [1140, 852, 0.9, 12, { ...emo, look: up, t: c.t }], [1430, 855, 0.92, 3, { expression: 'awe', look: up, t: c.t }], [1700, 858, 0.95, 7, { ...emo, look: up, t: c.t }], [1900, 860, 0.9, 0, { expression: 'awe', look: up, t: c.t }]], { far: true }) + place(330, 900, 1.25, extra(EXTRAS[0], { ...emo, pose: 'idle', look: up, t: c.t, seed: 1, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      ch += place(600, 905, 1.3, HALE({ ...E(c, [[0, 'happy'], [1.0, 'awe']]), pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      ch += place(1300, 905, 1.2, PIP({ ...E(c, [[0, 'awe'], [l49, 'joyful']]), pose: gesture(PIP_POSES, [[0, 'idle'], [l49, 'wave']], c.lt), look: up, bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      ch += place(1560, 900, 1.25, extra(EXTRAS[1], { ...emo, pose: 'idle', look: up, t: c.t, seed: 3, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      ch += place(1790, 905, 1.2, extra(EXTRAS[2], { ...E(c, [[0, 'sad'], [l49, 'tearsHappy']]), pose: 'idle', look: up, t: c.t, seed: 5, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      ch += place(960, 920, 1.5, YOU({ ...E(c, [[0, 'neutral'], [0.9, 'awe'], [l49 + 3.2, 'tearsHappy']]), pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }));
      let s = roof(c, camK([{ t: 0, x: 960, y: 520, z: 2.1 }, { t: c.at('L48'), x: 960, y: 470, z: 1.35 }, { t: l49 + 1.5, x: 960, y: 420, z: 0.95 }, { t: c.d, x: 960, y: 380, z: 0.9 }], c.lt), {}, ch);
      const a = c.at('L48'), b = l49, op = seg(c.lt, a, a + 0.5) * (1 - seg(c.lt, b + 0.5, b + 1.2));
      if (op > 0) s += `<g opacity="${op}" transform="translate(960,210) scale(${lerp(1.3, 1, ease.back(seg(c.lt, a, a + 0.4)))})">${T(0, 0, Math.round(117 * ease.out(seg(c.lt, a, a + 1.5))) + ' BILLION', 140, PAL.mustard, { glow: true, stroke: PAL.deep, sw: 12 })}${T(0, 58, 'HUMANS HAVE EVER LIVED', 32, PAL.cream, { ls: 8, weight: 800 })}${T(0, 92, 'SOURCE · POPULATION REFERENCE BUREAU', 18, PAL.cream, { ls: 3, weight: 600, op: 0.6 })}</g>`;
      return s;
    }, hud: c => hud(c, { clock: clk(9, 13), ...HR(9) }) },

  /* =================== SIGN-OFF & TEASE =================== */
  { from: 'L50', to: 'L51', transType: 'flash', noBars: true, sfx: [], captionY: 862,
    draw: c => {
      const fl = Math.max(0.8, c.line('L50').end - 1.6), q = c.at('L51');
      let w = setStudio({ storm: lerp(0.9, 0.35, seg(c.lt, fl, fl + 1.5)), t: c.t, screen: 'sunny' });
      w += valeAt(c, { ...E(c, [[0, 'neutral'], [fl, 'tearsHappy'], [q, 'happy']]), pose: gesture(VALE_POSES, [[0, 'idle'], [1.0, 'explain'], [q, 'present']], c.lt), look: c.lt > q ? [0, 0] : [-0.3, 0] });
      w += gustAt(c, { expression: c.lt > fl ? 'joyful' : 'neutral', angle: lerp(180, 82, ease.out(seg(c.lt, fl, fl + 1))), flutter: 0.15 });
      return cam(w, camK([{ t: 0, x: 1000, y: 540, z: 1.0 }, { t: fl, x: 1050, y: 520, z: 1.1 }, { t: q + 0.4, x: 1250, y: 450, z: 1.85 }, { t: c.d, x: 1250, y: 440, z: 2.0 }], c.lt))
        + strip({ lt: c.lt, label: 'STATUS:', from: 'ENDING', to: 'STILL HERE', flipAt: fl, fromColor: PAL.coral, toColor: PAL.mustard, days: ['crack', 'blank', 'blank', 'blank', 'q'], daysTo: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: lerp(1, 0.3, seg(c.lt, fl, fl + 1)) });
    }, hud: c => hudBug(NO, 0.5) + hudLive('15:12', c.t, 0.5) },
  { from: 'L52', pad: 3.2, captionY: 862, noBars: true, sfx: [[0.3, 'tick', 0.6]],
    draw: c => {
      const fz = c.line('L52').end * 0.55, tt = c.lt > fz ? fz : c.lt;
      let w = setStudio({ storm: 0.6, t: tt, screen: 'static' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fz ? 'shocked' : 'smug', pose: gesture(VALE_POSES, [[0, 'explain'], [fz - 0.3, 'pointing']], tt), look: [-0.4, 0], t: tt, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'terrified', angle: -20, flutter: 1, t: tt }));
      const end = c.line('L52').end, k = ease.out(seg(c.lt, end + 0.2, end + 1.0));
      let s = cam(w, camK([{ t: 0, x: 1100, y: 520, z: 1.25 }, { t: fz, x: 1000, y: 540, z: 1.05 }], tt))
        + strip({ lt: c.lt, tag: 'TOMORROW', label: 'FORECAST:', from: 'STILL HERE', to: 'TIME STOPS', flipAt: 0.6, fromColor: PAL.mustard, toColor: PAL.teal, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['clock', 'clock', 'clock', 'clock', 'clock'], storm: 0.6 });
      if (c.lt > fz) s += `<rect width="1920" height="1080" fill="${PAL.teal}" opacity="0.14"/>` + flash(c.lt - fz, 0.2, '#BFF6F6');
      if (k > 0) s += `<rect width="1920" height="1080" fill="${PAL.deep}" opacity="${0.92 * k}"/><g opacity="${k}">${T(960, 470, 'THE LAST BROADCAST', 70, PAL.cream, { ls: 12 })}${T(960, 560, 'NEXT FORECAST: WHAT IF TIME STOPPED FOR EVERYONE EXCEPT YOU?', 30, PAL.mustard, { ls: 3, weight: 800 })}${T(960, 650, 'SUBSCRIBE · STAY TUNED', 26, PAL.coral, { ls: 8, weight: 800 })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 0.6) + hudLive('15:13', c.t, 0.6) },
];
