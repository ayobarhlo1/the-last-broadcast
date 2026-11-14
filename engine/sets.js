/* =====================================================================
   THE LAST BROADCAST — sets, cards and props
   Every set takes `storm` 0..1 (sunny studio palette → storm indigo).
   ===================================================================== */
const LAND = [
  'M120 90 C160 60 260 55 300 80 C320 110 300 140 270 160 C250 190 240 215 215 225 C200 240 190 250 175 245 C160 220 140 200 120 180 C95 160 85 120 120 90Z',
  'M300 40 C330 30 360 35 365 55 C350 75 320 78 305 65Z',
  'M240 260 C270 255 300 270 310 300 C315 340 290 380 270 420 C258 440 245 440 242 420 C238 380 225 330 225 300 C225 280 230 265 240 260Z',
  'M455 85 C480 70 530 70 560 80 C565 100 545 120 520 125 C500 130 470 128 455 115 C448 105 448 95 455 85Z',
  'M460 150 C500 135 560 140 580 170 C600 210 590 250 570 290 C555 330 535 360 515 365 C500 360 495 330 485 300 C470 260 450 230 445 200 C440 175 445 160 460 150Z',
  'M560 70 C620 50 730 50 820 70 C870 85 880 120 850 150 C820 170 790 185 760 200 C730 215 700 230 680 210 C650 190 620 175 595 160 C575 145 565 120 560 100Z',
  'M690 220 C710 215 720 240 712 262 C700 270 690 250 690 220Z',
  'M760 230 C780 228 800 240 795 255 C780 262 765 252 760 230Z',
  'M790 320 C830 300 880 305 895 335 C900 365 870 385 835 385 C805 385 785 365 790 320Z',
];
function worldMap(x, y, w, h, land, water) {
  let s = `<g transform="translate(${x},${y}) scale(${w / 1000},${h / 500})">`;
  if (water) s += `<rect width="1000" height="500" rx="14" fill="${water}"/>`;
  return s + LAND.map(d => `<path d="${d}" fill="${land}"/>`).join('') + '</g>';
}
// map-space (0..1000, 0..500) points that sit on land, for pins
const LAND_PTS = [[180, 130], [230, 170], [150, 110], [260, 110], [270, 320], [255, 380], [500, 100], [480, 110], [520, 200], [510, 280], [540, 180], [640, 110], [700, 130], [760, 120], [820, 100], [700, 240], [780, 240], [840, 340], [600, 150], [470, 220]];

