/* =====================================================================
   No. 03 — props, in-world diagrams and the observer time stamp (NEW). Palette + light tints only. Global, no country markers.
   Every function is pure in time (t / lt) and returns SVG in 1920×1080 frame space unless noted.
   ===================================================================== */
const FONT = `font-family="Nunito" font-weight="900"`;
const txt = (x, y, s, size, col, o = {}) => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" fill="${col}" text-anchor="${o.anchor || 'start'}" letter-spacing="${o.ls ?? 1}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 8}" paint-order="stroke" stroke-linejoin="round"` : ''} opacity="${o.op ?? 1}">${s}</text>`;

/* ---------- the observer time stamp (screen layer): "8:52 PM" + place, typed on, then settles ---------- */
function stamp(lt, time, place, o = {}) {
  const k = ease.out(seg(lt, 0.15, 0.6)), fade = 1 - seg(lt, o.hold ?? 3.6, (o.hold ?? 3.6) + 0.6);
  if (fade <= 0) return '';
  const n = Math.floor(seg(lt, 0.15, 0.15 + time.length * 0.05) * time.length), shown = time.slice(0, n);
  const cur = (Math.floor(lt * 3) % 2 && n < time.length + 1) ? '▍' : '';
  return `<g opacity="${(k * fade).toFixed(3)}" transform="translate(${o.x ?? 84},${(o.y ?? 112) + (1 - k) * 10})">
    <rect x="-4" y="-58" width="8" height="${place ? 98 : 64}" rx="4" fill="${PAL.coral}"/>
    ${txt(26, 0, shown + cur, 58, PAL.cream, { stroke: PAL.ink, sw: 10, ls: 2 })}
    ${place ? txt(28, 34, place, 24, PAL.mustard, { stroke: PAL.ink, sw: 7, ls: 4, op: seg(lt, 0.6, 1.0) }) : ''}</g>`;
}

/* ---------- sea turtles ---------- */
function hatchling(x, y, s = 1, t = 0, dir = 1, o = {}) {   // top-down-ish 3/4 hatchling, flippers paddle
  const sh = o.shell || '#3E4A3A', sk = o.skin || '#56664E', p = Math.sin(t * 9 + x * 0.05);
  return `<g transform="translate(${x},${y}) scale(${dir * s},${s})">
    <ellipse cx="0" cy="6" rx="26" ry="6" fill="#000" opacity="0.25"/>
    <path d="M-12 -2 L-26 ${-10 + p * 6} L-20 ${2 + p * 3}Z M-12 6 L-26 ${14 - p * 6} L-18 8Z" fill="${sk}" stroke="${PAL.ink}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M8 -4 L22 ${-18 - p * 8} L26 ${-8 - p * 4}Z M8 8 L22 ${22 + p * 8} L26 ${12 + p * 4}Z" fill="${sk}" stroke="${PAL.ink}" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="0" cy="2" rx="18" ry="13" fill="${sh}" stroke="${PAL.ink}" stroke-width="3.5"/>
    <path d="M-10 -4 q10 -6 20 0 M-10 8 q10 6 20 0 M0 -10 v24" stroke="${shadeColor(sh, 0.7)}" stroke-width="2" fill="none"/>
    <circle cx="25" cy="2" r="8" fill="${sk}" stroke="${PAL.ink}" stroke-width="3"/><circle cx="28" cy="-1" r="2.2" fill="${PAL.ink}"/><circle cx="28.6" cy="-1.6" r="0.8" fill="#fff"/></g>`;
}
function nest(x, y, s, open = 0, t = 0) {   // a sand mound; open 0..1 crumbles it and shows eggs/shells
  let o = `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="120" ry="34" fill="#000" opacity="0.18"/><path d="M-120 0 Q -60 ${-50 + open * 30} 0 ${-56 + open * 34} Q 60 ${-50 + open * 30} 120 0Z" fill="#CDB68C" stroke="${PAL.ink}" stroke-width="4"/>`;
  if (open > 0.05) { o += `<ellipse cx="0" cy="-14" rx="${60 * open}" ry="${18 * open}" fill="#5A4A30"/>`;
    for (let i = 0; i < 6; i++) o += `<ellipse cx="${-40 + i * 16}" cy="${-14 + (i % 2) * 6}" rx="9" ry="7" fill="#F3E9D2" stroke="${PAL.ink}" stroke-width="2" opacity="${open}"/>`; }
  return o + '</g>';
}

