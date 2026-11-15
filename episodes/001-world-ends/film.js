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
/* FB(): keep characters head-to-toe — softens zoom and keeps the floor (feet) and head-top in frame */
const FB = (k, floor = 1085, top = 280) => {
  let z = 1 + ((k.z ?? 1) - 1) * 0.6; z = Math.max(1, Math.min(z, 1080 / (floor - top)));
  const hh = 540 / z; let y = k.y ?? 540; y = Math.max(y, floor - hh); y = Math.min(y, Math.max(top + hh, floor - hh));
  return { ...k, z, y };
};
const SK = (keys, lt, extra) => FB(camK(keys, lt, extra), 905, 225);      // studio framing (Vale full-length)
/* scene helpers: parallax street / roof / park, plain studio */
const street = (c, k, o, chars) => layers(sky({ t: c.t, crack: 1, ...o }), streetNear({ t: c.t, crack: 1, ...o }) + chars, FB({ ...k, t: c.t }), 0.3) + vig;
const roof = (c, k, o, chars) => layers(sky({ t: c.t, crack: 1, dawn: 0.15, ...o }), rooftopNear({ t: c.t, ...o }) + chars, FB({ ...k, t: c.t }, 935, 330), 0.25) + vig;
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



/* ===================== v4: word-cut edit, piano score ===================== */
const MOODS = [
  { at: 'L04', mood: 'piano', gain: 0.75 },          // 0:00 — the same piano from the first frame, softer than the rest of the film
  { at: 'L01', mood: 'piano', gain: 1.25 },          // 0:17 — full level under "one minute earlier"
  { at: 'L02', mood: 'silence' },                    // drops out when the forecast breaks
  { at: 'L03', mood: 'tense', gain: 0.5 },
  { at: 'H1', mood: 'piano', gain: 1.2 },            // back as the main score
  { at: 'L13', mood: 'tense', gain: 0.6 },           // imagined panic
  { at: 'L14', mood: 'silence' },
  { at: 'L15', mood: 'piano', gain: 1.2 },           // and carries the rest of the film
  { at: 'L52', mood: 'tense', gain: 0.6 },
];
const Hd = (clock, n) => c => hud(c, { clock, ...(n ? HR(n) : {}) });
const studioHud = (clock, st) => c => hudBug(NO, st) + hudLive(clock, c.t, st);
const stripStorm = c => strip({ lt: 9, label: '100% CHANCE OF:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral });
const lookUp = [0, -0.95];
const runner = (x, y, s, i, c, speed = 1, expr = 'terrified') => [x, y, s, i, { expression: expr, pose: i % 4 === 3 ? 'idle' : run({ YOU: YOU_POSES, VALE: VALE_POSES, HALE: HALE_POSES, PIP: PIP_POSES }[PEOPLE[i % PEOPLE.length][0]], c.t * 14 * speed), walk: c.t * 14 * speed, lean: 8, hop: Math.abs(Math.sin(c.t * 14 * speed)) * 10, t: c.t }];
const youRun = (c, sp = 1) => run(YOU_POSES, c.t * 14 * sp);
const talkV = (c, seed = 0) => fidget(VALE_POSES, c.t, seed, ['idle', 'explain', 'present']);
const bigText = (txt, lt, y = 540, size = 120, col = PAL.cream) => `<g transform="translate(960,${y}) scale(${lerp(1.3, 1, ease.back(seg(lt, 0, 0.3)))})" opacity="${seg(lt, 0, 0.1)}">${T(0, size * 0.35, txt, size, col, { stroke: PAL.ink, sw: 14, ls: 4 })}</g>`;
const xMark = (x, y, lt) => { const k = ease.out(seg(lt, 0, 0.25)); return `<g opacity="${k}"><path d="M${x - 120} ${y - 120} L${x - 120 + 240 * k} ${y - 120 + 240 * k} M${x + 120} ${y - 120} L${x + 120 - 240 * k} ${y - 120 + 240 * k}" stroke="${PAL.coral}" stroke-width="26" stroke-linecap="round"/></g>`; };
const cityRoof = (c, name, col, x0) => roof(c, camK([{ t: 0, z: 1.3, y: 520, x: x0 }, { t: c.d, z: 1.1, y: 470, x: 960 }], c.lt), { dawn: 0.2 },
  `<rect x="-600" y="-400" width="3120" height="1880" fill="${col}" opacity="0.18"/>` + crowd([[560, 900, 1.1, 1 + x0 % 5, { expression: 'awe', look: lookUp, t: c.t }], [820, 905, 1.2, 4 + x0 % 3, { expression: 'awe', look: lookUp, t: c.t }], [1100, 900, 1.15, 8 + x0 % 4, { expression: 'tearsHappy', look: lookUp, t: c.t }], [1380, 905, 1.1, 12, { expression: 'awe', look: lookUp, t: c.t }]]))
  + `<g transform="translate(960,180)">${T(0, 0, name, 56, PAL.cream, { ls: 14, stroke: PAL.ink, sw: 8 })}</g>`;

const FLASH = [
  ['HOUR 01', c => `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}"/>` + phoneProp(960 + Math.sin(c.t * 90) * 8, 560, 1.25, { lt: 0.5, state: 'alert', count: 47, rot: -6 })],
  ['HOUR 02', c => street(c, { z: 1.4, y: 520 }, { dawn: 0.3, lit: 0.9 }, crowd([runner(((200 + c.t * 520) % 2300) - 150, 900, 0.9, 0, c), runner(2150 - ((c.t * 470) % 2300), 910, 0.95, 2, c)], { far: true }) + place(960, 1080, 2.1, YOU({ expression: 'terrified', pose: 'handsOnHead', t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }))) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="0.18"/>`],
  ['HOUR 04', c => street(c, { z: 1.25, y: 560 }, { dawn: 0.7, lit: 0.9 }, place(960, 1010 - Math.abs(Math.sin(c.t * 8)) * 26, 1.8, HALE({ expression: 'joyful', pose: ['wave', 'pointing', 'handsOnHead'][Math.floor(c.t * 5) % 3], t: c.t, marker: false })) + notes(c.t, 1120, 520))],
  ['HOUR 07', c => street(c, { z: 1.7, y: 420, x: 990 }, { dawn: 0.8, lit: 0.4 }, place(960, 1080, 2.1, YOU({ expression: 'crying', pose: 'phone', t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } })) + phoneInHand(960, 1080, 2.1))],
  ['HOUR 09', c => roof(c, { z: 1.0, y: 500 }, {}, crowd([[330, 905, 1.25, 1, { expression: 'awe', look: lookUp, t: c.t }], [600, 905, 1.3, 3, { expression: 'awe', look: lookUp, t: c.t }], [1300, 905, 1.2, 5, { expression: 'awe', look: lookUp, t: c.t }], [1560, 905, 1.25, 7, { expression: 'awe', look: lookUp, t: c.t }]]) + place(960, 905, 1.5, YOU({ expression: 'awe', look: lookUp, t: c.t, rimLightColor: RIM, marker: false })))],
];

const SHOTS = [
  /* ======================= HOOK (hybrid) ======================= */
  { from: 'L04', cutSfx: false, noIntro: true, get sfx() { const L = TIMELINE.lines.find(l => l.id === 'L04'); const w = (L.words || [])[7] ?? (L.start + 2.2); return [[w - L.start, 'slam', 1.0], [w - L.start + 1.0, 'heartbeat', 0.6]]; },
    draw: c => {                                                                   // frame 1: a normal morning IN MOTION — YOU strolls in on the phone, Pip runs, Hale waves, neighbours walk; the sky splits on "cracked"
      const tc = c.w('L04', 7), cr = ease.inOut(seg(c.lt, tc - 0.05, tc + 0.7)), hit = c.lt > tc, lt = Math.min(c.lt, tc), stop = hit ? ease.out(seg(c.lt, tc, tc + 0.4)) : 0;
      const ex = hit ? (c.lt > tc + 0.5 ? 'terrified' : 'shocked') : null, up = [0, -0.95];
      const walkPh = lt * 8.5, runPh = lt * 15;
      // YOU: walks in from the left, scrolling the phone, lands at centre as the sky breaks
      const yx = lerp(640, 960, ease.out(seg(c.lt, 0, tc))), yBob = hit ? 0 : Math.abs(Math.sin(walkPh)) * 7;
      const you = place(yx, 1060 - yBob, 1.7, YOU({ expression: ex || 'happy', pose: hit ? gesture(YOU_POSES, [[tc, 'phone'], [tc + 0.25, 'handsOnHead']], c.lt) : 'phone', walk: hit ? null : walkPh, look: hit ? [-0.1, -0.95] : [0.3, 0.4], nod: hit ? 0 : nod(c.t, 2), t: c.t, squash: take(c.lt, tc, 1.3), rimLightColor: hit ? PAL.rimRed : null, marker: { state: hit ? 'panic' : 'calm', icon: hit ? 'crack' : 'dot', t: c.t } })) + (hit ? '' : phoneInHand(yx, 1060 - yBob, 1.7));
      // PIP: runs in from the right chasing nothing in particular, skids to a stop
      const px = lerp(2050, 1500, ease.out(seg(c.lt, 0, tc + 0.15))), pHop = hit ? 0 : Math.abs(Math.sin(runPh)) * 22;
      const pip = place(px, 1000 - pHop, 1.35, PIP({ expression: hit ? 'crying' : 'joyful', pose: hit ? 'handsOnHead' : run(PIP_POSES, runPh), walk: hit ? null : runPh, lean: hit ? 6 * (1 - stop) : -9, look: hit ? [-0.3, -0.9] : [-1, 0], bounce: 0, t: c.t, squash: take(c.lt, tc + 0.1), rimLightColor: hit ? RIM : null, marker: { state: hit ? 'panic' : 'calm', icon: 'crack', t: c.t } }));
      // MR. HALE: waves good morning, then freezes
      const hale = place(290, 1000, 1.4, HALE({ expression: ex || 'happy', pose: hit ? 'handsOnHead' : gesture(HALE_POSES, [[0, 'idle'], [0.5, 'wave']], c.lt), look: hit ? [0.3, -0.9] : [0.6, 0], nod: hit ? 0 : nod(c.t, 3), t: c.t, squash: take(c.lt, tc + 0.05), rimLightColor: hit ? RIM : null, marker: { state: hit ? 'panic' : 'calm', icon: 'crack', t: c.t } }));
      // neighbours walking across the back, then stopping to look up
      const wk = (x0, dir, i, y, sc) => { const x = x0 + dir * 140 * lt; return [x, y, sc, i, { expression: ex || 'neutral', pose: hit ? (i % 2 ? 'handsOnHead' : 'pointing') : 'idle', walk: hit ? null : lt * 7 + i, look: hit ? up : [dir, 0], t: c.t, seed: i }]; };
      const chars = crowd([wk(120, 1, 0, 900, 1.05), wk(820, -1, 1, 880, 0.95), wk(1180, 1, 2, 885, 0.95), wk(1820, -1, 4, 895, 1.0)], { far: true }) + hale + pip + you;
      const camX = 780;
      let s = street(c, camK([{ t: 0, x: camX, y: 560, z: 1.0 }, { t: tc, x: 960, y: 550, z: 1.04 }, { t: tc + 0.25, x: 960, y: 520, z: 1.25, e: 'snap' }, { t: c.d, x: 960, y: 520, z: 1.3 }], c.lt, { shake: hit ? Math.max(1.2, 12 - (c.lt - tc) * 10) : 0 }), { crack: cr, dawn: 0.05, lit: 0.6 }, chars) + flash(c.lt - tc, 0.3);
      s += `<g opacity="${seg(c.lt, 0.1, 0.4) * (1 - seg(c.lt, tc, tc + 0.3))}">${T(1480, 330, '06:13 AM', 64, PAL.coral, { mono: true, weight: 700, ls: 8, stroke: PAL.ink, sw: 8, glow: true })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 1) + hudLive('06:13', c.t, 1) },
  { from: 'L04', w: 9, transType: 'cut',                                            // "Nobody knows why." — the neighbours react
    draw: c => { const chars = crowd([[230, 900, 1.05, 0, { expression: 'terrified', pose: 'handsOnHead', look: [0.2, -0.95], t: c.t }], [700, 880, 0.95, 1, { expression: 'shocked', look: [0, -0.9], t: c.t, nod: nod(c.t, 3) }], [1230, 885, 0.95, 2, { expression: 'terrified', pose: 'pointing', look: [-0.2, -0.95], t: c.t }], [1700, 895, 1.0, 4, { expression: 'shocked', pose: 'explain', look: [-0.3, -0.9], t: c.t }], [1880, 880, 0.9, 6, { expression: 'shocked', pose: 'shrug', look: [-0.4, -0.9], t: c.t }]], { far: true })
        + place(470, 1000, 1.5, HALE({ expression: 'terrified', pose: 'handsOnHead', look: [0.3, -0.9], t: c.t, rimLightColor: RIM, marker: { state: 'panic', icon: 'crack', t: c.t } }))
        + place(1480, 1000, 1.35, PIP({ expression: 'crying', pose: 'handsOnHead', look: [-0.3, -0.9], bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'panic', icon: 'crack', t: c.t } }))
        + place(960, 1060, 1.95, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [-0.1, -0.95], t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', icon: 'crack', t: c.t } }));
      return street(c, camK([{ t: 0, x: 760, y: 560, z: 1.25 }, { t: c.d, x: 1150, y: 560, z: 1.25 }], c.lt, { shake: 1.5 }), { dawn: 0.05, lit: 0.6 }, chars); },
    hud: c => hudBug(NO, 1) + hudLive('06:13', c.t, 1) },
  { from: 'L05', transType: 'zoom',                                                 // "What we do know is this:" — push in on YOU
    draw: c => street(c, camK([{ t: 0, y: 600, z: 1.1 }, { t: c.d, y: 560, z: 1.6 }], c.lt), { dawn: 0.08, lit: 0.6 }, place(960, 1080, 2.1, YOU({ expression: 'terrified', pose: 'idle', look: [0, -0.4], nod: nod(c.t, 2), t: c.t, rimLightColor: PAL.rimRed, marker: false }))),
    hud: c => hudBug(NO, 1) + hudLive('06:13', c.t, 1) },
  { from: 'L05', w: 6, transType: 'cut', get sfx() { return [...Array(5).keys()].map(i => [0.2 + i, 'tick', 0.8]); },   // "you have about nine hours." — the countdown over YOU's face
    draw: c => { const left = 9 * 3600 - Math.floor(c.lt), hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor(left / 60) % 60).padStart(2, '0'), ss = String(left % 60).padStart(2, '0'), pulse = 1 + 0.06 * Math.exp(-(c.lt % 1) * 8);
      let s = street(c, camK([{ t: 0, y: 560, z: 1.3 }, { t: c.d, y: 540, z: 1.45 }], c.lt, { shake: 1.5 }), { dawn: 0.08, lit: 0.6 }, place(960, 1080, 2.1, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0, -0.3], t: c.t, squash: take(c.lt, 0.05, 1.0), rimLightColor: PAL.rimRed, marker: false })));
      return s + `<rect x="0" y="0" width="1920" height="310" fill="${PAL.deep}" opacity="0.55"/><g transform="translate(960,205) scale(${pulse * lerp(1.25, 1, ease.out(seg(c.lt, 0, 0.35)))})">${T(0, 0, `${hh}:${mm}:${ss}`, 160, PAL.coral, { mono: true, weight: 700, glow: true, stroke: PAL.ink, sw: 10, ls: 4 })}</g>${T(960, 268, 'UNTIL THE END OF THE WORLD', 28, PAL.cream, { ls: 10, weight: 900, op: 0.9 })}`; },
    hud: c => hudBug(NO, 1) },
  { from: 'M1', cutSfx: false, noCaptions: true, noIntro: true,
    get sfx() { return [[0, 'impact', 0.6], [0.6, 'whoosh', 0.5], [1.22, 'whoosh', 0.5], [1.84, 'whoosh', 0.5], [2.46, 'whoosh', 0.6], [3.1, 'tape', 0.9]]; },
    draw: c => {
      if (c.lt < 3.1) { const i = Math.min(4, Math.floor(c.lt / 0.62)), u = c.lt - i * 0.62, [lab, fn] = FLASH[i];
        let s = `<g transform="translate(960,540) scale(${1 + u * 0.35}) rotate(${(i % 2 ? 1 : -1) * u * 3}) translate(-960,-540)">${fn(c)}</g>` + stamp(lab, u, 960, 190) + flash(u, 0.12);
        const r = rng(Math.floor(c.lt * 20)); for (let k = 0; k < 4; k++) s += `<rect x="0" y="${r() * 1080}" width="1920" height="${4 + r() * 18}" fill="${[PAL.coral, PAL.teal][k % 2]}" opacity="${0.25 * (u < 0.15 ? 1 : 0.3)}"/>`;
        return s; }
      const u = (c.lt - 3.1) / (c.d - 3.1), mins = Math.round(lerp(14 * 60 + 13, 6 * 60 + 12, ease.inOut(u)));
      let s = `<g filter="url(#blur6)">${street(c, { z: 1.1, y: 520 }, { crack: 1 - ease.inOut(u), dawn: lerp(0.8, 0.05, u), lit: 0.6 }, '')}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.45"/>`;
      for (let k = 0; k < 14; k++) { const y = ((k * 97 + c.lt * 900) % 1180) - 50; s += `<rect x="0" y="${y}" width="1920" height="${3 + (k % 3) * 3}" fill="#fff" opacity="0.18"/>`; }
      return s + T(960, 470, '◀◀ REWIND', 110, PAL.cream, { stroke: PAL.ink, sw: 12, ls: 8 }) + T(960, 600, `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')} AM`, 70, PAL.mustard, { mono: true, weight: 700, stroke: PAL.ink, sw: 8 }) + `<g opacity="${seg(u, 0.55, 0.8)}">${T(960, 700, 'ONE MINUTE EARLIER…', 38, PAL.coral, { ls: 10, weight: 800, stroke: PAL.ink, sw: 6 })}</g>`;
    }, hud: c => hudBug(NO, 1) },

  /* ======================= THE FORECAST ======================= */
  { from: 'L01', transType: 'flash', noBars: true, captionY: 862,                         // "Good morning. It's six twelve,"
    draw: c => cam(setStudio({ storm: 0, t: c.t, screen: 'sunny' }) + valeAt(c, { expression: 'joyful', pose: gesture(VALE_POSES, [[0, 'present'], [0.9, 'explain']], c.lt), nod: nod(c.t), squash: take(c.lt, 0.05, 0.6) }) + gustAt(c, { expression: 'happy', angle: 70 + Math.sin(c.t * 1.3) * 10, flutter: 0.2 }), SK([{ t: 0, x: 1220, y: 460, z: 1.8 }, { t: c.d, x: 1150, y: 500, z: 1.35 }], c.lt))
      + strip({ lt: c.lt, enter: true, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0 })
      + `<g opacity="${1 - seg(c.lt, 2.0, 2.4)}"><rect x="700" y="108" width="520" height="48" rx="24" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="4"/>${T(960, 141, '06:12 AM · ONE MINUTE EARLIER', 24, PAL.ink, { ls: 4, weight: 900 })}</g>`,
    hud: studioHud('06:12', 0) },
  { from: 'L01', w: 5, transType: 'whip', noBars: true, captionY: 862,                    // "and today's forecast is sunny,"
    draw: c => { let w = setStudio({ storm: 0, t: c.t, screen: 'sunny' }); w += valeAt(c, { expression: 'happy', pose: 'pointing', look: [-0.6, -0.1], nod: nod(c.t, 2) });
      return cam(w, SK([{ t: 0, x: 700, y: 400, z: 1.7 }, { t: c.d, x: 820, y: 420, z: 1.5 }], c.lt)) + strip({ lt: 9, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0 }); },
    hud: studioHud('06:12', 0) },
  { from: 'L01', w: 10, transType: 'whipL', noBars: true, captionY: 862, sfx: [[1.4, 'glitch', 0.6]],   // "with a light breeze from the—"
    draw: c => { const g = c.lt > c.d - 0.4; let w = setStudio({ storm: 0, t: c.t, screen: g ? 'static' : 'sunny' }) + gustAt(c, { expression: 'joyful', angle: 10 + Math.sin(c.t * 4) * 18, flutter: 0.9 });
      return cam(w, SK([{ t: 0, x: 1740, y: 520, z: 1.9 }, { t: c.d, x: 1760, y: 520, z: 2.1 }], c.lt, { shake: g ? 8 : 0 })); },
    hud: studioHud('06:12', 0) },
  { from: 'L02', transType: 'glitch', noBars: true,                                       // "…hold on."
    draw: c => cam(setStudio({ storm: 0.15, t: c.t, screen: 'static' }) + valeAt(c, { ...E(c, [[0, 'happy'], [0.2, 'shocked']]), pose: gesture(VALE_POSES, [[0, 'explain'], [0.2, 'idle']], c.lt), look: [-0.9, -0.3], squash: take(c.lt, 0.2, 1.2) }), SK([{ t: 0, x: 1250, y: 450, z: 1.9 }, { t: c.d, x: 1240, y: 430, z: 2.3 }], c.lt, { shake: 1.5 })) + `<rect width="1920" height="1080" fill="#000" opacity="${0.15 * (Math.sin(c.t * 47) > 0.6 ? 1 : 0)}"/>`,
    hud: studioHud('06:13', 0.2) },
  { from: 'L03', transType: 'cut', noBars: true, captionY: 862,                           // "Okay. Today's forecast has been updated."
    draw: c => cam(setStudio({ storm: 0.3, t: c.t, screen: 'signal' }) + valeAt(c, { expression: 'determined', pose: talkV(c, 1), nod: nod(c.t, 3), look: [0, 0] }), SK([{ t: 0, x: 1250, y: 470, z: 1.6 }, { t: c.d, x: 1180, y: 500, z: 1.35 }], c.lt))
      + strip({ lt: 9, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0.3 }),
    hud: studioHud('06:13', 0.3) },
  { from: 'L03', w: 6, transType: 'zoom', noBars: true, captionY: 840, sfx: [[0.2, 'riser', 0.5]],   // "There is a one hundred percent chance of…" — the strip, huge
    draw: c => { const big = `<g transform="translate(960,540) scale(2.1) translate(-560,-990)">${strip({ lt: 9, label: '100% CHANCE OF:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: lerp(0.3, 0.9, c.p) })}</g>`;
      return `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}"/>` + cam(big, camK([{ t: 0, x: 900, z: 1.0 }, { t: c.d, x: 1000, z: 1.15 }], c.lt, { shake: 1 })); },
    hud: studioHud('06:13', 0.6) },
  { from: 'L03', w: 14, transType: 'cut', noBars: true, captionY: 862,                     // "ENDING." — the flip + Gust spins
    draw: c => { const fl = 0.12, st = ease.inOut(seg(c.lt, 0, 0.8));
      let w = setStudio({ storm: st, t: c.t, screen: 'signal' }) + `<rect x="1100" y="560" width="700" height="400" fill="url(#glowCoral)" opacity="${st}"/>`;
      w += valeAt(c, { ...E(c, [[0, 'shocked'], [1.2, 'determined']]), pose: 'idle', squash: take(c.lt, 0.1), rimLightColor: RIM }) + gustAt(c, { expression: 'smug', angle: lerp(82, 180, ease.back(seg(c.lt, 0, 0.6))), flutter: 0.8, look: [-0.8, 0] });
      return cam(w, camK([{ t: 0, x: 1100, y: 520, z: 1.2 }, { t: c.d, x: 1040, y: 540, z: 1.0 }], c.lt)) + strip({ lt: c.lt, label: '100% CHANCE OF:', from: 'SUNNY', to: 'ENDING', flipAt: fl, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['crack', 'blank', 'blank', 'blank', 'q'], storm: st }); },
    hud: studioHud('06:13', 1) },
  { from: 'L06', transType: 'iris', sfx: [[0.65, 'braam', 0.7]], captionY: 1000,
    draw: c => cardTitle({ lt: c.lt, lines: ['WHAT IF THE WORLD', 'ENDED TODAY?'], no: NO }) + lightSweep(c.lt - 1.0, 1.0), hud: c => '' },

  /* ======================= HOUR 1 — THE ALERT ======================= */
  chapter(1),
  { from: 'L07', transType: 'cut', sfx: [[0.0, 'buzz', 0.9]],                               // "Your phone explodes."
    draw: c => { const buzz = Math.sin(c.lt * 90) * 8 * (c.lt < 1.6 ? 1 : 0.3);
      return tableTop({ t: c.t, down: 1 }).replace(/<g transform="translate\(960,[^"]+"[\s\S]*$/, '') + cam(phoneProp(960 + buzz, 560, 1.25, { lt: c.lt, state: 'alert', clock: '06:13', count: Math.min(47, 1 + Math.floor(c.lt * 26)), rot: -4 + buzz * 0.3 }), camK([{ t: 0, z: 0.85, rot: -8 }, { t: 0.3, z: 1.1, rot: 2, e: 'back' }, { t: c.d, z: 1.2, rot: -1 }], c.lt, { shake: 2 })) + vig; },
    hud: Hd(clk(1, 13), 1) },
  { from: 'L08', transType: 'whipUp',                                                      // "At the exact same moment,"
    draw: c => cam(phoneGrid({ t: c.t, lt: c.lt }), camK([{ t: 0, z: 1.08 }, { t: c.d, z: 1.0 }], c.lt)), hud: Hd(clk(1, 13), 1) },
  { from: 'L08', w: 5, transType: 'zoomOut',                                               // "8.2 billion people get the same alert."
    draw: c => { const k = ease.out(seg(c.lt, 0, c.d * 0.8));
      let w = setPinMap({ t: c.t, reveal: k, n: 950 });
      return cam(w, camK([{ t: 0, z: 1.25 }, { t: c.d, z: 1.0 }], c.lt)) + `<rect x="0" y="90" width="1920" height="300" fill="${PAL.deep}" opacity="0.82"/><rect x="460" y="110" width="1000" height="260" fill="url(#glowMustard)"/>${T(960, 250, (Math.round(82 * ease.out(seg(c.lt, 0.1, c.d - 0.4))) / 10).toFixed(1) + ' BILLION', 150, PAL.mustard, { stroke: PAL.deep, sw: 14 })}${T(960, 320, 'PHONES BUZZ AT ONCE', 34, PAL.cream, { ls: 8, weight: 800 })}${underline(960, 338, 520, c.lt - 0.4)}${T(960, 375, 'SOURCE · UN WORLD POPULATION PROSPECTS 2024', 18, PAL.cream, { ls: 3, weight: 600, op: 0.55 })}` + vig; },
    hud: Hd(clk(1, 14), 1) },
  { from: 'L09', transType: 'cut',                                                          // "One of them is you."
    draw: c => { const yx = 1280, yy = 368, zk = ease.inOut(seg(c.lt, 0, 0.9));
      let w = setPinMap({ t: c.t, reveal: 1, n: 950 }) + place(yx, yy + 30, 0.9, marker({ state: 'alert', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t }));
      return cam(w, { x: lerp(960, yx, zk), y: lerp(540, yy, zk), z: lerp(1, 3.6, zk), rot: lerp(0, -3, zk), t: c.t }) + vig; },
    hud: Hd(clk(1, 14), 1) },
  { from: 'L10', transType: 'iris',                                                         // "You check if it's a prank."
    draw: c => street(c, camK([{ t: 0, y: 420, z: 1.9 }, { t: c.d, y: 400, z: 2.1 }], c.lt), { dawn: 0.1 }, place(960, 1080, 2.2, YOU({ expression: 'smug', pose: 'phone', look: [0.3, 0.4], nod: nod(c.t, 2), t: c.t, marker: false })) + phoneInHand(960, 1080, 2.2)),
    hud: Hd(clk(1, 15), 1) },
  { from: 'L10', w: 6, transType: 'cut',                                                    // "It isn't."
    draw: c => street(c, camK([{ t: 0, y: 400, z: 2.4 }, { t: c.d, y: 390, z: 2.6 }], c.lt), { dawn: 0.1 }, place(960, 1080, 2.2, YOU({ ...E(c, [[0, 'smug'], [0.15, 'shocked']]), pose: 'phone', look: [0, 0], t: c.t, squash: take(c.lt, 0.15, 1.2), marker: false })) + phoneInHand(960, 1080, 2.2)),
    hud: Hd(clk(1, 15), 1) },
  { from: 'L10', w: 8, transType: 'whip',                                                   // "Every channel, every app, every screen…"
    draw: c => cam(screensWall(c), camK([{ t: 0, x: 600, y: 420, z: 1.6 }, { t: c.d * 0.5, x: 1300, y: 600, z: 1.3 }, { t: c.d, x: 960, y: 560, z: 1.0 }], c.lt, { shake: 0.8 })) + lightSweep(c.lt - 0.4, 0.9) + vig,
    hud: Hd(clk(1, 16), 1) },
  { from: 'L11', transType: 'whipUp', sfx: [[0.5, 'glitch', 0.4]],                        // "Within minutes, the networks jam."
    draw: c => cam(cellTower({ t: c.t, fail: ease.inOut(seg(c.lt, 0.3, c.d - 0.3)) }), camK([{ t: 0, y: 600, z: 1.2 }, { t: c.d, y: 380, z: 1.5 }], c.lt)) + vig, hud: Hd(clk(1, 18), 1) },
  { from: 'L11', w: 5, transType: 'cut',                                                    // "Calls fail."
    draw: c => street(c, camK([{ t: 0, x: 980, y: 420, z: 2.0 }, { t: c.d, x: 990, y: 410, z: 2.2 }], c.lt), { dawn: 0.1 }, place(960, 1080, 2.2, YOU({ ...E(c, [[0, 'neutral'], [0.5, 'angry']]), pose: 'phone', look: [0.4, 0], t: c.t, squash: take(c.lt, 0.5, 0.8), marker: { state: 'alert', icon: 'bang', t: c.t } })) + phoneInHand(960, 1080, 2.2)),
    hud: Hd(clk(1, 19), 1) },
  { from: 'L11', w: 7, transType: 'cut',                                                    // "Messages hang on 'sending'."
    draw: c => `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.1 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.5"/>` + cam(phoneProp(960, 560, 1.25, { lt: c.lt, state: 'sending', sent: 1, bars: 0, clock: '06:21', rot: -3 }), camK([{ t: 0, z: 1.0, y: 560 }, { t: c.d, z: 1.25, y: 640 }], c.lt)) + vig,
    hud: Hd(clk(1, 21), 1) },
  { from: 'L12', transType: 'zoomOut',                                                      // "And somehow, this little station…"
    draw: c => cam(setStation({ t: c.t }), camK([{ t: 0, x: 960, y: 540, z: 1.0 }, { t: c.d, x: 1000, y: 470, z: 1.45 }], c.lt)) + vig, hud: Hd(clk(1, 30), 1) },
  { from: 'L12', w: 9, transType: 'cut',                                                    // "…the last ones still on the air."
    draw: c => cam(setStation({ t: c.t }), camK([{ t: 0, x: 1080, y: 330, z: 1.9 }, { t: c.d, x: 1095, y: 250, z: 2.3 }], c.lt)) + vig, hud: Hd(clk(1, 31), 1) },
  { from: 'L12', w: 15, transType: 'dip', noBars: true, captionY: 862,                      // "So… stay with me."
    draw: c => cam(setStudio({ storm: 0.85, t: c.t, screen: 'signal' }) + valeAt(c, { ...E(c, [[0, 'determined'], [0.7, 'tearsHappy']]), pose: 'present', nod: nod(c.t, 2), look: [0, 0], rimLightColor: RIM }), SK([{ t: 0, x: 1250, y: 470, z: 1.7 }, { t: c.d, x: 1250, y: 440, z: 2.0 }], c.lt)) + stripStorm(c),
    hud: studioHud(clk(1, 40), 0.85) },

  /* ======================= HOUR 2 — THE STREETS ======================= */
  chapter(2),
  { from: 'L13', transType: 'cut',                                                           // "You step outside,"
    draw: c => cam(frontDoor({ t: c.t, open: ease.inOut(seg(c.lt, 0, 0.6)) }) + place(960, 1080 + lerp(80, 0, ease.out(seg(c.lt, 0.3, c.d))), lerp(1.6, 2.1, seg(c.lt, 0.3, c.d)), YOU({ expression: 'neutral', pose: 'idle', walk: c.lt * 8, look: [0, 0], t: c.t, marker: false })), camK([{ t: 0, z: 1.0 }, { t: c.d, z: 1.15, y: 520 }], c.lt)),
    hud: Hd(clk(2, 13), 2) },
  { from: 'L13', w: 3, transType: 'whip', sfx: [[0.3, 'heartbeat', 0.8]],                  // "expecting chaos. Fires. Screaming."
    draw: c => { const k = seg(c.lt, 0, c.d);
      let fire = ''; for (let i = 0; i < 4; i++) { const x = [140, 380, 1500, 1730][i], f = 0.6 + 0.4 * Math.sin(c.t * (9 + i * 3)); fire += `<ellipse cx="${x}" cy="520" rx="${180 * f}" ry="${220 * f}" fill="url(#glowCoral)" opacity="${0.9 * k + 0.3}"/>`; }
      const chars = fire + crowd([runner(((200 + c.t * 520) % 2300) - 150, 900, 0.9, 0, c), runner(2150 - ((c.t * 470) % 2300), 910, 0.95, 2, c), runner(((900 + c.t * 400) % 2300) - 150, 885, 0.85, 7, c, 0.9, 'crying'), runner(2150 - ((700 + c.t * 560) % 2300), 895, 0.85, 11, c, 1.1)], { far: true })
        + place(960, 1080, 2.0, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [Math.sin(c.t * 3) * 0.8, -0.2], t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }));
      return street(c, camK([{ t: 0, y: 600, z: 1.0 }, { t: c.d, y: 520, z: 1.35, rot: 3 }], c.lt, { shake: 3 + k * 6, rot: Math.sin(c.t * 2) * 1.5 }), { dawn: 0.3, lit: 0.8 }, chars) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="${0.16 * k}"/>`; },
    hud: Hd(clk(2, 13), 2) },
  { from: 'L13', w: 6, transType: 'cut', sfx: [[0.1, 'heartbeat', 0.7]],                   // "Screaming."
    draw: c => street(c, camK([{ t: 0, x: 960, y: 640, z: 1.35, rot: -4 }, { t: c.d, x: 940, y: 640, z: 1.5, rot: 3 }], c.lt, { shake: 9 }), { dawn: 0.3, lit: 0.8 }, crowd([runner(lerp(300, 1600, c.p), 990, 1.3, 2, c, 1.3), runner(lerp(1650, 450, c.p), 1000, 1.35, 9, c, 1.3, 'crying'), runner(lerp(700, 1300, c.p), 970, 1.2, 11, c, 1.2)])) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="0.2"/>`,
    hud: Hd(clk(2, 13), 2) },
  { from: 'L14', transType: 'cut', sfx: [[0.05, 'tape', 0.5]],                               // "But here's the strange part." — the panic freezes and drains
    draw: c => { const k = ease.inOut(seg(c.lt, 0, 0.6)), tt = 2.0;
      const frozen = crowd([[600, 900, 0.9, 0, { expression: 'terrified', pose: 'handsOnHead', t: tt }], [1350, 910, 0.95, 2, { expression: 'terrified', t: tt }]], { far: true }) + place(960, 1080, 2.0, YOU({ expression: c.lt > 0.8 ? 'neutral' : 'terrified', pose: c.lt > 0.8 ? 'idle' : 'handsOnHead', look: [Math.sin(c.lt * 1.6) * 0.9, 0], t: c.lt > 0.8 ? c.t : tt, marker: { state: 'calm', color: PAL.coral, icon: 'q', t: c.t } }));
      return `<g style="filter:grayscale(${1 - k * 0.0 - 0.0 + (c.lt < 0.8 ? 1 : 1 - seg(c.lt, 0.8, 1.4))})">` + street(c, camK([{ t: 0, y: 520, z: 1.3 }, { t: c.d, y: 470, z: 1.55 }], c.lt), { dawn: 0.35, lit: 0.8 }, frozen) + `</g>` + (c.lt < 0.8 ? T(960, 220, 'WAIT.', 90, PAL.cream, { stroke: PAL.ink, sw: 10, ls: 10 }) : ''); },
    hud: Hd(clk(2, 14), 2) },
  { from: 'L15', transType: 'zoom', sfx: [[0.3, 'swell', 0.5]], captionY: 1000,              // "…mass panic is rare."
    draw: c => cardFact({ lt: c.lt, big: 'RARE', bigY: 380, bigSize: 230, bigColor: PAL.mustard, lines: ['MASS PANIC IN REAL DISASTERS'], lineSize: 40, source: 'Disaster Research Center, University of Delaware (Quarantelli)', sourceY: 520 }) + underline(960, 412, 420, c.lt - 0.6, PAL.coral) + lightSweep(c.lt - 0.3, 0.9),
    hud: Hd(clk(2, 20), 2) },
  { from: 'L15', w: 10, transType: 'whipL',                                                  // "In real emergencies, most people stay calm, and help each other."
    draw: c => { const help = c.lt > c.w('L15', 17);
      const ch = crowd([[300, 900, 0.95, 1, { expression: 'happy', pose: 'present', t: c.t, nod: nod(c.t, 2) }], [470, 900, 0.95, 13, { expression: 'neutral', pose: 'explain', t: c.t + 1, look: [-0.6, 0] }], [1500, 900, 0.95, 7, { expression: 'happy', pose: fidget(VALE_POSES, c.t, 2), t: c.t }], [1700, 905, 1.0, 9, { expression: 'joyful', pose: 'wave', t: c.t }]], { far: true })
        + place(820, 1000, 1.5, person(3, { expression: help ? 'tearsHappy' : 'sad', pose: help ? 'carry' : 'idle', look: [0.6, 0], t: c.t, squash: take(c.lt, c.w('L15', 17)) }))
        + place(1110, 1010, 1.55, person(0, { expression: help ? 'joyful' : 'determined', pose: help ? 'pointing' : 'idle', look: [-0.7, 0], walk: help ? null : c.lt * 7, t: c.t }));
      return street(c, camK([{ t: 0, x: 900, y: 560, z: 1.3 }, { t: c.d, x: 960, y: 560, z: 1.05 }], c.lt), { dawn: 0.45, lit: 0.9 }, ch); },
    hud: Hd(clk(2, 25), 2) },
  { from: 'L16', transType: 'cut', sfx: [],                                                    // "Mr. Hale from next door is already carrying chairs…"
    draw: c => { const hx = lerp(260, 900, ease.inOut(seg(c.lt, 0, c.d))), bob = Math.abs(Math.sin(c.lt * 7)) * 8;
      let ch = crowd([[1100, 890, 0.85, 5, { expression: 'joyful', t: c.t, pose: 'wave' }], [1790, 900, 0.9, 13, { expression: 'happy', pose: 'present', look: [-0.6, 0], t: c.t }]], { far: true }) + chairProp(1180, 900, 1.3, PAL.coral) + chairProp(1330, 910, 1.3, PAL.mustard) + chairProp(1480, 905, 1.3, PAL.teal);
      ch += place(hx, 1000 - bob, 1.6, HALE({ expression: 'joyful', pose: 'carry', look: [0.6, 0], walk: c.lt * 7, t: c.t, nod: nod(c.t, 3), marker: { state: 'calm', t: c.t } })) + chairProp(hx + 10, 1000 - bob - 40, 1.25, PAL.cream);
      return street(c, camK([{ t: 0, x: 500, y: 600, z: 1.35 }, { t: c.d, x: 950, y: 580, z: 1.2 }], c.lt), { dawn: 0.55, lit: 0.9 }, ch); },
    hud: Hd(clk(2, 40), 2) },
  { from: 'L17', transType: 'iris',                                                           // "He's put the kettle on."
    draw: c => cam(pourScene({ t: c.t, fill: ease.inOut(seg(c.lt, 0.2, c.d)) }), camK([{ t: 0, x: 900, y: 520, z: 1.0 }, { t: c.d, x: 960, y: 580, z: 1.2 }], c.lt)) + vig, hud: Hd(clk(2, 44), 2) },
  { from: 'L17', w: 5, transType: 'zoomOut',                                                  // "For everyone."
    draw: c => { let ch = chairProp(1180, 900, 1.3, PAL.coral) + chairProp(1480, 905, 1.3, PAL.teal) + crowd([[300, 930, 1.05, 1, { expression: 'joyful', pose: 'present', t: c.t }], [520, 935, 1.05, 4, { expression: 'happy', t: c.t, nod: nod(c.t, 2) }], [1320, 930, 1.05, 9, { expression: 'joyful', pose: 'wave', t: c.t }], [1560, 935, 1.05, 6, { expression: 'tearsHappy', t: c.t }], [1760, 930, 1.0, 12, { expression: 'happy', pose: 'explain', t: c.t }]]);
      ch += place(900, 1000, 1.6, HALE({ expression: 'joyful', pose: 'carry', look: [0.3, 0], t: c.t, squash: take(c.lt, 0.1, 0.5), marker: { state: 'calm', t: c.t } })) + teapot(920, 810, 1.3, c.t * 20) + bubble(1080, 560, 'TEA, ANYONE?', { lt: c.lt - 0.2, size: 32, tail: -80 });
      return street(c, camK([{ t: 0, x: 960, y: 560, z: 1.3 }, { t: c.d, x: 960, y: 560, z: 1.0 }], c.lt), { dawn: 0.58, lit: 0.9 }, ch); },
    hud: Hd(clk(2, 46), 2) },
  { from: 'L18', transType: 'whipUp',                                                         // "Pip wants to know if school is cancelled."
    draw: c => street(c, camK([{ t: 0, x: 1100, y: 500, z: 1.4 }, { t: c.d, x: 1060, y: 520, z: 1.25 }], c.lt), { dawn: 0.6, lit: 0.9 }, place(960, 1000, 2.3, PIP({ expression: 'neutral', pose: 'wave', look: [0, -0.2], nod: nod(c.t, 3), t: c.t, bounce: 0, marker: { state: 'calm', label: 'PIP', t: c.t } })) + bubble(1380, 470, 'IS SCHOOL CANCELLED?', { lt: c.lt - 0.3, size: 34, tail: -120 })),
    hud: Hd(clk(2, 52), 2) },
  { from: 'L19', transType: 'cut',                                                             // "It is, Pip." — celebration
    draw: c => { let ch = crowd([[420, 940, 1.0, 5, { expression: 'joyful', pose: 'handsOnHead', hop: Math.abs(Math.sin(c.t * 9)) * 20, t: c.t }], [1500, 940, 1.0, 10, { expression: 'joyful', pose: 'wave', hop: Math.abs(Math.sin(c.t * 9 + 1)) * 20, t: c.t }]]);
      ch += place(960, 1000, 2.3, PIP({ expression: 'joyful', pose: 'handsOnHead', look: [0, -0.2], t: c.t, bounce: Math.abs(Math.sin(c.lt * 8)), squash: take(c.lt, 0.05, 1.5), marker: { state: 'calm', label: 'PIP', t: c.t } })) + bubble(1330, 430, 'YESSSS!', { lt: c.lt, size: 46, tail: -60 });
      for (let i = 0; i < 18; i++) { const r = rng(i + 3), a = r() * 6.28, u = seg(c.lt, 0, 1.4), d = 200 + r() * 400; ch += `<rect x="${960 + Math.cos(a) * d * u}" y="${560 + Math.sin(a) * d * u + u * u * 300}" width="16" height="10" fill="${[PAL.coral, PAL.mustard, PAL.teal][i % 3]}" opacity="${1 - u}"/>`; }
      return street(c, camK([{ t: 0, x: 1000, y: 540, z: 1.25, e: 'snap' }, { t: c.d, x: 1000, y: 540, z: 1.1 }], c.lt), { dawn: 0.6, lit: 0.9 }, ch); },
    hud: Hd(clk(2, 53), 2) },
  { from: 'L20', transType: 'spin', noBars: true, captionY: 862,                               // "Back at the studio, Gust, our weather sock,"
    draw: c => cam(setStudio({ storm: 1, t: c.t, screen: 'signal' }) + place(1150, 900, 1.55, VALE({ expression: 'neutral', pose: talkV(c, 3), nod: nod(c.t, 2), look: [0.9, 0], t: c.t, marker: false })) + gustAt(c, { expression: 'joyful', angle: 182 + Math.sin(c.t * 3) * 6, flutter: 0.6, look: [-0.9, 0] }), SK([{ t: 0, x: 1100, y: 540, z: 1.0 }, { t: c.d, x: 1500, y: 520, z: 1.35 }], c.lt)),
    hud: studioHud(clk(2, 58), 1) },
  { from: 'L20', w: 8, transType: 'cut', noBars: true, captionY: 862,                          // "is pointing at the coffee machine."
    draw: c => cam(setStudio({ storm: 1, t: c.t, screen: 'signal' }) + gustAt(c, { expression: 'smug', angle: 182 + Math.sin(c.t * 3) * 6, flutter: 0.6, look: [-0.9, 0], squash: take(c.lt, 0.1) }) + `<path d="M1600 420 C 1620 360, 1700 360, 1720 420" stroke="${PAL.mustard}" stroke-width="8" fill="none" opacity="${seg(c.lt, 0.3, 0.5)}"/>` + bubble(1640, 300, 'COFFEE = DANGER', { lt: c.lt - 0.4, size: 30, tail: 40 }), SK([{ t: 0, x: 1700, y: 500, z: 1.9 }, { t: c.d, x: 1720, y: 500, z: 2.1 }], c.lt)),
    hud: studioHud(clk(2, 58), 1) },
  { from: 'L20', w: 14, transType: 'cut', noBars: true, captionY: 862,                          // "Gust is not helping." — Vale deadpan to camera
    draw: c => cam(setStudio({ storm: 1, t: c.t, screen: 'signal' }) + valeAt(c, { expression: 'smug', pose: 'idle', look: [0, 0], nod: 0 }), SK([{ t: 0, x: 1250, y: 440, z: 2.2 }, { t: c.d, x: 1250, y: 430, z: 2.35 }], c.lt)),
    hud: studioHud(clk(2, 59), 1) },

  /* ======================= HOUR 3 — THE SCIENCE ======================= */
  chapter(3),
  { from: 'L21', transType: 'cut',                                                               // "every scientist on Earth is staring at the same crack."
    draw: c => cam(setObservatory({ t: c.t }) + crowd([[520, 870, 1.0, 13, { expression: 'awe', look: [0.3, -0.95], t: c.t }], [760, 880, 1.05, 1, { expression: 'shocked', pose: 'pointing', look: [0.2, -0.95], t: c.t }], [1180, 878, 1.05, 4, { expression: 'awe', look: [0, -0.95], t: c.t }], [1420, 872, 1.0, 11, { expression: 'determined', pose: 'explain', look: [-0.3, -0.9], t: c.t, nod: nod(c.t, 3) }]]), camK([{ t: 0, y: 360, z: 1.4 }, { t: c.d, y: 560, z: 1.05 }], c.lt)) + vig,
    hud: Hd(clk(3, 13), 3) },
  { from: 'L21', w: 7, transType: 'iris',                                                         // through the telescope: the crack
    draw: c => `<rect width="1920" height="1080" fill="#000"/><defs><clipPath id="scope"><circle cx="960" cy="540" r="430"/></clipPath></defs><g clip-path="url(#scope)">${cam(sky({ t: c.t, crack: 1, dawn: 0 }), camK([{ t: 0, x: 900, y: 330, z: 3.0 }, { t: c.d, x: 980, y: 360, z: 3.4 }], c.lt))}</g><circle cx="960" cy="540" r="430" fill="none" stroke="${PAL.ink}" stroke-width="24"/><path d="M960 120 v80 M960 880 v80 M540 540 h80 M1300 540 h80" stroke="${PAL.teal}" stroke-width="4" opacity="0.7"/>`,
    hud: Hd(clk(3, 15), 3) },
  { from: 'L22', transType: 'whip', noBars: true, captionY: 862,                                  // "And here's the thing: the sky has fallen before."
    draw: c => cam(setStudio({ storm: 1, t: c.t, screen: 'signal' }) + valeAt(c, { expression: 'determined', pose: gesture(VALE_POSES, [[0, 'idle'], [0.4, 'explain']], c.lt), nod: nod(c.t, 3), look: [0, 0], rimLightColor: RIM }), SK([{ t: 0, x: 1250, y: 470, z: 1.5 }, { t: c.d, x: 1250, y: 440, z: 1.95 }], c.lt)) + stripStorm(c),
    hud: studioHud(clk(3, 18), 1) },
  { from: 'L23', transType: 'dip', sfx: [[0.3, 'swell', 0.5]],                                    // "Sixty-six million years ago,"
    draw: c => cam(setDinos({ t: c.t }), camK([{ t: 0, x: 700, y: 560, z: 1.3 }, { t: c.d, x: 1000, y: 560, z: 1.12 }], c.lt)) + `<g opacity="${seg(c.lt, 0.2, 0.5)}">${T(960, 200, '66,000,000 YEARS AGO', 70, PAL.ink, { stroke: '#F6D7A0', sw: 10, ls: 6 })}</g>`,
    hud: Hd(clk(3, 20), 3) },
  { from: 'L23', w: 4, transType: 'cut', sfx: [[0.3, 'riser', 0.6]],                              // "a rock about ten kilometres wide hit what is now Mexico."
    draw: c => { let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(diagramImpact(lerp(0.3, 2.0, seg(c.lt, 0, c.d))), camK([{ t: 0, x: 1300, y: 400, z: 1.35 }, { t: c.d, x: 1080, y: 620, z: 1.25 }], c.lt));
      return s + T(960, 250, '~10 KM WIDE', 96, PAL.mustard, { stroke: PAL.deep, sw: 14, op: seg(c.lt, 0.3, 0.7) }) + underline(960, 280, 520, c.lt - 0.6) + T(960, 330, 'SOURCE · NASA', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 }); },
    hud: Hd(clk(3, 21), 3) },
  { from: 'L23', w: 15, transType: 'cut', sfx: [[0.05, 'impact', 1.0]],                          // "It ended the age of the dinosaurs."
    draw: c => cam(setDinos({ t: 0.5, look: 1 }) + `<rect x="-600" y="-400" width="3120" height="1880" fill="#FFE3C9" opacity="${1 - ease.out(seg(c.lt, 0, 0.5))}"/><rect x="-600" y="-400" width="3120" height="1880" fill="#2A1E1A" opacity="${0.5 * seg(c.lt, 0.6, c.d)}"/>`, camK([{ t: 0, z: 1.25 }, { t: c.d, z: 1.0 }], c.lt, { shake: Math.max(0, 14 - c.lt * 10) })),
    hud: Hd(clk(3, 22), 3) },
  { from: 'L24', transType: 'zoomOut', noBars: true, captionY: 862,                               // "Since then, we've actually practised for this."
    draw: c => cam(setStudio({ storm: 1, t: c.t, screen: 'signal' }) + valeAt(c, { expression: 'smug', pose: gesture(VALE_POSES, [[0, 'idle'], [0.3, 'present']], c.lt), nod: nod(c.t, 2) }), SK([{ t: 0, x: 1150, y: 500, z: 1.4 }, { t: c.d, x: 1200, y: 480, z: 1.6 }], c.lt)) + stripStorm(c),
    hud: studioHud(clk(3, 30), 1) },
  { from: 'L24', w: 7, transType: 'whipUp', captionY: 1000, sfx: [[1.4, 'whoosh', 0.5]],          // "In 2022, NASA flew a spacecraft into an asteroid…"
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t) + cam(diagramDART(c.lt + 0.4, false), camK([{ t: 0, z: 1.3, x: 1150 }, { t: c.d, z: 1.0, x: 960 }], c.lt)) + T(960, 190, 'NASA · DART · 2022', 70, PAL.mustard, { stroke: PAL.deep, sw: 12 }),
    hud: Hd(clk(3, 32), 3) },
  { from: 'L24', w: 16, transType: 'cut', sfx: [[0.2, 'impact', 0.6]],                            // "on purpose, just to see if we could push one."
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t) + cam(diagramDART(3.45 + c.lt * 0.15, false), camK([{ t: 0, z: 2.0, x: 1300, y: 520 }, { t: c.d, z: 2.3, x: 1340, y: 540 }], c.lt, { shake: Math.max(0, 8 - c.lt * 10) })) + flash(c.lt - 0.2, 0.3, '#FFE3C9') + T(960, 190, 'ON PURPOSE.', 80, PAL.coral, { stroke: PAL.deep, sw: 12, op: seg(c.lt, 0.3, 0.5) }),
    hud: Hd(clk(3, 33), 3) },
  { from: 'L25', transType: 'cut', sfx: [[0.1, 'impact', 0.7]], captionY: 1000,                  // "We could. It shortened the asteroid's orbit by about thirty-two minutes."
    draw: c => { const la = c.lt; let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t) + cam(diagramDART(la, true), camK([{ t: 0, z: 1.15 }, { t: c.d, z: 1.0 }], c.lt));
      return s + `<g transform="translate(960,190) scale(${lerp(1.4, 1, ease.back(seg(la, 0, 0.3)))})">${T(0, 0, '−32 MINUTES', 120, PAL.teal, { stroke: PAL.deep, sw: 12 })}</g>` + T(960, 250, 'CHANGE IN THE MOONLET’S ORBIT AFTER IMPACT', 30, PAL.cream, { ls: 4, weight: 800, op: seg(la, 0.4, 0.8) }) + underline(960, 266, 760, la - 0.5, PAL.teal) + T(960, 900, 'SOURCE · NASA DOUBLE ASTEROID REDIRECTION TEST, 2022', 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 }); },
    hud: Hd(clk(3, 34), 3) },
  { from: 'L25', w: 7, transType: 'cut', captionY: 1000,                                          // "by about thirty-two minutes." — closer
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(diagramDART(2 + c.lt, true), camK([{ t: 0, z: 1.6, x: 960, y: 520 }, { t: c.d, z: 1.8, x: 960, y: 520 }], c.lt)) + `<g transform="translate(960,190) scale(${lerp(1.5, 1, ease.back(seg(c.lt, 0, 0.3)))})">${T(0, 0, '−32 MIN', 140, PAL.teal, { stroke: PAL.deep, sw: 12, glow: true })}</g>`,
    hud: Hd(clk(3, 35), 3) },
  { from: 'L26', transType: 'cut',                                                                 // "But this isn't an asteroid."
    draw: c => cam(sky({ t: c.t, crack: 1, dawn: 0.3 }), camK([{ t: 0, x: 800, y: 250, z: 2.2 }, { t: c.d, x: 900, y: 300, z: 2.5 }], c.lt, { shake: 1.5 })), hud: Hd(clk(3, 48), 3) },
  { from: 'L26', w: 5, transType: 'dip',                                                           // "And nobody has practised for this."
    draw: c => street(c, camK([{ t: 0, y: 600, z: 1.15 }, { t: c.d, y: 300, z: 1.35 }], c.lt), { dawn: 0.4, lit: 0.6 }, place(960, 1080, 1.9, YOU({ ...E(c, [[0, 'sad'], [c.d * 0.5, 'heartbroken']]), pose: 'idle', look: lookUp, t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'crack', t: c.t } }))),
    hud: Hd(clk(3, 50), 3) },

  /* ======================= HOUR 4 — THE LIST ======================= */
  chapter(4),
  { from: 'L27', transType: 'cut',                                                                 // "So people do the only thing left."
    draw: c => street(c, camK([{ t: 0, x: 900, y: 560, z: 1.3 }, { t: c.d, x: 1000, y: 560, z: 1.08 }], c.lt), { dawn: 0.65, lit: 0.9 },
      crowd([[300, 930, 1.05, 1, { expression: 'determined', pose: fidget(VALE_POSES, c.t, 1), t: c.t }], [620, 935, 1.1, 2, { expression: 'determined', pose: 'pointing', t: c.t }], [1000, 935, 1.1, 4, { expression: 'determined', pose: 'explain', t: c.t, nod: nod(c.t, 2) }], [1350, 930, 1.05, 8, { expression: 'smug', pose: fidget(YOU_POSES, c.t, 3, ['idle', 'shrug', 'pointing']), t: c.t }], [1680, 935, 1.1, 12, { expression: 'determined', pose: 'present', t: c.t }]])),
    hud: Hd(clk(4, 13), 4) },
  { from: 'L27', w: 7, transType: 'zoom', sfx: [[0.2, 'swell', 0.4]],                              // "The list. The things they always said they'd do… one day."
    draw: c => street(c, camK([{ t: 0, x: 700, y: 560, z: 1.3 }, { t: c.d, x: 1060, y: 540, z: 1.05 }], c.lt), { dawn: 0.65, lit: 0.9 },
        place(560, 1060, 1.9, YOU({ expression: 'smug', pose: gesture(YOU_POSES, [[0, 'idle'], [0.4, 'pointing']], c.lt), look: [0.9, -0.2], t: c.t, squash: take(c.lt, 0.4, 0.6), marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } })))
      + listCard(c, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [9e9, 9e9, 9e9]),
    hud: Hd(clk(4, 14), 4) },
  { from: 'L28', w: 6, transType: 'zoom', captionY: 1000,                                          // "…one day." — close on the list
    draw: c => street(c, { z: 1.0 }, { dawn: 0.65, lit: 0.9 }, '') + `<g transform="translate(960,540) scale(${lerp(1.5, 1.7, c.p)}) translate(-1340,-520)">${listCard({ lt: 9 }, ['DANCE IN PUBLIC', 'DESSERT FIRST', 'PHONE DOWN'], [9e9, 9e9, 9e9])}</g>` + `<g transform="translate(${lerp(760, 1220, seg(c.lt, 0.1, c.d))},${590 + Math.sin(c.t * 18) * 6}) rotate(35)"><rect x="-10" y="-120" width="20" height="160" rx="6" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-10 40 L0 70 L10 40Z" fill="${PAL.ink}"/></g>`,
    hud: Hd(clk(4, 15), 4) },
  { from: 'L29', transType: 'whip',                                                                 // "Mr. Hale dances in the street."
    draw: c => { const beat = c.t * 2.6, pi = Math.floor(beat) % 4, hop = Math.abs(Math.sin(beat * Math.PI)) * 26, poses = ['wave', 'pointing', 'handsOnHead', 'carry'];
      let ch = crowd([[700, 880, 0.85, 12, { expression: 'joyful', pose: 'present', t: c.t, hop: Math.abs(Math.sin(beat * Math.PI + 1)) * 10 }], [1250, 880, 0.85, 13, { expression: 'joyful', pose: Math.floor(beat) % 2 ? 'shrug' : 'pointing', t: c.t }], [1720, 925, 1.0, 2, { expression: 'joyful', pose: Math.floor(beat) % 2 ? 'shrug' : 'idle', t: c.t }], [250, 920, 1.0, 7, { expression: 'joyful', pose: 'explain', t: c.t }]], { far: true });
      ch += place(960, 1010 - hop, 1.75, HALE({ expression: 'joyful', pose: gesture(HALE_POSES, [[0, poses[(pi + 3) % 4]], [Math.floor(beat) / 2.6 - (c.t - c.lt), poses[pi]]], c.lt, 0.18), walk: c.t * 9, t: c.t, lean: Math.sin(beat * Math.PI) * 6, squash: hop < 4 ? [1.06, 0.94] : [1, 1], marker: { state: 'calm', t: c.t } })) + notes(c.t, 1100, 520);
      return street(c, camK([{ t: 0, y: 560, z: 1.35 }, { t: c.d, y: 580, z: 1.05 }], c.lt, { rot: Math.sin(c.lt * Math.PI * 1.3) * 2 }), { dawn: 0.7, lit: 0.9 }, ch); },
    hud: Hd(clk(4, 22), 4) },
  { from: 'L29', w: 6, transType: 'cut',                                                             // "Badly."
    draw: c => street(c, camK([{ t: 0, x: 960, y: 560, z: 1.6 }, { t: c.d, x: 960, y: 600, z: 1.7 }], c.lt, { rot: -6 }), { dawn: 0.7, lit: 0.9 }, place(960, 1010, 1.75, HALE({ expression: 'shocked', pose: 'handsOnHead', lean: lerp(0, 18, ease.out(seg(c.lt, 0, 0.4))), t: c.t, squash: take(c.lt, 0.05, 1.4), marker: false })) + bigText('BADLY.', c.lt, 260, 110, PAL.coral)),
    hud: Hd(clk(4, 23), 4) },
  { from: 'L29', w: 7, transType: 'cut',                                                             // "On purpose." — Hale winks at camera
    draw: c => street(c, camK([{ t: 0, x: 980, y: 610, z: 2.1 }, { t: c.d, x: 980, y: 600, z: 2.3 }], c.lt), { dawn: 0.7, lit: 0.9 }, place(960, 1010, 1.75, HALE({ expression: 'smug', pose: 'wave', look: [0, 0], t: c.t, nod: nod(c.t, 2), marker: false }))),
    hud: Hd(clk(4, 24), 4) },
  { from: 'L30', transType: 'whipL', sfx: [],                                                        // "Pip eats dessert for breakfast."
    draw: c => street(c, camK([{ t: 0, x: 1150, y: 640, z: 1.4 }, { t: c.d, x: 1060, y: 580, z: 1.2 }], c.lt), { dawn: 0.72, lit: 0.9 }, place(960, 1020, 2.2, PIP({ expression: 'awe', pose: 'idle', look: [0.3, 0.4], t: c.t, bounce: Math.abs(Math.sin(c.lt * 5)) * 0.5, marker: { state: 'calm', label: 'BREAKFAST', t: c.t } })) + cake(1260, 1000, 1.4, 0)),
    hud: Hd(clk(4, 30), 4) },
  { from: 'L30', w: 5, transType: 'cut',                                                             // "Then for lunch."
    draw: c => street(c, camK([{ t: 0, x: 1100, y: 600, z: 1.6 }, { t: c.d, x: 1060, y: 600, z: 1.5 }], c.lt), { dawn: 0.76, lit: 0.9 }, place(960, 1020, 2.2, PIP({ expression: 'joyful', pose: 'idle', look: [0.3, 0.4], t: c.t, squash: take(c.lt, 0.1, 0.8), bounce: Math.abs(Math.sin(c.lt * 6)) * 0.6, marker: { state: 'calm', label: 'LUNCH', t: c.t } })) + cake(1260, 1000, 1.4, 1 / 3)),
    hud: Hd(clk(4, 36), 4) },
  { from: 'L30', w: 8, transType: 'cut',                                                             // "Then for second breakfast."
    draw: c => street(c, camK([{ t: 0, x: 1060, y: 540, z: 1.3, e: 'snap' }, { t: c.d, x: 1060, y: 560, z: 1.2 }], c.lt), { dawn: 0.8, lit: 0.9 }, place(960, 1020, 2.2, PIP({ expression: 'joyful', pose: 'handsOnHead', look: [0, -0.2], t: c.t, squash: take(c.lt, 0.1, 1.2), bounce: Math.abs(Math.sin(c.lt * 7)), marker: { state: 'calm', label: '2ND BREAKFAST', t: c.t } })) + cake(1260, 1000, 1.4, 1)),
    hud: Hd(clk(4, 40), 4) },
  { from: 'L31', transType: 'iris',                                                                  // "And you? You put your phone down."
    draw: c => cam(tableTop({ t: c.t, down: ease.inOut(seg(c.lt, c.w('L31', 3) - 0.1, c.d - 0.2)) }), camK([{ t: 0, z: 1.15, y: 500 }, { t: c.d, z: 1.0, y: 560 }], c.lt)) + vig,
    hud: Hd(clk(4, 50), 4) },
  { from: 'L31', w: 7, transType: 'zoomOut', sfx: [],                                                // "For the first time in years."
    draw: c => street(c, camK([{ t: 0, y: 480, z: 1.6 }, { t: c.d, y: 430, z: 1.25 }], c.lt), { dawn: 0.75, lit: 0.6 }, place(960, 1080, 2.1, YOU({ expression: 'joyful', pose: gesture(YOU_POSES, [[0, 'idle'], [0.6, 'shrug']], c.lt, 0.5), look: [0, -0.5], t: c.t, lean: -4, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, icon: 'heart', t: c.t } }))),
    hud: Hd(clk(4, 55), 4) },

  /* ======================= HOUR 5 — THE SHOPS ======================= */
  chapter(5),
  { from: 'L32', transType: 'cut',                                                                   // "The shops are still open,"
    draw: c => { let w = setShop({ t: c.t, empty: 0.3 }) + crowd([[260, 980, 1.15, 1, { expression: 'joyful', pose: fidget(VALE_POSES, c.t, 1), t: c.t }], [1700, 985, 1.15, 9, { expression: 'smug', pose: 'wave', t: c.t }], [760, 930, 0.95, 5, { expression: 'joyful', t: c.t, hop: Math.abs(Math.sin(c.t * 6)) * 10 }], [1200, 930, 0.95, 12, { expression: 'awe', t: c.t }]], { far: true });
      w += place(960, 1040, 1.75, YOU({ expression: 'awe', pose: 'idle', walk: c.lt * 6, t: c.t, marker: { state: 'calm', color: PAL.coral, t: c.t } }));
      return cam(w, camK([{ t: 0, x: 700, y: 500, z: 1.3 }, { t: c.d, x: 1000, y: 540, z: 1.05 }], c.lt)) + vig; },
    hud: Hd(clk(5, 13), 5) },
  { from: 'L32', w: 5, transType: 'whip',                                                            // "but nobody is paying."
    draw: c => cam(registerScene({ t: c.t, glitch: seg(c.lt, 0.3, 0.9) }), camK([{ t: 0, x: 960, y: 450, z: 1.5 }, { t: c.d, x: 960, y: 450, z: 1.7 }], c.lt)) + vig, hud: Hd(clk(5, 15), 5) },
  { from: 'L33', transType: 'zoom', captionY: 1000,                                                  // 97% card
    draw: c => cardFact({ lt: c.lt, big: c2 => '~' + Math.round(97 * ease.out(seg(c2, 0.2, 1.4))) + '%', bigY: 330, bigSize: 200, bigColor: PAL.teal, lines: ['OF UK MONEY ISN’T CASH', 'IT’S NUMBERS IN BANK COMPUTERS'], lineSize: 38, source: 'Bank of England, Money creation in the modern economy (2014)', bgInner: '' }) + moneyGrid(c.lt) + lightSweep(c.lt - 1.6, 0.9),
    hud: Hd(clk(5, 30), 5) },
  { from: 'L33', w: 16, transType: 'glitch',                                                      // "It's just numbers inside bank computers."
    draw: c => { let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#04140C"/>`; const r = rng(9);
      for (let i = 0; i < 48; i++) { const x = (i % 24) * 82 + 20, sp = 120 + r() * 200, off = r() * 1300; for (let k = 0; k < 14; k++) { const y = ((c.t * sp + off + k * 46) % 1300) - 100; s += T(x, y, r() < 0.5 ? '0' : '1', 34, '#7CFFB0', { mono: true, weight: 700, op: 0.25 + 0.6 * (k / 14), ls: 0 }); } }
      return cam(s, camK([{ t: 0, z: 1.2 }, { t: c.d, z: 1.0 }], c.lt)) + `<g transform="translate(960,560)">${T(0, 0, '£ = 0101101', 110, PAL.cream, { mono: true, weight: 700, stroke: '#04140C', sw: 14 })}</g>`; },
    hud: Hd(clk(5, 32), 5) },
  { from: 'L34', transType: 'glitch',                                                                // "And today, nobody's checking the numbers."
    draw: c => cam(registerScene({ t: c.t, glitch: 0.4 }) + crowd([[400, 1000, 1.2, 4, { expression: 'joyful', pose: 'explain', t: c.t, walk: c.lt * 6 }], [1550, 1000, 1.2, 0, { expression: 'smug', pose: 'shrug', t: c.t }]]), camK([{ t: 0, z: 1.2 }, { t: c.d, z: 1.0 }], c.lt)) + vig,
    hud: Hd(clk(5, 40), 5) },
  { from: 'L34', w: 6, transType: 'cut',                                                             // "Money just… stopped meaning anything."
    draw: c => { let w = setShop({ t: c.t, empty: 0.6 }); const r = rng(3);
      for (let i = 0; i < 22; i++) { const x = r() * 1920, sp = 60 + r() * 60, y = ((c.t * sp + r() * 1200) % 1300) - 150; w += `<g transform="translate(${x + Math.sin(c.t + i) * 30},${y}) rotate(${Math.sin(c.t * 2 + i) * 40})"><rect x="-40" y="-20" width="80" height="40" rx="4" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="3"/>${T(0, 10, '$', 26, PAL.ink)}</g>`; }
      w += place(960, 1040, 1.9, YOU({ ...E(c, [[0, 'smug'], [c.d * 0.5, 'awe']]), pose: gesture(YOU_POSES, [[0, 'shrug'], [c.d * 0.5, 'idle']], c.lt), look: [0, -0.4], t: c.t, marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, camK([{ t: 0, y: 560, z: 1.0 }, { t: c.d, y: 470, z: 1.4 }], c.lt)) + vig; },
    hud: Hd(clk(5, 45), 5) },

  /* ======================= HOUR 6 — THE PARK ======================= */
  chapter(6),
  { from: 'L35', transType: 'cut',                                                                   // "Out in the park, the birds are still singing."
    draw: c => cam(birdsBranch({ t: c.t }), camK([{ t: 0, x: 800, y: 520, z: 1.35 }, { t: c.d, x: 1100, y: 520, z: 1.2 }], c.lt)), hud: Hd(clk(6, 13), 6) },
  { from: 'L35', w: 9, transType: 'whip',                                                            // "The tide still comes in."
    draw: c => cam(setBeach({ t: c.t }) + crowd([[700, 960, 0.9, 10, { expression: 'joyful', pose: 'wave', t: c.t, hop: Math.abs(Math.sin(c.t * 4)) * 14 }], [1300, 950, 0.9, 1, { expression: 'awe', look: lookUp, t: c.t }]], { far: true }), camK([{ t: 0, x: 900, y: 600, z: 1.2 }, { t: c.d, x: 1050, y: 600, z: 1.1 }], c.lt)),
    hud: Hd(clk(6, 18), 6) },
  { from: 'L35', w: 14, transType: 'cut',                                                            // "The trees don't know."
    draw: c => layers(sky({ t: c.t, crack: 1, dawn: 0.6 }) + birds(c.t), setPark({ t: c.t, noSky: true }) + crowd([[820, 900, 0.85, 1, { expression: 'happy', look: [0.3, -0.6], t: c.t }], [980, 905, 0.85, 3, { expression: 'joyful', t: c.t, nod: nod(c.t, 2) }], [((300 + c.t * 45) % 1900), 960, 1.0, 5, { expression: 'joyful', walk: c.t * 7, t: c.t }]]), camK([{ t: 0, x: 420, y: 480, z: 1.5 }, { t: c.d, x: 700, y: 560, z: 1.2 }], c.lt), 0.4),
    hud: Hd(clk(6, 20), 6) },
  { from: 'L36', transType: 'zoomOut', sfx: [],                                                       // "For the rest of the planet, it's just… a Tuesday."
    draw: c => cam(earthSpace({ t: c.t }), camK([{ t: 0, z: 1.5 }, { t: c.d, z: 1.0 }], c.lt)) + `<g opacity="${seg(c.lt, c.w('L36', 8), c.w('L36', 8) + 0.3)}">${bigText('TUESDAY.', c.lt - c.w('L36', 8), 950, 80, PAL.mustard)}</g>`,
    hud: Hd(clk(6, 30), 6) },
  { from: 'L36', w: 8, transType: 'cut', sfx: [],                                                    // "…a Tuesday." — the calendar page
    draw: c => `<rect x="-600" y="-400" width="3120" height="1880" fill="#2B2660"/>` + cam(`<g transform="translate(960,560) rotate(${-3 + Math.sin(c.t) * 1.5})"><rect x="-300" y="-330" width="600" height="660" rx="24" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="10"/><rect x="-300" y="-330" width="600" height="150" rx="24" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="10"/>${T(0, -232, 'TUESDAY', 70, PAL.cream, { ls: 8 })}${T(0, 120, '14', 300, PAL.ink)}${T(0, 250, 'NOTHING PLANNED', 30, PAL.ink, { ls: 6, op: 0.6 })}</g>`, camK([{ t: 0, z: 1.25 }, { t: c.d, z: 1.0 }], c.lt)),
    hud: Hd(clk(6, 31), 6) },
  { from: 'L37', transType: 'dip',                                                                   // "And you realise you've never actually sat and watched the sky…"
    draw: c => layers(sky({ t: c.t, crack: 1, dawn: 0.62 }) + birds(c.t), setPark({ t: c.t, noSky: true }) + crowd([[560, 860, 0.8, 6, { expression: 'awe', look: lookUp, t: c.t }], [1300, 850, 0.75, 9, { expression: 'awe', look: lookUp, t: c.t }]], { far: true }) + place(910, 900, 1.5, YOU({ ...E(c, [[0, 'neutral'], [1.2, 'awe']]), pose: 'idle', look: lookUp, t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } })), camK([{ t: 0, x: 910, y: 600, z: 1.7 }, { t: c.d, x: 910, y: 360, z: 1.15 }], c.lt), 0.4) + vig,
    hud: Hd(clk(6, 40), 6) },

  /* ======================= HOUR 7 — THE CALL ======================= */
  chapter(7),
  { from: 'L38', transType: 'cut',                                                                   // "Your battery is at nine percent."
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(`<g transform="translate(960,540) scale(${3 + 0.03 * Math.sin(c.t * 5)})"><rect x="-120" y="-50" width="220" height="100" rx="18" fill="none" stroke="${PAL.cream}" stroke-width="10"/><rect x="104" y="-20" width="20" height="40" rx="6" fill="${PAL.cream}"/><rect x="-106" y="-36" width="${192 * 0.09}" height="72" rx="8" fill="${PAL.rimRed}" opacity="${0.5 + 0.5 * (Math.floor(c.t * 2) % 2)}"/>${T(0, 140, '9%', 60, PAL.rimRed, { weight: 900 })}</g>`, camK([{ t: 0, z: 1.1 }, { t: c.d, z: 1.0 }], c.lt)),
    hud: Hd(clk(7, 13), 7) },
  { from: 'L38', w: 6, transType: 'cut', sfx: [[0.8, 'ring', 0.6]],                                  // "And you finally make the call."
    draw: c => `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.75 })}</g>` + cam(phoneProp(960, 560, 1.2, { lt: c.lt, state: 'call', name: 'MUM', clock: '12:13', battery: 0.09 }), camK([{ t: 0, z: 1.2 }, { t: c.d, z: 1.0 }], c.lt)) + vig,
    hud: Hd(clk(7, 14), 7) },
  { from: 'L38', w: 9, transType: 'cut',                                                               // "make the call."
    draw: c => street(c, camK([{ t: 0, y: 470, z: 1.4 }, { t: c.d, y: 440, z: 1.7 }], c.lt), { dawn: 0.75, lit: 0.4 }, place(960, 1080, 2.1, YOU({ ...E(c, [[0, 'sad'], [c.d * 0.6, 'heartbroken']]), pose: 'phone', look: [-0.3, 0.2], t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'bang', label: '9%', t: c.t } })) + phoneInHand(960, 1080, 2.1)),
    hud: Hd(clk(7, 15), 7) },
  { from: 'L39', transType: 'iris',                                                                  // "A palliative carer who sat with dying patients for years…"
    draw: c => cam(hospitalRoom({ t: c.t }) + place(1180, 1000, 1.45, person(1, { expression: 'sad', pose: 'present', look: [-0.8, 0.3], t: c.t, nod: nod(c.t, 1.5) })), camK([{ t: 0, x: 760, y: 560, z: 1.3 }, { t: c.d, x: 900, y: 600, z: 1.1 }], c.lt)) + vig,
    hud: Hd(clk(7, 17), 7) },
  { from: 'L39', w: 10, transType: 'cut', captionY: 1000,                                            // "…wrote down the regret she heard most."
    draw: c => cardFact({ lt: c.lt, lines: ['THE MOST COMMON REGRET', 'OF THE DYING'], lineSize: 56, bigY: 420, big: '', source: 'Bronnie Ware, The Top Five Regrets of the Dying' }),
    hud: Hd(clk(7, 19), 7) },
  { from: 'L40', transType: 'cut', captionY: 1000,                                                   // "It wasn't money. It wasn't work."
    draw: c => { const w5 = c.w('L40', 3); let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(c.t);
      s += `<g transform="translate(560,520)" opacity="${1 - seg(c.lt, w5 + 1.4, w5 + 1.8) * 0.6}">${T(0, 40, '$', 260, PAL.mustard, { stroke: PAL.ink, sw: 12 })}</g>` + (c.lt > 0.8 ? xMark(560, 470, c.lt - 0.8) : '');
      if (c.lt > w5) s += `<g transform="translate(1360,520)">${T(0, 40, 'WORK', 120, PAL.cream, { stroke: PAL.ink, sw: 12 })}</g>` + (c.lt > w5 + 0.6 ? xMark(1360, 480, c.lt - w5 - 0.6) : '');
      return s; },
    hud: Hd(clk(7, 20), 7) },
  { from: 'L40', w: 6, transType: 'dip', captionY: 1000,                                              // "It was: I wish I'd had the courage."
    draw: c => cardFact({ lt: c.lt + 0.5, lines: ['THE MOST COMMON REGRET OF THE DYING'], lineSize: 36, bigY: 380, big: c.lt > c.w('L40', 8) ? '“I WISH I’D HAD THE COURAGE.”' : '', bigSize: 96, bigColor: PAL.cream, source: 'Bronnie Ware, The Top Five Regrets of the Dying' }) + (c.lt > c.w('L40', 8) ? underline(960, 410, 900, c.lt - c.w('L40', 8), PAL.mustard, 0.8) : ''),
    hud: Hd(clk(7, 21), 7) },
  { from: 'L41', cutSfx: false, transType: 'cut',                                                    // "So you say it."
    draw: c => street(c, camK([{ t: 0, x: 990, y: 440, z: 1.7 }, { t: c.d, x: 990, y: 400, z: 2.1 }], c.lt), { dawn: 0.8, lit: 0.4 }, place(960, 1080, 2.1, YOU({ ...E(c, [[0, 'crying'], [1.3, 'tearsHappy']]), pose: 'phone', look: [0, 0.1], t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } })) + phoneInHand(960, 1080, 2.1)),
    hud: Hd(clk(7, 31), 7), trans: c => dip(c.lt, c.d, 0.4, 0.01) },

  /* ======================= HOUR 8 — THE TEA ======================= */
  chapter(8),
  { from: 'L42', transType: 'cut',                                                                    // "Back on the street, Mr. Hale pours you the last cup of tea."
    draw: c => cam(pourScene({ t: c.t, fill: ease.inOut(seg(c.lt, 0.5, c.d)) }), camK([{ t: 0, x: 980, y: 600, z: 1.25 }, { t: c.d, x: 920, y: 540, z: 1.05 }], c.lt)) + vig, hud: Hd(clk(8, 13), 8) },
  { from: 'L43', transType: 'whip',                                                                   // "He's eighty-one. And he tells you what he'd keep…"
    draw: c => { let ch = crowd([[300, 900, 0.9, 4, { expression: 'happy', pose: 'present', t: c.t }], [1600, 905, 0.95, 0, { expression: 'happy', look: [-0.5, 0], t: c.t }], [1800, 900, 0.9, 10, { expression: 'joyful', t: c.t }]], { far: true }) + chairProp(700, 960, 1.4, PAL.coral) + chairProp(1230, 960, 1.4, PAL.mustard);
      ch += place(720, 1000, 1.7, HALE({ expression: 'neutral', pose: fidget(HALE_POSES, c.t, 1, ['idle', 'wave', 'pointing']), nod: nod(c.t, 4), look: [0.7, 0], t: c.t, rimLightColor: RIM, marker: { state: 'calm', label: '81', t: c.t } }));
      ch += place(1220, 1010, 1.75, YOU({ expression: 'neutral', pose: 'idle', look: [-0.8, 0], t: c.t, seed: 1, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } })) + cup(1170, 790, 1.6);
      return street(c, camK([{ t: 0, x: 960, y: 600, z: 1.05 }, { t: c.d, x: 800, y: 520, z: 1.45 }], c.lt), { dawn: 0.85, lit: 1 }, ch); },
    hud: Hd(clk(8, 20), 8) },
  { from: 'L43', w: 4, transType: 'cut',                                                             // "…he tells you what he'd keep…" — close on Mr. Hale
    draw: c => street(c, camK([{ t: 0, x: 740, y: 600, z: 2.1 }, { t: c.d, x: 740, y: 590, z: 2.3 }], c.lt), { dawn: 0.85, lit: 1 }, chairProp(700, 960, 1.4, PAL.coral) + place(720, 1000, 1.7, HALE({ expression: 'tearsHappy', pose: fidget(HALE_POSES, c.t, 4, ['idle', 'wave']), nod: nod(c.t, 4), look: [0.5, 0], t: c.t, rimLightColor: RIM, marker: false }))),
    hud: Hd(clk(8, 22), 8) },
  { from: 'L44', transType: 'cut',                                                                    // "Not the house."
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + cam(`<g transform="translate(960,620)"><rect x="-300" y="-220" width="600" height="420" fill="#3A3577" stroke="${PAL.ink}" stroke-width="10"/><path d="M-360 -220 L0 -470 L360 -220Z" fill="#2A2770" stroke="${PAL.ink}" stroke-width="10" stroke-linejoin="round"/><rect x="-220" y="-140" width="140" height="120" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="8"/><rect x="80" y="-140" width="140" height="120" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="8"/><rect x="-60" y="40" width="120" height="160" fill="#7A2E2A" stroke="${PAL.ink}" stroke-width="8"/></g>`, camK([{ t: 0, z: 1.0 }, { t: c.d, z: 1.12 }], c.lt)) + xMark(960, 540, c.lt - 0.4),
    hud: Hd(clk(8, 25), 8) },
  { from: 'L44', w: 3, transType: 'cut',                                                              // "Not the money."
    draw: c => `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + (() => { let s = ''; for (let i = 0; i < 6; i++) s += `<g transform="translate(${760 + i * 70},${640 - i * 26}) rotate(${-6 + i * 3})"><rect x="-140" y="-60" width="280" height="120" rx="8" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="5"/>${T(0, 22, '$', 60, PAL.ink)}</g>`; return cam(s, camK([{ t: 0, z: 1.2 }, { t: c.d, z: 1.35 }], c.lt)); })() + xMark(960, 540, c.lt - 0.4),
    hud: Hd(clk(8, 26), 8) },
  { from: 'L44', w: 6, transType: 'zoomOut',                                                          // "The people." — the neighbours, warm
    draw: c => street(c, camK([{ t: 0, y: 560, z: 1.35 }, { t: c.d, y: 560, z: 1.0 }], c.lt), { dawn: 0.88, lit: 1 },
      crowd([[220, 930, 1.05, 1, { expression: 'joyful', pose: 'wave', t: c.t }], [460, 935, 1.05, 5, { expression: 'joyful', hop: Math.abs(Math.sin(c.t * 7)) * 14, t: c.t }], [1460, 935, 1.05, 9, { expression: 'tearsHappy', t: c.t }], [1700, 930, 1.05, 12, { expression: 'joyful', pose: 'present', t: c.t }]])
      + place(760, 1000, 1.7, HALE({ expression: 'tearsHappy', pose: 'wave', t: c.t, rimLightColor: RIM, marker: { state: 'calm', label: '81', t: c.t } })) + place(1170, 1010, 1.75, YOU({ expression: 'tearsHappy', pose: 'idle', look: [-0.6, 0], t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, t: c.t } }))
      + bubble(560, 420, 'THE PEOPLE.', { lt: c.lt, size: 40, tail: 60 })),
    hud: Hd(clk(8, 27), 8) },
  { from: 'L45', transType: 'cut',                                                                     // "He's not just being sentimental."
    draw: c => street(c, camK([{ t: 0, x: 760, y: 610, z: 1.9 }, { t: c.d, x: 760, y: 600, z: 2.1 }], c.lt), { dawn: 0.88, lit: 1 }, place(760, 1000, 1.7, HALE({ expression: 'smug', pose: 'pointing', nod: nod(c.t, 3), look: [0, 0], t: c.t, rimLightColor: RIM, marker: false }))),
    hud: Hd(clk(8, 34), 8) },
  { from: 'L45', w: 5, transType: 'zoom', captionY: 1000,                                                   // Harvard since 1938
    draw: c => cardFact({ lt: c.lt, big: 'SINCE 1938', bigY: 330, bigSize: 170, bigColor: PAL.mustard, lines: ['HARVARD HAS FOLLOWED THE SAME LIVES', 'FOR MORE THAN 85 YEARS'], lineSize: 38, source: 'Harvard Study of Adult Development', sourceY: 540 }),
    hud: Hd(clk(8, 35), 8) },
  { from: 'L46', transType: 'whipUp', captionY: 1000,                                                 // biggest finding
    draw: c => cardFact({ lt: c.lt, big: 'RELATIONSHIPS > MONEY', bigY: 330, bigSize: 110, bigColor: PAL.mustard, lines: ['THE BIGGEST PREDICTOR OF A HAPPY, HEALTHY LIFE'], lineSize: 38, source: 'Harvard Study of Adult Development', sourceY: 520,
      bgInner: (() => { let s = ''; for (let i = 0; i < 7; i++) s += place(420 + i * 180, 990, 0.62, person(i * 2, { expression: 'joyful', pose: i % 3 ? 'idle' : 'wave', t: c.t + i, hop: Math.abs(Math.sin(c.t * 5 + i)) * 8 })); return s; })() }) + lightSweep(c.lt - 0.4, 0.9),
    hud: Hd(clk(8, 40), 8) },

  /* ======================= HOUR 9 — THE ROOF ======================= */
  { from: 'L46', w: 3, transType: 'whip',                                                               // "Good relationships keep us happier and healthier…"
    draw: c => street(c, camK([{ t: 0, y: 560, z: 1.3 }, { t: c.d, y: 560, z: 1.05 }], c.lt), { dawn: 0.88, lit: 1 }, crowd([[360, 950, 1.1, 1, { expression: 'joyful', pose: 'wave', t: c.t, nod: nod(c.t, 3) }], [620, 955, 1.1, 0, { expression: 'joyful', pose: 'shrug', t: c.t, hop: Math.abs(Math.sin(c.t * 6)) * 10 }], [1300, 955, 1.1, 7, { expression: 'tearsHappy', pose: 'present', t: c.t }], [1560, 950, 1.1, 12, { expression: 'joyful', pose: 'explain', t: c.t, nod: nod(c.t + 1, 3) }]]) + place(960, 1000, 1.6, HALE({ expression: 'joyful', pose: 'wave', t: c.t, hop: Math.abs(Math.sin(c.t * 5)) * 12, marker: false }))),
    hud: Hd(clk(8, 42), 8) },
  chapter(9),
  { from: 'L47', transType: 'cut',                                                                     // "The whole street is up on the roof."
    draw: c => roof(c, camK([{ t: 0, x: 960, y: 420, z: 1.0 }, { t: c.d, x: 960, y: 470, z: 1.15 }], c.lt), {}, crowd([[180, 860, 0.95, 1, { expression: 'awe', look: lookUp, t: c.t }], [470, 855, 0.9, 9, { expression: 'awe', look: lookUp, t: c.t }], [780, 850, 0.9, 5, { expression: 'awe', look: lookUp, t: c.t }], [1140, 852, 0.9, 12, { expression: 'awe', look: lookUp, t: c.t }], [1430, 855, 0.92, 3, { expression: 'awe', look: lookUp, t: c.t }], [1700, 858, 0.95, 7, { expression: 'awe', look: lookUp, t: c.t }]], { far: true }) + crowd([[330, 905, 1.25, 2, { expression: 'awe', look: lookUp, t: c.t }], [1560, 905, 1.25, 4, { expression: 'awe', look: lookUp, t: c.t }]]) + place(600, 905, 1.3, HALE({ expression: 'awe', look: lookUp, t: c.t, rimLightColor: RIM, marker: false })) + place(1300, 905, 1.2, PIP({ expression: 'awe', look: lookUp, bounce: 0, t: c.t, rimLightColor: RIM, marker: false })) + place(960, 920, 1.5, YOU({ expression: 'awe', look: lookUp, t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }))),
    hud: Hd(clk(9, 13), 9) },
  { from: 'L47', w: 8, transType: 'cut',                                                              // "Neighbours."
    draw: c => roof(c, camK([{ t: 0, x: 600, y: 560, z: 2.0 }, { t: c.d, x: 640, y: 560, z: 2.1 }], c.lt), {}, place(600, 905, 1.3, HALE({ expression: 'tearsHappy', look: lookUp, t: c.t, rimLightColor: RIM, marker: false })) + place(330, 905, 1.25, person(2, { expression: 'awe', look: lookUp, t: c.t }))),
    hud: Hd(clk(9, 14), 9) },
  { from: 'L47', w: 9, transType: 'cut',                                                              // "Strangers."
    draw: c => roof(c, camK([{ t: 0, x: 1560, y: 470, z: 2.0 }, { t: c.d, x: 1520, y: 470, z: 2.1 }], c.lt), {}, place(1560, 905, 1.25, person(4, { expression: 'awe', look: lookUp, t: c.t })) + place(1790, 905, 1.2, person(10, { expression: 'tearsHappy', look: lookUp, t: c.t }))),
    hud: Hd(clk(9, 14), 9) },
  { from: 'L47', w: 10, transType: 'cut',                                                             // "You."
    draw: c => roof(c, camK([{ t: 0, x: 960, y: 520, z: 2.4 }, { t: c.d, x: 960, y: 510, z: 2.6 }], c.lt), {}, place(960, 920, 1.5, YOU({ expression: 'awe', look: lookUp, t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }))),
    hud: Hd(clk(9, 15), 9) },
  { from: 'L48', transType: 'zoomOut', sfx: [[0.2, 'swell', 0.6]],                                     // "About 117 billion humans have ever lived."
    draw: c => { let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#05040F"/>`; const r = rng(117), n = Math.floor(900 * ease.out(seg(c.lt, 0, c.d)));
      for (let i = 0; i < n; i++) s += `<circle cx="${r() * 1920}" cy="${r() * 1080}" r="${1 + r() * 2.2}" fill="${r() < 0.06 ? PAL.coral : '#FFE9C9'}" opacity="${0.5 + r() * 0.5}"/>`;
      return cam(s, camK([{ t: 0, z: 1.2 }, { t: c.d, z: 1.0 }], c.lt)) + `<g transform="translate(960,520) scale(${lerp(1.3, 1, ease.back(seg(c.lt, 0, 0.4)))})">${T(0, 0, Math.round(117 * ease.out(seg(c.lt, 0, 1.6))) + ' BILLION', 150, PAL.mustard, { glow: true, stroke: PAL.deep, sw: 12 })}${T(0, 70, 'HUMANS HAVE EVER LIVED', 34, PAL.cream, { ls: 8, weight: 800 })}${T(0, 110, 'SOURCE · POPULATION REFERENCE BUREAU', 18, PAL.cream, { ls: 3, weight: 600, op: 0.6 })}</g>`; },
    hud: Hd(clk(9, 18), 9) },
  { from: 'L49', transType: 'whip', draw: c => cityRoof(c, 'LAGOS', '#FF9F1C', 700), hud: Hd(clk(9, 20), 9) },   // "And tonight, eight billion of them…"
  { from: 'L49', w: 5, transType: 'whip', draw: c => cityRoof(c, 'TOKYO', '#5FF3FF', 1200), hud: Hd(clk(9, 20), 9) },
  { from: 'L49', w: 9, transType: 'whipL', draw: c => cityRoof(c, 'SÃO PAULO', '#7CFFB0', 800), hud: Hd(clk(9, 20), 9) },
  { from: 'L49', w: 13, transType: 'cut',                                                             // "at the same time."
    draw: c => roof(c, camK([{ t: 0, x: 960, y: 470, z: 1.4 }, { t: c.d, x: 960, y: 430, z: 1.0 }], c.lt), {}, crowd([[330, 905, 1.25, 2, { expression: 'tearsHappy', look: lookUp, t: c.t }], [1560, 905, 1.25, 4, { expression: 'awe', look: lookUp, t: c.t }]]) + place(600, 905, 1.3, HALE({ expression: 'awe', look: lookUp, t: c.t, rimLightColor: RIM, marker: false })) + place(1300, 905, 1.2, PIP({ expression: 'joyful', pose: 'wave', look: lookUp, bounce: 0, t: c.t, rimLightColor: RIM, marker: false })) + place(960, 920, 1.5, YOU({ expression: 'tearsHappy', look: lookUp, t: c.t, rimLightColor: RIM, marker: false }))),
    hud: Hd(clk(9, 22), 9) },
  { from: 'L49', w: 17, transType: 'zoomOut', sfx: [[0.1, 'swell', 0.6]],                            // "For the first time ever." — pull back to Earth
    draw: c => cam(earthSpace({ t: c.t }), camK([{ t: 0, z: 2.6, y: 420 }, { t: c.d, z: 1.0, y: 540 }], c.lt)) + lightSweep(c.lt - 0.6, 1.2),
    hud: Hd(clk(9, 24), 9) },

  /* ======================= SIGN-OFF & TEASE ======================= */
  { from: 'L50', transType: 'flash', noBars: true, captionY: 862,                                     // "This has been The Last Broadcast."
    draw: c => cam(setStudio({ storm: 0.9, t: c.t, screen: 'signal' }) + valeAt(c, { expression: 'tearsHappy', pose: talkV(c, 2), nod: nod(c.t, 2) }) + gustAt(c, { expression: 'neutral', angle: 180, flutter: 0.15 }), SK([{ t: 0, x: 1000, y: 540, z: 1.0 }, { t: c.d, x: 1100, y: 520, z: 1.2 }], c.lt))
      + strip({ lt: 9, label: 'STATUS:', from: 'ENDING', to: 'ENDING', days: ['crack', 'blank', 'blank', 'blank', 'q'], storm: 1, fromColor: PAL.coral }),
    hud: studioHud('15:12', 0.9) },
  { from: 'L50', w: 6, transType: 'cut', noBars: true, captionY: 862, sfx: [[0.6, 'swell', 0.5]],   // "And if you're watching this… the world didn't end today."
    draw: c => { const fl = Math.max(0.4, c.w('L50', 11) - 0.2);
      let w = setStudio({ storm: lerp(0.9, 0.3, seg(c.lt, fl, fl + 1.2)), t: c.t, screen: 'sunny' }) + valeAt(c, { ...E(c, [[0, 'neutral'], [fl, 'joyful']]), pose: gesture(VALE_POSES, [[0, 'idle'], [fl, 'explain']], c.lt), nod: nod(c.t, 2) }) + gustAt(c, { expression: c.lt > fl ? 'joyful' : 'neutral', angle: lerp(180, 82, ease.out(seg(c.lt, fl, fl + 1))), flutter: 0.2 });
      return cam(w, SK([{ t: 0, x: 1050, y: 520, z: 1.1 }, { t: c.d, x: 1000, y: 540, z: 1.0 }], c.lt)) + strip({ lt: c.lt, label: 'STATUS:', from: 'ENDING', to: 'STILL HERE', flipAt: fl, fromColor: PAL.coral, toColor: PAL.mustard, days: ['crack', 'blank', 'blank', 'blank', 'q'], daysTo: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: lerp(1, 0.3, seg(c.lt, fl, fl + 1)) }); },
    hud: studioHud('15:12', 0.4) },
  { from: 'L51', transType: 'zoom', noBars: true, captionY: 862,                                      // "So. Who are you calling first?" — to camera
    draw: c => cam(setStudio({ storm: 0.3, t: c.t, screen: 'sunny' }) + valeAt(c, { expression: 'happy', pose: 'present', look: [0, 0], nod: nod(c.t, 2) }), SK([{ t: 0, x: 1250, y: 450, z: 1.7 }, { t: c.d, x: 1250, y: 440, z: 2.1 }], c.lt))
      + strip({ lt: 9, label: 'STATUS:', from: 'STILL HERE', to: 'STILL HERE', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0.3, fromColor: PAL.mustard }),
    hud: studioHud('15:12', 0.3) },
  { from: 'L52', pad: 3.2, noBars: true, captionY: 862, transType: 'glitch', sfx: [[0.3, 'tick', 0.6]],
    draw: c => {
      const fz = c.line('L52').end * 0.55, tt = c.lt > fz ? fz : c.lt;
      let w = setStudio({ storm: 0.6, t: tt, screen: 'static' }) + place(1250, 900, 1.55, VALE({ expression: c.lt > fz ? 'shocked' : 'smug', pose: gesture(VALE_POSES, [[0, 'explain'], [fz - 0.3, 'pointing']], tt), look: [-0.4, 0], t: tt, marker: false })) + place(1830, 790, 1.35, GUST({ expression: 'terrified', angle: -20, flutter: 1, t: tt }));
      const end = c.line('L52').end, k = ease.out(seg(c.lt, end + 0.2, end + 1.0));
      let s = cam(w, camK([{ t: 0, x: 1100, y: 520, z: 1.25 }, { t: fz, x: 1000, y: 540, z: 1.05 }], tt)) + strip({ lt: c.lt, tag: 'TOMORROW', label: 'FORECAST:', from: 'STILL HERE', to: 'TIME STOPS', flipAt: 0.6, fromColor: PAL.mustard, toColor: PAL.teal, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['clock', 'clock', 'clock', 'clock', 'clock'], storm: 0.6 });
      if (c.lt > fz) s += `<rect width="1920" height="1080" fill="${PAL.teal}" opacity="0.14"/>` + flash(c.lt - fz, 0.2, '#BFF6F6');
      if (k > 0) s += `<rect width="1920" height="1080" fill="${PAL.deep}" opacity="${0.92 * k}"/><g opacity="${k}">${T(960, 470, 'THE LAST BROADCAST', 70, PAL.cream, { ls: 12 })}${T(960, 560, 'NEXT FORECAST: WHAT IF TIME STOPPED FOR EVERYONE EXCEPT YOU?', 30, PAL.mustard, { ls: 3, weight: 800 })}${T(960, 650, 'SUBSCRIBE · STAY TUNED', 26, PAL.coral, { ls: 8, weight: 800 })}</g>`;
      return s; },
    hud: studioHud('15:13', 0.6) },
];