/* ---------- STUDIO ---------- */
function setStudio(o = {}) {
  const s = o.storm ?? 0, t = o.t ?? 0;
  const top = lerpColor('#BFE8E2', '#1E1B4A', s), bot = lerpColor('#F3E9D2', '#2A1E3A', s);
  let g2 = `<defs><linearGradient id="stWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs>
  <rect x="-600" y="-400" width="3120" height="1880" fill="url(#stWall)"/>`;
  for (let i = -2; i < 11; i++) g2 += `<rect x="${i * 250 - 20}" y="0" width="6" height="760" fill="#000" opacity="0.05"/>`;
  // ceiling lights
  for (let i = 0; i < 4; i++) { const x = 300 + i * 440; g2 += `<rect x="${x - 60}" y="0" width="120" height="16" fill="${PAL.ink}"/><ellipse cx="${x}" cy="40" rx="140" ry="40" fill="#fff" opacity="${lerp(0.25, 0.04, s)}"/>`; }
  // screen
  g2 += `<rect x="300" y="150" width="1080" height="560" rx="22" fill="${lerpColor(PAL.indigo, '#0B0A22', s)}" stroke="${PAL.ink}" stroke-width="8"/>`;
  g2 += `<g><clipPath id="scr"><rect x="330" y="180" width="1020" height="500" rx="10"/></clipPath><g clip-path="url(#scr)">`;
  const mode = o.screen || (s > 0.5 ? 'signal' : 'sunny');
  if (mode === 'sunny' || mode === 'signal') g2 += worldMap(330, 180, 1020, 500, lerpColor('#E5DCC0', '#3A3577', s), lerpColor('#2F72A8', '#1A1844', s));
  if (mode === 'sunny') {
    g2 += wxIcon('sun', 560, 330, 1.8 + Math.sin(t * 2) * 0.05) + wxIcon('cloud', 900 + Math.sin(t * 0.7) * 20, 300, 2) + wxIcon('sun', 1120, 420, 1.4);
    g2 += T(470, 270, '24°', 54, PAL.cream, { stroke: PAL.indigo, sw: 8 }) + T(1050, 560, '26°', 54, PAL.cream, { stroke: PAL.indigo, sw: 8 });
  }
  if (mode === 'signal') {
    for (let i = 0; i < 9; i++) { const r = ((t * 0.5 + i / 9) % 1) * 500; g2 += `<ellipse cx="840" cy="430" rx="${r * 1.25}" ry="${r}" fill="none" stroke="${PAL.coral}" stroke-width="3" opacity="${1 - r / 500}"/>`; }
    g2 += T(840, 250, 'SIGNAL LOST', 44, PAL.coral, { ls: 6, op: (Math.floor(t * 2) % 2) ? 1 : 0.5 });
  }
  if (mode === 'static') { const r = rng(Math.floor(t * 24)); for (let i = 0; i < 220; i++) g2 += `<rect x="${330 + r() * 1020}" y="${180 + r() * 500}" width="${4 + r() * 30}" height="3" fill="#fff" opacity="${r() * 0.5}"/>`; }
  if (o.screenInner) g2 += o.screenInner;
  g2 += `</g></g>`;
  // floor
  g2 += `<rect x="-600" y="760" width="3120" height="720" fill="${lerpColor('#2F7F7D', '#100E2A', s)}"/><rect x="-600" y="760" width="3120" height="10" fill="#000" opacity="0.15"/>`;
  // coffee station
  g2 += `<rect x="1560" y="560" width="250" height="200" rx="10" fill="${lerpColor(PAL.cream, '#232055', s)}" stroke="${PAL.ink}" stroke-width="5"/>
  <rect x="1610" y="470" width="120" height="110" rx="12" fill="${PAL.ink}"/><rect x="1630" y="490" width="80" height="22" rx="4" fill="${lerpColor(PAL.teal, PAL.coral, s)}"/>
  <rect x="1650" y="530" width="40" height="30" rx="4" fill="#fff" stroke="${PAL.ink}" stroke-width="3"/>
  <path d="M1662 ${524 - (t * 20 % 10)} q4 -12 0 -20 M1676 ${524 - ((t * 20 + 5) % 10)} q4 -12 0 -20" stroke="#fff" stroke-width="3" fill="none" opacity="0.7"/>
  ${T(1685, 660, 'COFFEE', 22, PAL.ink, { ls: 3, op: lerp(1, 0.4, s) })}`;
  if (s > 0.05) g2 += `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.coral}" opacity="${s * 0.06 * (1 + Math.sin(t * 3))}"/>`;
  return g2;
}