/* ---------- phone UI (flat close-ups) ---------- */
function phoneFrame(cx, cy, s, inner, o = {}) {
  return `<g transform="translate(${cx},${cy}) scale(${s}) rotate(${o.rot || 0})"><rect x="-200" y="-400" width="400" height="800" rx="56" fill="${PAL.ink}"/><rect x="-184" y="-384" width="368" height="768" rx="44" fill="${o.bg || '#0E0C26'}"/>${inner}<rect x="-50" y="-372" width="100" height="22" rx="11" fill="${PAL.ink}"/></g>`;
}
function lockScreen(lt, from = '8:59', to = '9:00', flipAt = 1.0) {
  const showTo = lt >= flipAt, k = ease.back(seg(lt, flipAt, flipAt + 0.25));
  return `<rect x="-184" y="-384" width="368" height="768" rx="44" fill="#1B2050"/><circle cx="90" cy="-200" r="50" fill="#F4F1FF" opacity="0.9"/>` +
    txt(0, -150, showTo ? to : from, 130, PAL.cream, { anchor: 'middle', ls: -2 }) + (showTo ? `<rect x="-120" y="-280" width="240" height="160" fill="none" opacity="${1 - k}"/>` : '') +
    txt(0, -100, 'PM', 30, PAL.mustard, { anchor: 'middle', ls: 6 });
}
function chatScreen(lt, msgs) {   // msgs: [[atSec, text, mine, isAlert]]
  let s = `<rect x="-184" y="-384" width="368" height="768" rx="44" fill="#E9E1CF"/><rect x="-184" y="-384" width="368" height="92" fill="${PAL.teal}"/>` + txt(-120, -322, 'Neighbours (214)', 26, PAL.cream);
  let y = 300; const vis = msgs.filter(m => lt >= m[0]);
  vis.slice().reverse().forEach(([at, text, mine, alert], i) => { const k = ease.back(seg(lt, at, at + 0.25)), lines = text.split('|'), h = 30 + lines.length * 30;
    y -= h + 14; if (y < -280) return; const w = 290, x = mine ? 170 - w : -170;
    s += `<g transform="translate(0,${(1 - k) * 30})" opacity="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${alert ? PAL.coral : mine ? '#CFE7E4' : PAL.white}" stroke="${PAL.ink}" stroke-width="3"/>` +
      lines.map((ln, j) => txt(x + 16, y + 38 + j * 30, ln, 23, alert ? PAL.white : PAL.ink)).join('') + `</g>`; });
  return s;
}
function trendScreen(lt) {
  let s = `<rect x="-184" y="-384" width="368" height="768" rx="44" fill="#F3E9D2"/>` + txt(-150, -300, 'Trending', 34, PAL.ink) + `<rect x="-160" y="-282" width="320" height="4" fill="${PAL.ink}" opacity="0.2"/>`;
  [['#1', '#BringBackTheMoon', '48.2M posts'], ['#2', 'Tide tables', '3.1M'], ['#3', 'Ring light moon', '2.7M'], ['#4', 'Werewolves??', '1.9M']].forEach(([n, h, c], i) => { const k = ease.out(seg(lt, 0.2 + i * 0.25, 0.5 + i * 0.25));
    s += `<g opacity="${k}" transform="translate(${(1 - k) * 40},0)">` + txt(-150, -220 + i * 120, n, 24, PAL.coral) + txt(-150, -186 + i * 120, h, i ? 27 : 31, PAL.ink) + txt(-150, -154 + i * 120, c, 20, '#6B6790') + `</g>`; });
  return s;
}