/* ---------- SKY + STREET ---------- */
const CRACK = 'M300 0 L520 170 L470 230 L760 330 L720 390 L1100 420 L1080 470 L1500 500 L1720 470';
function sky(o = {}) {
  const dawn = o.dawn ?? 0, t = o.t ?? 0, crack = o.crack ?? 1;
  const a = lerpColor('#0E0C2B', '#2B2A6B', dawn), b = lerpColor('#3A2F6B', '#C77A7A', dawn), c = lerpColor('#7A3A5A', '#F2B78A', dawn);
  let s = `<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.6" stop-color="${b}"/><stop offset="0.85" stop-color="${c}"/></linearGradient></defs><rect x="-400" y="-400" width="2720" height="1880" fill="url(#skyG)"/>`;
  const r = rng(7);
  for (let i = 0; i < 90; i++) { const x = r() * 1920, y = r() * 600, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + i); s += `<circle cx="${x}" cy="${y}" r="${1 + r() * 2}" fill="#fff" opacity="${(0.15 + r() * 0.5) * tw * (1 - dawn * 0.7)}"/>`; }
  if (crack > 0) {
    const L = 2200, dash = `stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - crack)}"`, pulse = 0.8 + 0.2 * Math.sin(t * 4);
    s += `<path d="${CRACK}" stroke="${PAL.coral}" stroke-width="60" fill="none" opacity="${0.3 * pulse}" filter="url(#blur30)" ${dash}/>
    <path d="${CRACK}" stroke="${PAL.coral}" stroke-width="11" fill="none" stroke-linejoin="bevel" ${dash}/>
    <path d="${CRACK}" stroke="#FFE3C9" stroke-width="3.5" fill="none" ${dash}/>`;
  }
  return s;
}
function houses(y0, col, lit, seed = 3) {
  const r = rng(seed); let s = '';
  [[60, 180, 140], [300, 150, 160], [1420, 170, 140], [1660, 160, 130]].forEach(([x, w, h], i) => {
    const y = y0 + (i % 2) * 10;
    s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${col}"/><path d="M${x - 14} ${y - h} L${x + w / 2} ${y - h - 70} L${x + w + 14} ${y - h}Z" fill="${col}"/>`;
    [[0.2, 30], [0.6, 30], [0.2, 80], [0.6, 80]].forEach(([fx, fy], j) => { const on = r() < lit; s += `<rect x="${x + w * fx}" y="${y - h + fy}" width="34" height="34" fill="${on ? PAL.mustard : '#2A2770'}"/>${on ? `<rect x="${x + w * fx - 20}" y="${y - h + fy - 20}" width="74" height="74" fill="url(#glowMustard)"/>` : ''}`; });
  });
  return s;
}
function setStreet(o = {}) { return sky(o) + streetNear(o); }
function streetNear(o = {}) {
  const t = o.t ?? 0;
  let s = '';
  s += `<path d="M-200 650 C300 600 600 640 900 610 C1200 580 1500 630 2120 600 L2120 1300 L-200 1300Z" fill="#1B1845"/>`;
  s += houses(660, '#13113A', o.lit ?? 0.5, o.seed ?? 3);
  s += `<path d="M760 1300 L900 650 L1020 650 L1160 1300Z" fill="#221F52"/>`;
  for (let i = 0; i < 6; i++) { const k = i / 6; s += `<rect x="${957 - k * 6}" y="${670 + k * k * 400 + i * 14}" width="${6 + i * 3}" height="${14 + i * 12}" fill="${PAL.mustard}" opacity="0.6"/>`; }
  // streetlight
  s += `<rect x="1290" y="420" width="10" height="260" fill="${PAL.ink}"/><path d="M1295 420 q0 -30 40 -30 h20" stroke="${PAL.ink}" stroke-width="10" fill="none"/><ellipse cx="1360" cy="398" rx="18" ry="8" fill="${PAL.mustard}"/><ellipse cx="1360" cy="600" rx="160" ry="60" fill="url(#glowMustard)"/>`;
  if (o.chairs) s += o.chairs;
  return s;
}

/* ---------- ROOFTOP ---------- */
function setRooftop(o = {}) { return sky({ ...o, dawn: o.dawn ?? 0.15 }) + rooftopNear(o); }
function rooftopNear(o = {}) {
  const t = o.t ?? 0;
  let s = '';
  const r = rng(11);
  for (let i = 0; i < 26; i++) { const x = i * 80 - 40, h = 120 + r() * 260, y = 820 - h; s += `<rect x="${x}" y="${y}" width="${66 + r() * 20}" height="${h + 300}" fill="${lerpColor('#191640', '#241F55', r())}"/>`; for (let k = 0; k < h / 30; k++) for (let j = 0; j < 3; j++) if (r() < 0.45) s += `<rect x="${x + 8 + j * 20}" y="${y + 12 + k * 30}" width="10" height="14" fill="${PAL.mustard}" opacity="${0.5 + 0.5 * Math.sin(t * 2 + i + k)}"/>`; }
  s += `<rect x="-200" y="800" width="2320" height="500" fill="#100E2A"/><rect x="-200" y="800" width="2320" height="24" fill="#2A2770"/><rect x="-200" y="824" width="2320" height="6" fill="#000" opacity="0.4"/>`;
  // string lights across the roof
  s += `<path d="M-50 640 Q 480 760 960 650 T 1970 660" stroke="${PAL.ink}" stroke-width="3" fill="none"/>`;
  for (let i = 0; i < 24; i++) { const k = i / 23, x = lerp(-50, 1970, k), y = 640 + Math.sin(k * Math.PI * 2) * 50 + 50 * Math.sin(k * Math.PI); s += `<circle cx="${x}" cy="${y + 8}" r="7" fill="${[PAL.mustard, PAL.coral, PAL.teal][i % 3]}"/><circle cx="${x}" cy="${y + 8}" r="20" fill="${[PAL.mustard, PAL.coral, PAL.teal][i % 3]}" opacity="0.25"/>`; }
  return s;
}

/* ---------- SHOP ---------- */
function setShop(o = {}) {
  const t = o.t ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#2B2660"/><rect y="0" width="1920" height="70" fill="#1B1845"/>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${120 + i * 380}" y="10" width="200" height="12" fill="#fff" opacity="${0.5 + 0.3 * Math.sin(t * 30 + i) * (i === 2 ? 1 : 0)}"/>`;
  const r = rng(5), cols = [PAL.coral, PAL.mustard, PAL.teal, PAL.cream, '#6B5CA5'];
  for (const sx of [80, 1140]) for (let row = 0; row < 4; row++) {
    const y = 180 + row * 150;
    s += `<rect x="${sx}" y="${y + 100}" width="700" height="16" fill="${PAL.ink}"/>`;
    for (let k = 0; k < 12; k++) { if (r() < (o.empty ?? 0.2)) continue; const w = 38 + r() * 14, h = 50 + r() * 40; s += `<rect x="${sx + 10 + k * 57}" y="${y + 100 - h}" width="${w}" height="${h}" rx="5" fill="${cols[Math.floor(r() * 5)]}" stroke="${PAL.ink}" stroke-width="3"/>`; }
  }
  s += `<rect x="-600" y="790" width="3120" height="700" fill="#3B3577"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="${i * 170}" y="790" width="4" height="290" fill="#000" opacity="0.1"/>`;
  // sign
  s += `<g transform="translate(960,${150 + Math.sin(t * 2) * 4}) rotate(${Math.sin(t * 1.5) * 3})"><rect x="-200" y="-50" width="400" height="100" rx="12" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="6"/>${T(0, 22, 'EVERYTHING FREE', 40, PAL.cream, { ls: 3 })}</g>`;
  return s;
}

/* ---------- MAP OF PINS (stat shots) ---------- */
function setPinMap(o = {}) {
  const t = o.t ?? 0, k = o.reveal ?? 1, n = o.n ?? 900;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}"/>` + worldMap(160, 160, 1600, 800, '#2C2966', null);
  const r = rng(42);
  for (let i = 0; i < n; i++) {
    const base = LAND_PTS[Math.floor(r() * LAND_PTS.length)], x = 160 + (base[0] + (r() - 0.5) * 90) * 1.6, y = 160 + (base[1] + (r() - 0.5) * 60) * 1.6;
    const appear = r(); if (appear > k) continue;
    const pop = ease.back(clamp((k - appear) * 12)), col = o.colorFn ? o.colorFn(i, r) : PAL.cream;
    s += `<g transform="translate(${x},${y}) scale(${pop * 0.42})"><path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${col}" stroke="${PAL.ink}" stroke-width="5"/></g>`;
  }
  return s;
}