/* ---------- diagrams (flat, ink-on-night cards drawn as in-world chalk/blueprint) ---------- */
function diagBG(title, source, lt) {
  const k = ease.out(seg(lt, 0, 0.4));
  return `<rect x="0" y="0" width="1920" height="1080" fill="#100E2E"/><g opacity="0.07">${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 100} 0 V1080 M0 ${i * 60} H1920" stroke="#9FB2FF" stroke-width="1"/>`).join('')}</g>` +
    (title ? txt(960, 130, title, 52, PAL.cream, { anchor: 'middle', ls: 3, op: k }) : '') + (source ? txt(960, 1040, 'SOURCE · ' + source, 20, '#8C88B0', { anchor: 'middle', ls: 3, op: k }) : '');
}
/* brightness: full moon ~0.25 lux vs clear moonless sky ~0.002 lux */
function diagLux(lt) {
  let s = diagBG('HOW BRIGHT IS THE NIGHT?', 'Schlyter, Radiometry & Photometry in Astronomy · illuminance tables', lt);
  const k1 = ease.out(seg(lt, 0.4, 1.4)), k2 = ease.out(seg(lt, 1.8, 2.6));
  s += MOON03.moon(560, 330, 70, 1, lt) + `<rect x="470" y="${880 - 420 * k1}" width="180" height="${420 * k1}" rx="12" fill="#E9E4FF" stroke="${PAL.ink}" stroke-width="5"/>` +
    txt(560, 940, 'FULL MOON', 34, PAL.cream, { anchor: 'middle', ls: 3 }) + txt(560, 980, '≈ 0.25 lux', 30, PAL.mustard, { anchor: 'middle', op: k1 });
  s += starfield(lt, 1, 2, 300, 200).replace(/<g/, '<g transform="translate(1180,240) scale(0.3)"') ;
  for (let i = 0; i < 7; i++) s += `<circle cx="${1270 + Math.cos(i * 2.4) * 80}" cy="${330 + Math.sin(i * 1.7) * 50}" r="${2 + (i % 3)}" fill="#FFFDF6"/>`;
  s += `<rect x="1270" y="${880 - 4 * k2}" width="180" height="${4 * k2}" rx="2" fill="#9FB2FF" stroke="${PAL.ink}" stroke-width="3"/>` + txt(1360, 940, 'STARLIGHT', 34, PAL.cream, { anchor: 'middle', ls: 3 }) + txt(1360, 980, '≈ 0.002 lux', 30, PAL.mustard, { anchor: 'middle', op: k2 });
  if (lt > 2.6) s += txt(960, 600, '100× DARKER', 80, PAL.coral, { anchor: 'middle', stroke: PAL.ink, sw: 12, op: ease.back(seg(lt, 2.6, 3.0)) });
  return s;
}
/* tides: Earth with an ocean bulge pulled toward the Moon; at relaxAt the Moon vanishes and the bulge relaxes */
function earthDisc(x, y, r, t = 0) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#2F6FB0" stroke="${PAL.ink}" stroke-width="6"/><path d="M${x - r * 0.6} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q ${r * 0.1} ${r * 0.4} ${-r * 0.3} ${r * 0.5} q ${-r * 0.35} ${-r * 0.05} ${-r * 0.3} ${-r * 0.4}Z M${x + r * 0.2} ${y + r * 0.2} q ${r * 0.4} ${-r * 0.1} ${r * 0.45} ${r * 0.3} q ${-r * 0.2} ${r * 0.35} ${-r * 0.45} ${r * 0.1}Z" fill="#5FAF6A" stroke="${PAL.ink}" stroke-width="4"/>`;
}
function diagTide(lt, relaxAt = 99, o = {}) {
  let s = diagBG(o.title ?? 'THE MOON PULLS THE SEA', o.source ?? 'NOAA Ocean Service · What causes tides', lt);
  const relax = ease.inOut(seg(lt, relaxAt, relaxAt + 1.6)), bulge = 1 - relax * (o.keep ?? 0.68), cx = 760, cy = 560, r = 170, wob = Math.sin(lt * 2) * 4;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${r + 60 * bulge + wob}" ry="${r + 6}" fill="#5FC8FF" opacity="0.35" stroke="#9FDFFF" stroke-width="4" stroke-dasharray="14 10"/>` + earthDisc(cx, cy, r, lt);
  const mv = 1 - seg(lt, relaxAt - 0.05, relaxAt);
  if (mv > 0) s += MOON03.moon(1460, 560, 70, mv, lt) + `<path d="M1370 560 H${980 + 40 * Math.sin(lt * 3)}" stroke="${PAL.mustard}" stroke-width="10" stroke-dasharray="26 16" opacity="${mv}"/><path d="M${990 + 40 * Math.sin(lt * 3)} 536 l-36 24 l36 24" fill="none" stroke="${PAL.mustard}" stroke-width="10" opacity="${mv}"/>`;
  else s += `<circle cx="1460" cy="560" r="70" fill="none" stroke="#3A3577" stroke-width="4" stroke-dasharray="10 10"/>` + txt(1460, 680, 'GONE', 36, '#6B6790', { anchor: 'middle', ls: 6 });
  if (lt > relaxAt + 0.8) s += txt(cx, 860, 'THE OCEAN RELAXES', 46, PAL.teal, { anchor: 'middle', stroke: PAL.ink, sw: 10, op: ease.out(seg(lt, relaxAt + 0.8, relaxAt + 1.3)) });
  return s;
}
/* tug of war: Moon arrow ≈ 2× the Sun arrow */
function diagPull(lt) {
  let s = diagBG("WHO MOVES OUR TIDES?", 'NOAA · the Sun’s tide-raising force is about half the Moon’s', lt);
  const k1 = ease.out(seg(lt, 0.3, 1.3)), k2 = ease.out(seg(lt, 1.0, 2.0));
  s += earthDisc(960, 560, 120, lt);
  s += MOON03.moon(1640, 560, 60, 1, lt) + `<path d="M1090 520 h${440 * k1}" stroke="#E9E4FF" stroke-width="34" stroke-linecap="round"/>` + txt(1320, 470, 'MOON', 40, PAL.cream, { anchor: 'middle', ls: 4, op: k1 });
  s += sunDisc(250, 560, 70, lt) + `<path d="M830 600 h${-220 * k2}" stroke="${PAL.mustard}" stroke-width="34" stroke-linecap="round"/>` + txt(700, 680, 'SUN', 40, PAL.mustard, { anchor: 'middle', ls: 4, op: k2 });
  if (lt > 2.2) s += txt(960, 860, 'THE MOON PULLS ABOUT TWICE AS HARD', 46, PAL.cream, { anchor: 'middle', stroke: PAL.ink, sw: 10, op: ease.out(seg(lt, 2.2, 2.7)) });
  return s;
}
/* tide gauge: a ruler on a pier post, the water band shrinks to less than half */
function diagGauge(lt, shrinkAt = 1.4) {
  let s = diagBG('THE TIDE THAT’S LEFT', 'NOAA tide tutorials · the Sun’s tide alone', lt);
  const k = ease.inOut(seg(lt, shrinkAt, shrinkAt + 1.8)), amp = lerp(1, 0.44, k), ph = Math.sin(lt * 1.6), base = 700, H = 260;
  s += `<rect x="900" y="260" width="120" height="640" fill="#8A6A4A" stroke="${PAL.ink}" stroke-width="6"/>`;
  for (let i = 0; i <= 12; i++) s += `<path d="M900 ${300 + i * 50} h${i % 2 ? 30 : 60}" stroke="${PAL.cream}" stroke-width="5"/>`;
  const wl = base - ph * H * amp * 0.5;
  s += `<rect x="560" y="${wl}" width="800" height="${960 - wl}" fill="#2F6FB0" opacity="0.75"/><path d="M560 ${wl} H1360" stroke="#9FDFFF" stroke-width="6"/>`;
  s += `<rect x="1100" y="${base - H * 0.5}" width="30" height="${H}" fill="none" stroke="#6B6790" stroke-width="4" stroke-dasharray="10 8"/>` + txt(1150, base - H * 0.5 + 20, 'BEFORE', 26, '#8C88B0', { ls: 3 });
  s += `<rect x="1100" y="${base - H * amp * 0.5}" width="30" height="${H * amp}" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="4"/>` + txt(1150, base + H * amp * 0.5, 'AFTER', 26, PAL.teal, { ls: 3, op: k });
  if (k > 0.8) s += txt(960, 210, 'LESS THAN HALF', 64, PAL.coral, { anchor: 'middle', stroke: PAL.ink, sw: 12, op: ease.back(seg(lt, shrinkAt + 1.6, shrinkAt + 2.0)) });
  return s;
}
/* spin + brake: Earth rotating, the Moon's tidal drag as a brake pad; a day-length counter */
function diagSpin(lt, o = {}) {
  let s = diagBG(o.title ?? 'THE MOON IS A BRAKE', o.source ?? 'Stephenson, Morrison & Hohenkerk · Proc. R. Soc. A, 2016', lt);
  const rot = lt * 40;
  s += `<g transform="rotate(${rot},960,560)">${earthDisc(960, 560, 190, lt)}</g><path d="M760 360 A 280 280 0 0 1 1160 360" stroke="${PAL.cream}" stroke-width="8" fill="none" stroke-dasharray="20 14"/><path d="M1150 340 l26 26 l-36 8" fill="none" stroke="${PAL.cream}" stroke-width="8"/>`;
  if (o.counter) { const k = ease.out(seg(lt, 0.6, 2.2));
    s += `<rect x="1280" y="660" width="520" height="190" rx="24" fill="${PAL.ink}" stroke="${PAL.mustard}" stroke-width="5"/>` + txt(1540, 720, 'EACH DAY GETS LONGER BY', 24, PAL.cream, { anchor: 'middle', ls: 2 }) +
      txt(1540, 800, '+' + (1.8 * k).toFixed(1) + ' ms', 72, PAL.mustard, { anchor: 'middle' }) + txt(1540, 838, 'EVERY CENTURY', 22, '#8C88B0', { anchor: 'middle', ls: 3 }); }
  if (o.myth) { const k = ease.back(seg(lt, 0.3, 0.7)), k2 = ease.back(seg(lt, 1.6, 2.0));
    s += `<g opacity="${k}">` + txt(500, 330, 'DAYS GET SHORTER', 52, '#8C88B0', { anchor: 'middle' }) + `<path d="M260 314 H740" stroke="${PAL.coral}" stroke-width="10" opacity="${seg(lt, 0.9, 1.1)}"/>` + txt(500, 400, 'MYTH', 40, PAL.coral, { anchor: 'middle', ls: 6, op: seg(lt, 0.9, 1.1) }) + `</g>` +
      `<g opacity="${k2}">` + txt(1440, 330, 'DAYS STOP GROWING', 52, PAL.teal, { anchor: 'middle', stroke: PAL.ink, sw: 10 }) + txt(1440, 400, 'REALITY', 40, PAL.teal, { anchor: 'middle', ls: 6 }) + `</g>`; }
  else { const pad = o.noMoon ? 0 : 1; s += `<rect x="1180" y="520" width="40" height="80" rx="8" fill="#E9E4FF" stroke="${PAL.ink}" stroke-width="5" opacity="${pad}"/>` + (pad ? txt(1280, 575, 'MOON’S PULL', 30, PAL.cream, { ls: 3 }) : ''); }
  return s;
}
/* tilt: Earth with its axis at 23.4°, sun lighting one side; drift > 0 makes the axis wander */
function diagTilt(lt, drift = 0, o = {}) {
  let s = diagBG(o.title ?? 'THE TILT THAT GIVES US SEASONS', o.source ?? 'NASA · Milankovitch cycles; Laskar et al., Nature 1993; Lissauer et al., Icarus 2012', lt);
  const ang = 23.4 + drift * (Math.sin(lt * 0.9) * 14 + Math.sin(lt * 2.3) * 5);
  s += sunDisc(200, 560, 80, lt) + `<path d="M330 560 H700" stroke="#FFE08A" stroke-width="6" stroke-dasharray="16 16" opacity="0.6"/>`;
  s += `<g transform="rotate(${ang},1060,560)"><path d="M1060 250 V870" stroke="${PAL.cream}" stroke-width="8" stroke-dasharray="${drift ? '0' : '18 12'}"/>${earthDisc(1060, 560, 220, lt)}<path d="M840 560 A 220 220 0 0 0 1280 560Z" fill="#07061A" opacity="0" /></g>`;
  s += `<path d="M1060 560 m 0 -310" stroke="#6B6790" stroke-width="4" stroke-dasharray="8 8"/>` + `<path d="M1060 330 A 230 230 0 0 1 ${1060 + 230 * Math.sin(ang * Math.PI / 180)} ${560 - 230 * Math.cos(ang * Math.PI / 180)}" stroke="${PAL.mustard}" stroke-width="6" fill="none"/>`;
  s += txt(1360, 300, ang.toFixed(1) + '°', 80, drift ? PAL.coral : PAL.mustard, { stroke: PAL.ink, sw: 12 });
  if (drift) s += txt(1360, 380, 'NO MOON TO STEADY IT', 30, PAL.cream, { ls: 3, op: ease.out(seg(lt, 0.4, 0.9)) });
  return s;
}
/* the calendar beat: four respectful symbols light in turn (crescent lantern, Easter lily, oil lamp, red lantern) */
function calendarSymbols(lt, at = [0.2, 1.0, 1.8, 2.6]) {
  let s = `<rect x="0" y="0" width="1920" height="1080" fill="#100E2E"/>`;
  const items = [['RAMADAN', a => `<path d="M-40 -60 a 70 70 0 1 0 70 90 a 54 54 0 1 1 -70 -90Z" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="5"/><circle cx="46" cy="-40" r="10" fill="${PAL.mustard}"/>`],
    ['EASTER', a => `<path d="M0 60 V-10" stroke="#5FAF6A" stroke-width="8"/><path d="M0 -10 C -50 -40, -40 -100, 0 -110 C 40 -100, 50 -40, 0 -10Z" fill="${PAL.white}" stroke="${PAL.ink}" stroke-width="5"/><path d="M0 -10 C -70 -20, -80 -70, -60 -80 M0 -10 C 70 -20, 80 -70, 60 -80" stroke="${PAL.ink}" stroke-width="5" fill="${PAL.white}"/>`],
    ['DIWALI', a => `<path d="M-60 20 Q 0 70 60 20 Q 0 0 -60 20Z" fill="#C9862E" stroke="${PAL.ink}" stroke-width="5"/><path d="M0 10 C -14 -20, -6 -46, 0 -60 C 6 -46, 14 -20, 0 10Z" fill="#FFC94A" stroke="${PAL.ink}" stroke-width="3"/><circle cx="0" cy="-20" r="60" fill="url(#bokehG)" opacity="${a}"/>`],
    ['LUNAR NEW YEAR', a => `<path d="M0 -110 V-80" stroke="${PAL.ink}" stroke-width="4"/><ellipse cx="0" cy="-20" rx="56" ry="64" fill="${PAL.rimRed}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-30 -76 Q0 -20 -30 36 M30 -76 Q0 -20 30 36 M0 -84 V44" stroke="${shadeColor(PAL.rimRed, 0.7)}" stroke-width="3" fill="none"/><rect x="-24" y="40" width="48" height="12" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="3"/>`]];
  items.forEach(([name, f], i) => { const k = ease.back(seg(lt, at[i], at[i] + 0.35)), x = 330 + i * 420;
    s += `<g opacity="${0.15 + 0.85 * k}" transform="translate(${x},520) scale(${0.9 + 0.2 * k})"><circle cx="0" cy="-20" r="140" fill="url(#bokehG)" opacity="${0.5 * k}"/>${f(k)}</g>` + txt(x, 700, name, 34, PAL.cream, { anchor: 'middle', ls: 4, op: 0.2 + 0.8 * k }); });
  return s;
}
/* MOON → MONTH: the letters re-form */
function moonMonth(lt, at = 0.8) {
  const k = ease.inOut(seg(lt, at, at + 1.2));
  let s = `<rect x="0" y="0" width="1920" height="1080" fill="#100E2E"/>`;
  s += txt(960, 520, 'MŌNA', 120, PAL.cream, { anchor: 'middle', ls: 18, op: 1 - k }) + txt(960, 600, 'old english · moon', 30, '#8C88B0', { anchor: 'middle', ls: 6, op: 1 - k });
  s += txt(960, 520, 'MONTH', 140, PAL.mustard, { anchor: 'middle', ls: 18, op: k, stroke: PAL.ink, sw: 14 }) + txt(960, 600, 'one turn of the Moon', 30, PAL.cream, { anchor: 'middle', ls: 6, op: k });
  return s + txt(960, 1040, 'SOURCE · Oxford English Dictionary, “month”', 20, '#8C88B0', { anchor: 'middle', ls: 3 });
}