/* ---------- CARDS ---------- */
function cardChapter(o) {   // "HOUR 02" chapter card with the 9-hour progress row
  const lt = o.lt, k = ease.back(seg(lt, 0.05, 0.45));
  let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(lt);
  s += `<g transform="translate(960,430) scale(${lerp(0.6, 1, k)})" opacity="${seg(lt, 0, 0.15)}"><rect x="-190" y="-70" width="380" height="120" rx="60" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="6"/>${T(0, 18, 'HOUR ' + String(o.hour).padStart(2, '0'), 72, PAL.ink, { ls: 6 })}</g>`;
  s += T(960, 590, o.title.toUpperCase(), 54, PAL.cream, { ls: 8, op: seg(lt, 0.3, 0.6) });
  for (let i = 0; i < 9; i++) { const done = i < o.hour - 1, cur = i === o.hour - 1, x = 960 + (i - 4) * 64; s += `<circle cx="${x}" cy="690" r="${cur ? 18 : 13}" fill="${done ? PAL.coral : cur ? PAL.mustard : 'none'}" stroke="${done || cur ? PAL.ink : PAL.cream}" stroke-width="${done || cur ? 4 : 3}" opacity="${done || cur ? 1 : 0.4}"/>${cur ? `<circle cx="${x}" cy="690" r="${24 + 10 * Math.sin(lt * 6)}" fill="none" stroke="${PAL.mustard}" stroke-width="3" opacity="0.6"/>` : ''}`; }
  s += T(960, 770, o.clock, 34, PAL.cream, { mono: true, op: 0.7 * seg(lt, 0.4, 0.7), weight: 700 });
  return s;
}
function contoursBg(t, cx = 960, cy = 540, col = PAL.teal) { let s = ''; for (let i = 0; i < 10; i++) { const r = ((t * 0.15 + i / 10) % 1) * 1300; s += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.25}" ry="${r}" fill="none" stroke="${col}" stroke-width="1.6" opacity="${0.35 * (1 - r / 1300)}"/>`; } return s; }
function cardTitle(o) {
  const lt = o.lt;
  let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(lt, 960, 540, PAL.coral);
  s += `<g opacity="${seg(lt, 0, 0.2)}" transform="translate(960,330)">${T(0, 0, 'THE LAST BROADCAST', 40, PAL.cream, { ls: 14, op: 0.8 })}<rect x="-80" y="22" width="160" height="6" fill="${PAL.coral}"/></g>`;
  o.lines.forEach((ln, i) => { const k = ease.back(seg(lt, 0.35 + i * 0.3, 0.75 + i * 0.3)); s += `<g transform="translate(960,${500 + i * 130}) scale(${lerp(0.5, 1, k)})" opacity="${seg(lt, 0.35 + i * 0.3, 0.5 + i * 0.3)}">${T(0, 0, ln, 120, i === o.lines.length - 1 ? PAL.coral : PAL.cream, { glow: i === o.lines.length - 1, stroke: PAL.ink, sw: 14, ls: 4 })}</g>`; });
  s += `<g opacity="${seg(lt, 1.2, 1.6)}">${T(960, 850, 'FORECAST No. ' + o.no, 30, PAL.mustard, { ls: 10, mono: true, weight: 700 })}</g>`;
  return s;
}
function cardFact(o) {    // FIELD REPORT stat / quote card
  const lt = o.lt, k = ease.back(seg(lt, 0.1, 0.5));
  let s = `<rect width="1920" height="1080" fill="${PAL.deep}"/>` + contoursBg(lt) + (o.bgInner || '');
  s += `<g opacity="${seg(lt, 0, 0.2)}"><rect x="60" y="126" width="250" height="46" rx="8" fill="${PAL.teal}"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 800 })}</g>`;
  if (o.big) s += `<rect x="460" y="${o.bigY - 170}" width="1000" height="260" fill="url(#glowMustard)"/><g transform="translate(960,${o.bigY}) scale(${lerp(0.7, 1, k)})">${T(0, 0, typeof o.big === 'function' ? o.big(lt) : o.big, o.bigSize || 170, o.bigColor || PAL.mustard, { ls: 2 })}</g>`;
  (o.lines || []).forEach((ln, i) => { s += T(960, (o.bigY || 300) + 80 + i * 60, ln, o.lineSize || 40, i === 0 ? PAL.cream : PAL.cream, { ls: 5, weight: 800, op: seg(lt, 0.4 + i * 0.25, 0.7 + i * 0.25) }); });
  if (o.source) s += T(960, o.sourceY ?? 870, 'SOURCE · ' + o.source.toUpperCase(), 20, PAL.cream, { ls: 3, weight: 600, op: 0.55 * seg(lt, 0.6, 1) });
  return s;
}

/* ---------- PROPS ---------- */
function phoneProp(x, y, s, o = {}) {   // big hand-held phone screen (close-up)
  const lt = o.lt ?? 0, st = o.state || 'alert';
  let g2 = `<rect x="-170" y="-330" width="340" height="660" rx="44" fill="${PAL.ink}"/><rect x="-150" y="-300" width="300" height="600" rx="28" fill="${st === 'alert' ? lerpColor('#2A1E3A', PAL.coral, 0.5 + 0.5 * Math.sin(lt * 10)) : '#1B1845'}"/>`;
  g2 += `<rect x="-40" y="-318" width="80" height="12" rx="6" fill="#000"/>`;
  g2 += T(-120, -262, o.clock || '06:13', 22, PAL.cream, { anchor: 'start', mono: true, weight: 700 });
  // battery + signal
  const bat = o.battery ?? 1; g2 += `<rect x="78" y="-280" width="44" height="20" rx="4" fill="none" stroke="${PAL.cream}" stroke-width="3"/><rect x="82" y="-276" width="${36 * bat}" height="12" fill="${bat < 0.15 ? PAL.coral : PAL.cream}"/>`;
  const bars = o.bars ?? 4; for (let i = 0; i < 4; i++) g2 += `<rect x="${30 + i * 10}" y="${-262 - i * 5}" width="7" height="${6 + i * 5}" fill="${PAL.cream}" opacity="${i < bars ? 1 : 0.25}"/>`;
  if (st === 'alert') {
    const k = ease.back(seg(lt, 0, 0.35));
    g2 += `<g transform="scale(${lerp(0.6, 1, k)})" opacity="${seg(lt, 0, 0.1)}"><rect x="-130" y="-140" width="260" height="250" rx="22" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/>
    <path d="M0 -118 L26 -70 H-26Z" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="4" stroke-linejoin="round"/>${T(0, -80, '!', 30, PAL.ink)}
    ${T(0, -30, 'EMERGENCY', 30, PAL.coral, { ls: 2 })}${T(0, 4, 'ALERT', 30, PAL.coral, { ls: 2 })}${T(0, 50, 'Look up.', 26, PAL.ink, { weight: 700, ls: 0 })}${T(0, 84, 'Stay calm.', 22, PAL.ink, { weight: 600, ls: 0, op: 0.7 })}</g>`;
    g2 += T(0, 240, (o.count || 47) + ' missed alerts', 24, PAL.cream, { weight: 700, ls: 0, op: 0.8 });
  }
  if (st === 'sending') {
    ['You okay??', 'Where are you', 'Call me', 'I love you'].forEach((m, i) => { const yy = -180 + i * 110; g2 += `<rect x="${-40 - m.length * 4}" y="${yy}" width="${150 + m.length * 4}" height="64" rx="22" fill="${PAL.teal}"/>${T(40, yy + 42, m, 24, PAL.ink, { weight: 700, ls: 0 })}`; if (i >= (o.sent ?? 2)) g2 += T(110, yy + 86, 'Sending' + '.'.repeat(1 + Math.floor(lt * 3) % 3), 18, PAL.cream, { anchor: 'end', weight: 600, ls: 0, op: 0.7 }); });
  }
  if (st === 'call') {
    g2 += `<circle cx="0" cy="-120" r="70" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="5"/>${T(0, -96, 'M', 64, PAL.ink)}${T(0, 10, o.name || 'MUM', 40, PAL.cream, { ls: 3 })}${T(0, 52, 'Calling' + '.'.repeat(1 + Math.floor(lt * 2) % 3), 24, PAL.cream, { weight: 600, ls: 0, op: 0.8 })}`;
    g2 += `<circle cx="0" cy="220" r="44" fill="${PAL.coral}"/><path d="M-18 220 q18 -18 36 0" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${o.rot || 0})">${g2}</g>`;
}
function chairProp(x, y, s, col = PAL.teal) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40 0 L-34 -70 M40 0 L34 -70 M-34 -70 H34 M-30 -70 L-36 -150 M30 -70 L36 -150" stroke="${PAL.ink}" stroke-width="8" stroke-linecap="round" fill="none"/>
  <rect x="-44" y="-84" width="88" height="18" rx="6" fill="${col}" stroke="${PAL.ink}" stroke-width="5"/><rect x="-40" y="-160" width="80" height="44" rx="8" fill="${col}" stroke="${PAL.ink}" stroke-width="5"/></g>`;
}
function bubble(x, y, text, o = {}) {   // speech bubble
  const w = text.length * (o.size || 30) * 0.58 + 50, h = (o.size || 30) + 36, k = ease.back(seg(o.lt ?? 9, 0, 0.3));
  return `<g transform="translate(${x},${y}) scale(${k})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="${h / 2}" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/><path d="M${o.tail ?? -20} -2 l-14 30 l34 -28" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="${(o.tail ?? -20) - 8}" y="-12" width="40" height="10" fill="${PAL.cream}"/>${T(0, -h / 2 + (o.size || 30) * 0.36, text, o.size || 30, PAL.ink, { weight: 800, ls: 0 })}</g>`;
}