/* ---------- world props ---------- */
function bigWave(x, y, s, t, red = 1) {   // the IMAGINED tsunami (only in the panic fantasy shot)
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="0.95"><path d="M-1400 200 C -1000 160, -600 -200, -100 -420 C 300 -560, 700 -420, 760 -200 C 620 -300, 420 -300, 300 -180 C 520 -160, 600 -40, 500 60 C 900 120, 1300 160, 1600 200 L1600 700 L-1400 700Z" fill="${lerpColor('#2F6FB0', '#7A2030', 0.5 * red)}" stroke="${PAL.ink}" stroke-width="10"/>
    <path d="M-100 -420 C 300 -560, 700 -420, 760 -200 C 620 -300, 420 -300, 300 -180" fill="none" stroke="#FFFFFF" stroke-width="18" opacity="0.7"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${300 + Math.sin(t * 3 + i) * 200 + i * 30}" cy="${-300 - (i % 4) * 50 + Math.cos(t * 2 + i) * 20}" r="${10 + (i % 3) * 6}" fill="#FFFFFF" opacity="0.6"/>`).join('')}</g>`;
}
function coralReef(t, spawn = 0) {   // reef inset: corals, fish, spawning bundles rising (spawn 0..1)
  let s = `<defs><linearGradient id="reefW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B3A7A"/><stop offset="1" stop-color="#0A1638"/></linearGradient></defs><rect x="-900" y="-700" width="3720" height="2480" fill="url(#reefW)"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${200 + i * 300} -700 L${300 + i * 300} 1100" stroke="#5FC8FF" stroke-width="60" opacity="0.04"/>`;
  const r = rng(12); s += `<path d="M-900 900 C -400 820, 200 880, 700 840 C 1200 800, 1800 880, 2820 840 L2820 1780 L-900 1780Z" fill="#2A2A5A"/>`;
  for (let i = 0; i < 22; i++) { const x = -600 + i * 160 + r() * 60, y = 880 + r() * 60, c = [PAL.coral, PAL.mustard, PAL.teal, '#B07AD8'][i % 4], h = 80 + r() * 140;
    if (i % 3 === 0) s += `<path d="M${x} ${y} q -20 ${-h * 0.6} -40 ${-h} M${x} ${y} q 10 ${-h * 0.7} 40 ${-h * 0.9} M${x} ${y} q 0 ${-h * 0.5} 4 ${-h * 1.1}" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    else if (i % 3 === 1) s += `<ellipse cx="${x}" cy="${y - h * 0.3}" rx="${h * 0.5}" ry="${h * 0.32}" fill="${c}" stroke="${PAL.ink}" stroke-width="5"/>`;
    else s += `<path d="M${x - 60} ${y} Q ${x} ${y - h} ${x + 60} ${y}Z" fill="${c}" stroke="${PAL.ink}" stroke-width="5"/>`; }
  for (let i = 0; i < 160 * spawn; i++) { const x = r() * 2400 - 300, p = ((t * 0.08 + r()) % 1), y = 860 - p * 1100; s += `<circle cx="${x + Math.sin(t + i) * 10}" cy="${y}" r="${3 + r() * 3}" fill="#FFC9D8" opacity="${0.7 * (1 - p)}"/>`; }
  for (let i = 0; i < 6; i++) { const fx = ((i * 380 + t * 60 * (i % 2 ? 1 : -1)) % 2600 + 2600) % 2600 - 400, fy = 300 + i * 80; s += `<path d="M${fx} ${fy} q 30 -18 60 0 q -30 18 -60 0Z M${fx + 60} ${fy} l 18 -12 v24Z" fill="${[PAL.mustard, PAL.coral, PAL.teal][i % 3]}" stroke="${PAL.ink}" stroke-width="3"/>`; }
  return s;
}
function beetle(x, y, s, t) {   // a dung beetle rolling its ball across a dune
  const a = t * 120;
  return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="-70" cy="-40" r="42" fill="#6B5A3A" stroke="${PAL.ink}" stroke-width="5"/><path d="M-90 -60 l30 30 M-60 -76 l-20 50" stroke="${PAL.ink}" stroke-width="2" opacity="0.3" transform="rotate(${a},-70,-40)"/>
    <ellipse cx="0" cy="-26" rx="34" ry="22" fill="#1A1A2A" stroke="${PAL.ink}" stroke-width="4"/><path d="M0 -48 V-4" stroke="#3A3A5A" stroke-width="3"/><circle cx="30" cy="-20" r="12" fill="#1A1A2A" stroke="${PAL.ink}" stroke-width="3"/>
    ${[-20, 0, 20].map((lx, i) => `<path d="M${lx} -8 l${-10 + Math.sin(t * 10 + i) * 8} 18" stroke="${PAL.ink}" stroke-width="4"/>`).join('')}</g>`;
}
function rabbitShadow(x, y, s, t) {   // the hand-shadow rabbit on the wall (the Moon-rabbit story)
  const ear = Math.sin(t * 2.2) * 6;
  return `<g transform="translate(${x},${y}) scale(${s})" opacity="0.55"><path d="M0 0 C -60 -10, -90 30, -70 70 C -40 110, 60 110, 90 70 C 110 40, 90 10, 60 0 Z" fill="#07061A"/>
    <path d="M10 0 C 0 -80, 20 -160, 34 ${-170 + ear} C 50 -150, 40 -60, 30 0Z M40 0 C 50 -70, 90 -140, 104 ${-146 - ear} C 112 -120, 76 -50, 60 6Z" fill="#07061A"/><circle cx="66" cy="30" r="6" fill="#F3E9D2" opacity="0.5"/></g>`;
}
function ringLightTree(x, y, s, on, t) {   // the "new Moon": a ring light hung in the fig tree
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 -40 V-200" stroke="${PAL.ink}" stroke-width="3"/>${PROP.ringLight(on)}<g transform="translate(0,${-60 + Math.sin(t * 0.8) * 2})"></g></g>`;
}
function ticketSign(x, y, s) {
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(-4)"><rect x="-120" y="-80" width="240" height="120" rx="10" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="6"/>${txt(0, -32, 'SEE THE', 30, PAL.ink, { anchor: 'middle', ls: 3 })}${txt(0, 18, 'NEW MOON $1', 36, PAL.coral, { anchor: 'middle', ls: 1 })}<path d="M-80 40 V120 M80 40 V120" stroke="${PAL.ink}" stroke-width="8"/></g>`;
}
/* ladder for the rooftop */
function ladder(x, y0, y1, s = 1) { let o = `<path d="M${x - 40 * s} ${y0} L${x - 30 * s} ${y1} M${x + 40 * s} ${y0} L${x + 30 * s} ${y1}" stroke="#8A6A4A" stroke-width="${12 * s}"/>`; for (let yy = y0 - 40; yy > y1; yy -= 60 * s) o += `<path d="M${x - 38 * s} ${yy} H${x + 38 * s}" stroke="#8A6A4A" stroke-width="${9 * s}"/>`; return o; }
/* a lone Earth in deep space, no Moon (pull-out finale + long clock) */
function earthAlone(lt, r = 260, o = {}) {
  let s = `<rect x="-900" y="-700" width="3720" height="2480" fill="#05040F"/>` + starfield(lt, 1, 3, 2800, 1800) + MOON03.milky(0.55, lt, 960, 300, -18);
  const x = o.x ?? 960, y = o.y ?? 560, rot = lt * 6;
  s += `<circle cx="${x}" cy="${y}" r="${r * 1.08}" fill="#5FC8FF" opacity="0.12"/><g transform="rotate(${rot},${x},${y})">${earthDisc(x, y, r, lt)}</g>`;
  s += `<path d="M${x - r} ${y} A ${r} ${r} 0 0 0 ${x + r} ${y} A ${r} ${r * 0.2} 0 0 1 ${x - r} ${y}Z" fill="#05040F" opacity="0.0"/><circle cx="${x + r * 0.25}" cy="${y}" r="${r}" fill="#05040F" opacity="0.45" clip-path="none" style="mix-blend-mode:multiply"/>`;
  if (o.cityLights) for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = r * (0.3 + (i % 7) / 10); const px = x + 0.3 * r + Math.cos(a) * rr * 0.5, py = y + Math.sin(a) * rr * 0.8; if ((px - x) ** 2 + (py - y) ** 2 < r * r * 0.9) s += `<circle cx="${px}" cy="${py}" r="2.5" fill="#FFC94A" opacity="0.8"/>`; }
  if (o.ghost) s += `<circle cx="${x + r * 2.6}" cy="${y - r * 0.6}" r="${r * 0.27}" fill="none" stroke="#3A3577" stroke-width="3" stroke-dasharray="8 10" opacity="${o.ghost}"/>`;
  return s;
}
