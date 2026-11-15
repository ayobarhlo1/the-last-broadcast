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

/* ---------- STARS, MOON ---------- */
/* fine, twinkling star dust + a few 4-point sparkle stars + a faint glow band */
function starfield(t, vis = 1, density = 1, w = 2400, h = 700) {
  if (vis <= 0.02) return '';
  const r = rng(21); let s = `<ellipse cx="900" cy="230" rx="1300" ry="150" fill="#8A7CFF" opacity="${0.07 * vis}" filter="url(#blur30)" transform="rotate(-8,900,230)"/><ellipse cx="1100" cy="260" rx="900" ry="80" fill="#FF9FD0" opacity="${0.05 * vis}" filter="url(#blur30)" transform="rotate(-8,1100,260)"/>`;
  for (let i = 0; i < 260 * density; i++) { const x = r() * w - 240, y = r() * h - 60, rr = 0.5 + r() * r() * 1.8, ph = r() * 6.28, sp = 0.6 + r() * 2.4;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(2)}" fill="${r() < 0.15 ? '#FFE9C9' : r() < 0.15 ? '#BFF6FF' : '#FFFFFF'}" opacity="${((0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * sp + ph))) * (0.4 + r() * 0.6) * vis).toFixed(2)}"/>`; }
  for (let i = 0; i < 9 * density; i++) { const x = r() * 1920, y = r() * 520, k = (6 + r() * 7) * (0.7 + 0.3 * Math.sin(t * (1 + r() * 2) + i)) ;
    s += `<g opacity="${(0.85 * vis).toFixed(2)}"><path d="M${x} ${y - k} L${x + k * 0.18} ${y - k * 0.18} L${x + k} ${y} L${x + k * 0.18} ${y + k * 0.18} L${x} ${y + k} L${x - k * 0.18} ${y + k * 0.18} L${x - k} ${y} L${x - k * 0.18} ${y - k * 0.18}Z" fill="#FFF6E0"/><circle cx="${x}" cy="${y}" r="${k * 0.9}" fill="#FFF6E0" opacity="0.18"/></g>`; }
  return s;
}
function moon(x, y, r, t, vis = 1) {
  return `<g opacity="${vis}"><circle cx="${x}" cy="${y}" r="${r * 3.2}" fill="#FFF1D6" opacity="0.08"/><circle cx="${x}" cy="${y}" r="${r * 1.8}" fill="#FFF1D6" opacity="0.1"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFF1D6"/><circle cx="${x + r * 0.42}" cy="${y - r * 0.18}" r="${r * 0.92}" fill="#2A2560" opacity="0.88"/><circle cx="${x - r * 0.35}" cy="${y + r * 0.2}" r="${r * 0.12}" fill="#E8D8B8"/></g>`;
}

/* ---------- PREMIUM ATMOSPHERE KIT (v6) — gradients only, no per-frame blur, so it stays fast ---------- */
function clouds(t, o = {}) {   // soft layered cloud banks, under-lit by the crack
  const r = rng(o.seed ?? 7), y0 = o.y ?? 300, n = o.n ?? 12, sp = o.speed ?? 7, lit = o.lit ?? 1, op = o.op ?? 1; let s = '';
  for (let i = 0; i < n; i++) {
    const w = 240 + r() * 460, h = w * (0.2 + r() * 0.1), x = ((r() * 2900 + t * sp * (0.4 + r())) % 3000) - 540, y = y0 + (r() - 0.5) * (o.spread ?? 240);
    s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${w.toFixed(0)}" ry="${h.toFixed(0)}" fill="url(#cloudG)" opacity="${((0.45 + r() * 0.45) * op).toFixed(2)}"/>`;
    if (lit > 0) s += `<ellipse cx="${(x + w * 0.1).toFixed(0)}" cy="${(y + h * 0.42).toFixed(0)}" rx="${(w * 0.85).toFixed(0)}" ry="${(h * 0.5).toFixed(0)}" fill="url(#cloudLitG)" opacity="${((0.5 + r() * 0.5) * lit).toFixed(2)}"/>`;
  }
  return s;
}
function crackRays(t, vis = 1, len = 900) {   // faint light shafts falling from the crack
  if (vis <= 0.02) return ''; const pts = [[520, 170], [760, 330], [1100, 420], [1500, 500]]; let s = '';
  pts.forEach(([x, y], i) => { const w = 60 + i * 14, k = 0.55 + 0.45 * Math.sin(t * 0.9 + i * 1.7), sk = 140 + i * 30;
    s += `<path d="M${x - w / 2} ${y} L${x + w / 2} ${y} L${x + w * 2.4 + sk} ${y + len} L${x - w * 2.4 + sk} ${y + len}Z" fill="url(#rayG)" opacity="${(0.55 * k * vis).toFixed(2)}"/>`; });
  return s;
}
function horizonHaze(y = 520, h = 300, vis = 1) { return `<rect x="-600" y="${y}" width="3120" height="${h}" fill="url(#horizonG)" opacity="${vis}"/>`; }
function bokeh(t, n = 14, seed = 3, o = {}) {   // out-of-focus light motes drifting upward
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const z = 10 + r() * (o.max ?? 34), x = (r() * 2000 + Math.sin(t * 0.3 + i) * 30) % 2000 - 40, y = ((r() * 1200 - t * (6 + r() * 14)) % 1200 + 1200) % 1200 - 60;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${z.toFixed(0)}" fill="url(#bokehG)" opacity="${((0.35 + 0.35 * Math.sin(t * 1.3 + i * 2)) * (o.op ?? 1)).toFixed(2)}"/>`; }
  return s;
}
function flareStreak(x, y, w = 900, op = 0.6) {   // anamorphic lens flare
  return `<rect x="${x - w / 2}" y="${y - 3}" width="${w}" height="6" fill="url(#flareG)" opacity="${op}"/><rect x="${x - w * 0.3}" y="${y - 14}" width="${w * 0.6}" height="28" fill="url(#flareG)" opacity="${op * 0.25}"/><circle cx="${x}" cy="${y}" r="70" fill="url(#bokehG)" opacity="${op}"/>`;
}
function townSilhouette(y = 900, col = '#0C0A26', rim = PAL.coral, seed = 9, sc = 1) {   // distant skyline with lit windows + rim from the crack
  const r = rng(seed); let s = '', x = -300;
  while (x < 2220) { const w = (60 + r() * 140) * sc, h = (60 + r() * 220) * sc, roof = r() < 0.4;
    s += `<rect x="${x.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 400).toFixed(0)}" fill="${col}"/>` + (roof ? `<path d="M${x - 8} ${y - h} L${x + w / 2} ${y - h - 46} L${x + w + 8} ${y - h}Z" fill="${col}"/>` : '');
    s += `<rect x="${x.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(0)}" height="3" fill="${rim}" opacity="0.55"/>`;
    for (let k = 0; k < 4; k++) if (r() < 0.45) s += `<rect x="${(x + 10 * sc + r() * (w - 28 * sc)).toFixed(0)}" y="${(y - h + 20 * sc + r() * (h - 30 * sc)).toFixed(0)}" width="${(9 * sc).toFixed(1)}" height="${(12 * sc).toFixed(1)}" fill="#FFC94A" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
    x += w + r() * 20 * sc; }
  return s;
}
function grassFG(y = 1040, col = '#07061A', seed = 4) {   // foreground blades for depth
  const r = rng(seed); let d = `M-600 1480 L-600 ${y}`;
  for (let x = -600; x <= 2520; x += 14) { const h = 20 + r() * 50; d += ` L${x} ${y - h * (0.5 + 0.5 * r())} L${x + 7} ${y}`; }
  return `<path d="${d} L2520 1480Z" fill="${col}"/>`;
}

/* ---------- SKY + STREET ---------- */
const CRACK = 'M300 0 L520 170 L470 230 L760 330 L720 390 L1100 420 L1080 470 L1500 500 L1720 470';
function sky(o = {}) {
  const dawn = o.dawn ?? 0, t = o.t ?? 0, crack = o.crack ?? 1;
  const a = lerpColor('#0E0C2B', '#2B2A6B', dawn), b = lerpColor('#3A2F6B', '#C77A7A', dawn), c = lerpColor('#7A3A5A', '#F2B78A', dawn);
  let s = `<defs><linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="0.6" stop-color="${b}"/><stop offset="0.85" stop-color="${c}"/></linearGradient></defs><rect x="-400" y="-400" width="2720" height="1880" fill="url(#skyG)"/>`;
  s += starfield(t, 1 - dawn * 0.75, o.stars ?? 1);
  if (!o.noMoon) s += moon(1640, 170, 46, t, 1 - dawn * 0.5);
  if (o.clouds !== false) {
    const day = clamp((dawn - 0.5) / 0.5);
    s += horizonHaze(430, 420, (0.55 + 0.45 * crack) * (1 - day * 0.4));
    s += clouds(t, { y: 250, n: 10, seed: 7, lit: crack * (1 - day * 0.5), op: 1 - day * 0.55 });
    s += clouds(t * 0.6, { y: 520, n: 9, seed: 19, spread: 120, lit: crack * 0.8 * (1 - day * 0.5), op: 0.8 - day * 0.4 });
  }
  if (crack > 0) {
    if (o.clouds !== false) s += crackRays(t, crack * (o.rays ?? 1));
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
  // distant ridge with tree line (depth layer behind the houses)
  s += `<path d="M-600 620 C -200 560, 200 600, 600 570 C 1000 540, 1400 590, 1800 560 C 2100 540, 2400 580, 2520 570 L2520 760 L-600 760Z" fill="#231F57"/>`;
  { const r = rng(13); for (let i = 0; i < 34; i++) { const x = -500 + i * 90 + r() * 40, y = 590 + Math.sin(i * 0.7) * 20, h = 40 + r() * 50; s += `<path d="M${x} ${y} L${x + 18} ${y - h} L${x + 36} ${y}Z" fill="#1C1848"/><circle cx="${x + 18}" cy="${y - h * 0.6}" r="${14 + r() * 10}" fill="#1E1A4E"/>`; } }
  s += `<path d="M-200 650 C300 600 600 640 900 610 C1200 580 1500 630 2120 600 L2120 1300 L-200 1300Z" fill="#1B1845"/>`;
  s += houses(660, '#13113A', o.lit ?? 0.5, o.seed ?? 3);
  s += `<path d="M760 1300 L900 650 L1020 650 L1160 1300Z" fill="#221F52"/>`;
  for (let i = 0; i < 6; i++) { const k = i / 6; s += `<rect x="${957 - k * 6}" y="${670 + k * k * 400 + i * 14}" width="${6 + i * 3}" height="${14 + i * 12}" fill="${PAL.mustard}" opacity="0.6"/>`; }
  // pavement kerb + picket fences
  s += `<path d="M-600 760 L760 760 L700 1480 L-600 1480Z" fill="#2B2766" opacity="0.55"/><path d="M1160 760 L2520 760 L2520 1480 L1220 1480Z" fill="#2B2766" opacity="0.55"/><path d="M-600 762 H760 M1160 762 H2520" stroke="#3E3A88" stroke-width="6"/>`;
  for (let i = 0; i < 26; i++) { const x = -560 + i * 30; s += `<rect x="${x}" y="700" width="16" height="58" rx="3" fill="#2E2A70"/>`; }
  for (let i = 0; i < 26; i++) { const x = 1700 + i * 30; s += `<rect x="${x}" y="700" width="16" height="58" rx="3" fill="#2E2A70"/>`; }
  s += `<rect x="-560" y="716" width="790" height="8" fill="#2E2A70"/><rect x="1700" y="716" width="790" height="8" fill="#2E2A70"/>`;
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
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="url(#cardBgG)"/><ellipse cx="960" cy="560" rx="1100" ry="520" fill="url(#nebC)"/>`;
  for (let i = 0; i <= 12; i++) s += `<path d="M${160 + i * 133.3} 140 V980" stroke="#5FD8FF" stroke-width="1" opacity="0.08"/>`;
  for (let i = 0; i <= 6; i++) s += `<path d="M140 ${160 + i * 133.3} H1780" stroke="#5FD8FF" stroke-width="1" opacity="0.08"/>`;
  s += `<g opacity="0.5" transform="translate(0,6)">${worldMap(160, 160, 1600, 800, '#05040F', null)}</g>` + worldMap(160, 160, 1600, 800, '#332F78', null);
  { const sx = ((t * 0.25) % 1.4) * 2400 - 400; s += `<rect x="${sx}" y="100" width="160" height="900" fill="url(#flareG)" opacity="0.08"/>`; }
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
function cardBg(t, stars = 1, o = {}) {   // v6: nebula depth, light motes, a glowing town on the horizon
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="url(#cardBgG)"/>`;
  const dx = Math.sin(t * 0.12) * 40;
  s += `<ellipse cx="${520 + dx}" cy="300" rx="760" ry="420" fill="url(#nebA)"/><ellipse cx="${1460 - dx}" cy="380" rx="700" ry="380" fill="url(#nebB)"/><ellipse cx="${980 + dx * 0.5}" cy="820" rx="1100" ry="300" fill="url(#nebC)"/>`;
  s += starfield(t, stars, 1.1, 2400, 1200);
  if (o.town !== false) s += horizonHaze(700, 400, 0.9) + `<g opacity="0.95">${townSilhouette(1010, '#090720', PAL.coral, 11)}</g>`;
  s += bokeh(t, 12, 5, { op: 0.8 });
  return s;
}
function sunburst(cx, cy, t, n = 18, op = 0.07, col = '#FFC9A0') {
  let s = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + t * 0.05, b = a + Math.PI / n * 0.45, R = 1500;
    s += `<path d="M${cx} ${cy} L${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R} L${cx + Math.cos(b) * R} ${cy + Math.sin(b) * R}Z" fill="${col}" opacity="${op}"/>`; }
  return s;
}
function popWords(text, x, y, size, fill, lt, t0, o = {}) {   // each word scales in, left to right
  const words = text.split(' '), cw = size * 0.72, widths = words.map(w => w.length * cw), gap = size * 0.34;
  const total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1); let cx = x - total / 2, out = '';
  words.forEach((w, i) => { const k = ease.back(seg(lt, t0 + i * 0.09, t0 + i * 0.09 + 0.32)), mid = cx + widths[i] / 2;
    const dep = o.depth ?? Math.round(size / 14); let ex = '';
    for (let d = dep; d > 0; d -= 2) ex += T(0, size * 0.35 + d, w, size, d === dep ? '#05030F' : '#2A1638', { stroke: d === dep ? '#05030F' : '#1A0D26', sw: o.sw ?? 14, ls: 3 });
    out += `<g transform="translate(${mid},${y}) scale(${lerp(0.4, 1, k)})" opacity="${seg(lt, t0 + i * 0.09, t0 + i * 0.09 + 0.1)}">${ex}${T(0, size * 0.35, w, size, fill, { stroke: PAL.ink, sw: o.sw ?? 14, ls: 3, glow: o.glow })}</g>`; cx += widths[i] + gap; });
  return out;
}
function cardChapter(o) {   // "HOUR 02" chapter card with the 9-hour progress row
  const lt = o.lt, k = ease.back(seg(lt, 0.05, 0.45)), z = lerp(1.0, 1.05, seg(lt, 0, 3));
  let s = cardBg(lt) + contoursBg(lt, 960, 540, PAL.teal).replace(/opacity="/g, 'opacity="0.5*');
  s = s.replace(/opacity="0\.5\*([0-9.e-]+)"/g, (m, v) => `opacity="${(0.5 * parseFloat(v)).toFixed(3)}"`);
  s += `<g transform="translate(960,540) scale(${z}) translate(-960,-540)">`;
  s += `<g opacity="${0.09 * seg(lt, 0, 0.3)}">${T(960, 700, String(o.hour).padStart(2, '0'), 620, '#FFFFFF', { ls: 10 })}</g>`;
  s += `<g transform="translate(960,420) scale(${lerp(0.6, 1, k)})" opacity="${seg(lt, 0, 0.15)}"><rect x="-210" y="-74" width="420" height="128" rx="64" fill="url(#coralGrad)" stroke="${PAL.ink}" stroke-width="7"/>${T(0, 20, 'HOUR ' + String(o.hour).padStart(2, '0'), 76, PAL.ink, { ls: 6 })}</g>`;
  s += popWords(o.title.toUpperCase(), 960, 590, 64, 'url(#titleGrad)', lt, 0.25, { sw: 10 });
  for (let i = 0; i < 9; i++) { const done = i < o.hour - 1, cur = i === o.hour - 1, x = 960 + (i - 4) * 64; s += `<circle cx="${x}" cy="700" r="${cur ? 18 : 13}" fill="${done ? PAL.coral : cur ? PAL.mustard : 'none'}" stroke="${done || cur ? PAL.ink : PAL.cream}" stroke-width="${done || cur ? 4 : 3}" opacity="${done || cur ? 1 : 0.4}"/>${cur ? `<circle cx="${x}" cy="700" r="${24 + 10 * Math.sin(lt * 6)}" fill="none" stroke="${PAL.mustard}" stroke-width="3" opacity="0.6"/>` : ''}`; }
  s += T(960, 780, o.clock, 34, PAL.cream, { mono: true, op: 0.75 * seg(lt, 0.4, 0.7), weight: 700 });
  return s + '</g>';
}
function contoursBg(t, cx = 960, cy = 540, col = PAL.teal) { let s = ''; for (let i = 0; i < 10; i++) { const r = ((t * 0.15 + i / 10) % 1) * 1300; s += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.25}" ry="${r}" fill="none" stroke="${col}" stroke-width="1.6" opacity="${0.35 * (1 - r / 1300)}"/>`; } return s; }
function cardTitle(o) {
  const lt = o.lt, z = lerp(1.0, 1.06, seg(lt, 0, 6));
  let s = cardBg(lt) + sunburst(960, 560, lt, 20, 0.05 * seg(lt, 0.2, 1.0)) + `<ellipse cx="960" cy="560" rx="900" ry="300" fill="url(#glowCoral)" opacity="${0.35 * seg(lt, 0.4, 1.2)}"/>` + `<g transform="translate(960,540) scale(${z}) translate(-960,-540)">`;
  // glowing crack accent across the top of the card
  const L = 2200, cr = ease.inOut(seg(lt, 0, 0.9));
  s += `<g transform="translate(0,-120) scale(1,0.7)"><path d="${CRACK}" stroke="${PAL.coral}" stroke-width="44" fill="none" opacity="0.22" filter="url(#blur30)" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - cr)}"/><path d="${CRACK}" stroke="${PAL.coral}" stroke-width="7" fill="none" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - cr)}"/><path d="${CRACK}" stroke="#FFE3C9" stroke-width="2.5" fill="none" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - cr)}"/></g>`;
  s += `<g opacity="${seg(lt, 0.1, 0.4)}"><path d="M520 330 H640 M1280 330 H1400" stroke="${PAL.mustard}" stroke-width="3"/><circle cx="960" cy="290" r="9" fill="${PAL.coral}"/>${T(960, 341, 'THE LAST BROADCAST', 34, PAL.cream, { ls: 12, weight: 800, sw: 0 })}</g>`;
  s += popWords(o.lines[0], 960, 480, 118, 'url(#titleGrad)', lt, 0.35);
  s += popWords(o.lines[1], 960, 640, 168, 'url(#coralGrad)', lt, 0.75, { glow: true, sw: 16 });
  s += `<rect x="${960 - 300 * ease.out(seg(lt, 1.2, 1.7))}" y="712" width="${600 * ease.out(seg(lt, 1.2, 1.7))}" height="10" rx="5" fill="url(#mustGrad)"/>`;
  s += `<g opacity="${seg(lt, 1.4, 1.8)}"><rect x="790" y="770" width="340" height="56" rx="28" fill="#0B0A22" stroke="${PAL.mustard}" stroke-width="3"/>${T(960, 808, 'FORECAST No. ' + o.no, 26, PAL.mustard, { mono: true, weight: 700, ls: 6 })}</g>`;
  s += flareStreak(960, 290, 1100, 0.7 * seg(lt, 0.1, 0.5));
  { const sx = lerp(-200, 2200, ease.inOut(seg(lt, 1.0, 2.2))); s += `<g opacity="${0.8 * (seg(lt, 1.0, 1.2) - seg(lt, 2.0, 2.2))}">${flareStreak(sx, 717, 700, 0.9)}</g>`; }
  return s + '</g>';
}
function cardFact(o) {    // FIELD REPORT stat / quote card
  const lt = o.lt, k = ease.back(seg(lt, 0.1, 0.5));
  let s = cardBg(lt, 0.7) + `<g opacity="0.55">${contoursBg(lt)}</g>` + (o.bgInner || '');
  s += `<g opacity="${seg(lt, 0, 0.2)}"><rect x="60" y="126" width="250" height="46" rx="23" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="3"/>${T(185, 158, 'FIELD REPORT', 22, PAL.ink, { ls: 3, weight: 900 })}</g>`;
  const gfill = o.bigColor === PAL.mustard ? 'url(#mustGrad)' : o.bigColor === PAL.cream ? 'url(#titleGrad)' : (o.bigColor || 'url(#mustGrad)');
  if (o.big) s += `<rect x="460" y="${o.bigY - 170}" width="1000" height="260" fill="url(#glowMustard)"/><g transform="translate(960,${o.bigY}) scale(${lerp(0.7, 1, k)})">${T(0, 0, typeof o.big === 'function' ? o.big(lt) : o.big, o.bigSize || 170, gfill, { ls: 2, stroke: PAL.ink, sw: 12 })}</g>`;
  (o.lines || []).forEach((ln, i) => { s += T(960, (o.bigY || 300) + 80 + i * 60, ln, o.lineSize || 40, PAL.cream, { ls: 5, weight: 900, op: seg(lt, 0.4 + i * 0.25, 0.7 + i * 0.25) }); });
  if (o.source) s += T(960, o.sourceY ?? 870, 'SOURCE · ' + o.source.toUpperCase(), 20, PAL.cream, { ls: 3, weight: 800, op: 0.6 * seg(lt, 0.6, 1) });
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

/* =====================================================================
   v4 SCENE KIT — narration-matched sets & props
   ===================================================================== */
const groundLine = (y, col = '#1B1845') => `<path d="M-600 ${y} L2520 ${y} L2520 1480 L-600 1480Z" fill="${col}"/>`;
/* the tiny weather station on its hill, beaming the last signal */
function setStation(o = {}) {   // v6: the hero station on its hill — lit, layered, alive
  const t = o.t ?? 0;
  let s = sky({ t, crack: 1, dawn: 0.1 });
  s += `<g opacity="0.85">${townSilhouette(800, '#1C1845', PAL.coral, 21, 0.42)}</g>` + horizonHaze(620, 260, 0.7);
  // hill + path
  s += `<path d="M-600 960 C 100 800, 600 700, 960 690 C 1320 700, 1820 800, 2520 960 L2520 1480 L-600 1480Z" fill="url(#hillG)"/>`;
  s += `<path d="M-600 960 C 100 800, 600 700, 960 690 C 1320 700, 1820 800, 2520 960" stroke="${PAL.coral}" stroke-width="3" fill="none" opacity="0.35"/>`;
  s += `<path d="M930 720 C 900 820, 820 940, 700 1100 L860 1100 C 930 950, 980 830, 990 720Z" fill="#3A3480" opacity="0.6"/>`;
  // signal rings from the beacon (behind the tower)
  for (let i = 0; i < 5; i++) { const r = ((t * 0.6 + i / 5) % 1) * 760; s += `<circle cx="1100" cy="150" r="${r.toFixed(0)}" fill="none" stroke="${PAL.teal}" stroke-width="${(6 * (1 - r / 760)).toFixed(1)}" opacity="${(0.85 * (1 - r / 760)).toFixed(2)}"/><circle cx="1100" cy="150" r="${r.toFixed(0)}" fill="none" stroke="#7FF6F0" stroke-width="1.5" opacity="${(0.6 * (1 - r / 760)).toFixed(2)}"/>`; }
  // lattice tower
  let tw = `<path d="M1060 470 L1094 160 L1106 160 L1140 470" stroke="${PAL.ink}" stroke-width="9" fill="none" stroke-linejoin="round"/>`;
  for (let k = 0; k < 8; k++) { const y1 = 460 - k * 38, y2 = y1 - 38, w1 = 40 - k * 4.2, w2 = 40 - (k + 1) * 4.2; tw += `<path d="M${1100 - w1} ${y1} L${1100 + w2} ${y2} M${1100 + w1} ${y1} L${1100 - w2} ${y2} M${1100 - w2} ${y2} H${1100 + w2}" stroke="${PAL.ink}" stroke-width="4.5"/>`; }
  tw += `<rect x="1052" y="262" width="10" height="34" rx="3" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="3"/><rect x="1138" y="262" width="10" height="34" rx="3" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="3"/>`;
  const beat = 0.5 + 0.5 * Math.sin(t * 5);
  tw += `<circle cx="1100" cy="150" r="70" fill="url(#glowCoral)" opacity="${0.6 + 0.4 * beat}"/><circle cx="1100" cy="150" r="11" fill="#FF6A5C" stroke="${PAL.ink}" stroke-width="4"/><circle cx="1100" cy="150" r="5" fill="#FFE3D6" opacity="${beat}"/>`;
  tw += `<circle cx="1075" cy="310" r="6" fill="#FF6A5C" opacity="${1 - beat}"/><circle cx="1125" cy="310" r="6" fill="#FF6A5C" opacity="${1 - beat}"/>`;
  s += tw;
  // the station house
  s += `<ellipse cx="960" cy="728" rx="330" ry="26" fill="#000" opacity="0.35"/>`;
  s += `<rect x="760" y="520" width="400" height="205" fill="url(#wallG)" stroke="${PAL.ink}" stroke-width="7"/>`;
  for (let i = 1; i < 7; i++) s += `<rect x="764" y="${520 + i * 29}" width="392" height="3" fill="#000" opacity="0.16"/>`;
  s += `<path d="M732 524 L960 400 L1188 524Z" fill="#433D96" stroke="${PAL.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M960 400 L1188 524 L1100 524Z" fill="#000" opacity="0.18"/><path d="M745 518 L960 405" stroke="${PAL.coral}" stroke-width="4" opacity="0.6"/>`;
  // dish
  s += `<g transform="translate(830,452) rotate(-30)"><path d="M-34 0 A 34 18 0 0 0 34 0Z" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="5"/><path d="M0 0 L0 -26" stroke="${PAL.ink}" stroke-width="4"/><circle cx="0" cy="-28" r="5" fill="${PAL.ink}"/></g>`;
  // windows: warm interior + Vale silhouette at the desk
  const win = (x, sil) => `<rect x="${x - 20}" y="545" width="120" height="100" fill="url(#glowMustard)" opacity="0.8"/><rect x="${x}" y="565" width="80" height="62" rx="4" fill="url(#winG)" stroke="${PAL.ink}" stroke-width="5"/>${sil}<path d="M${x + 40} 565 V627 M${x} 596 H${x + 80}" stroke="${PAL.ink}" stroke-width="3.5"/>`;
  s += win(800, '') + win(1040, `<g opacity="0.75"><circle cx="1072" cy="592" r="10" fill="#3A2016"/><path d="M1058 627 C 1058 606, 1086 606, 1086 627Z" fill="#B23A30"/></g>`);
  s += `<rect x="925" y="600" width="70" height="125" rx="4" fill="#2A1C3E" stroke="${PAL.ink}" stroke-width="5"/><circle cx="982" cy="665" r="4" fill="${PAL.mustard}"/><path d="M905 590 h110" stroke="${PAL.ink}" stroke-width="6"/><circle cx="960" cy="584" r="7" fill="${PAL.mustard}"/><ellipse cx="960" cy="730" rx="120" ry="20" fill="url(#glowMustard)"/>`;
  // ON AIR sign + name plate
  const onA = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.1);
  s += `<rect x="895" y="470" width="130" height="40" rx="8" fill="#1A0710" stroke="${PAL.ink}" stroke-width="5"/><rect x="870" y="455" width="180" height="70" rx="18" fill="url(#glowCoral)" opacity="${onA}"/>${T(960, 499, 'ON AIR', 26, '#FF5A4F', { ls: 4, op: onA })}`;
  s += `<rect x="772" y="670" width="140" height="44" rx="6" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="4"/>${T(842, 689, 'THE LAST', 14, PAL.ink, { ls: 2 })}${T(842, 707, 'BROADCAST', 14, PAL.ink, { ls: 2 })}`;
  // fence + foreground
  for (let i = 0; i < 12; i++) { const x = 560 + i * 34 - (i > 5 ? -390 : 0); if (x > 735 && x < 1185) continue; s += `<rect x="${x}" y="${700 + Math.abs(x - 960) * 0.05}" width="10" height="38" rx="2" fill="#1A1648"/>`; }
  s += grassFG(1060, '#06051A', 8) + bokeh(t, 10, 13, { op: 0.7, max: 26 });
  return s;
}
function cellTower(o = {}) {   // v6: lit lattice mast over a glowing town
  const t = o.t ?? 0, k = o.fail ?? 0, sig = lerpColor(PAL.teal, PAL.rimRed, k);
  let s = sky({ t, crack: 1, dawn: 0.15 });
  s += `<g opacity="0.9">${townSilhouette(920, '#141133', PAL.coral, 31, 0.7)}</g>` + horizonHaze(700, 300, 0.7);
  s += `<path d="M-600 960 C 300 880, 700 860, 960 860 C 1220 860, 1620 880, 2520 960 L2520 1480 L-600 1480Z" fill="url(#hillG)"/>`;
  for (let i = 0; i < 4; i++) { const r = ((t * (1.2 - k) + i / 4) % 1) * 640 * (1 - k * 0.7); s += `<path d="M${960 - r} ${255 - r * 0.25} Q960 ${255 - r * 0.9} ${960 + r} ${255 - r * 0.25}" fill="none" stroke="${sig}" stroke-width="7" opacity="${((1 - r / 640) * (1 - k * 0.6)).toFixed(2)}"/><path d="M${960 - r} ${255 - r * 0.25} Q960 ${255 - r * 0.9} ${960 + r} ${255 - r * 0.25}" fill="none" stroke="#fff" stroke-width="2" opacity="${((1 - r / 640) * (1 - k * 0.6) * 0.6).toFixed(2)}"/>`; }
  let tw = `<path d="M890 880 L950 250 L970 250 L1030 880" stroke="${PAL.ink}" stroke-width="12" fill="none" stroke-linejoin="round"/>`;
  for (let j = 0; j < 12; j++) { const y1 = 870 - j * 52, y2 = y1 - 52, w1 = 70 - j * 5.3, w2 = 70 - (j + 1) * 5.3; tw += `<path d="M${960 - w1} ${y1} L${960 + w2} ${y2} M${960 + w1} ${y1} L${960 - w2} ${y2} M${960 - w2} ${y2} H${960 + w2}" stroke="${PAL.ink}" stroke-width="6"/>`; }
  [[905, 360], [1015, 360], [915, 470], [1005, 470]].forEach(([x, y]) => tw += `<rect x="${x - 9}" y="${y - 30}" width="18" height="60" rx="4" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="4"/>`);
  tw += `<rect x="925" y="236" width="70" height="34" rx="8" fill="${sig}" stroke="${PAL.ink}" stroke-width="6"/><circle cx="960" cy="230" r="90" fill="url(#glowCoral)" opacity="${0.4 + 0.4 * Math.sin(t * 5)}"/><circle cx="960" cy="205" r="9" fill="#FF6A5C" stroke="${PAL.ink}" stroke-width="3"/>`;
  [560, 700].forEach((y, i) => tw += `<circle cx="${960 - (70 - (870 - y) / 52 * 5.3) + 6}" cy="${y}" r="7" fill="#FF6A5C" opacity="${0.4 + 0.6 * ((Math.sin(t * 4 + i * 2) + 1) / 2)}"/><circle cx="${960 + (70 - (870 - y) / 52 * 5.3) - 6}" cy="${y}" r="7" fill="#FF6A5C" opacity="${0.4 + 0.6 * ((Math.cos(t * 4 + i * 2) + 1) / 2)}"/>`);
  s += tw;
  if (k > 0.5) s += `<g transform="translate(1320,380) rotate(${Math.sin(t * 20) * 4})"><rect x="-210" y="-60" width="420" height="84" rx="16" fill="#1A0710" stroke="${PAL.rimRed}" stroke-width="5"/><rect x="-260" y="-100" width="520" height="160" fill="url(#glowCoral)" opacity="0.6"/>${T(0, 0, 'NO SERVICE', 52, PAL.rimRed, { stroke: PAL.ink, sw: 6, ls: 4 })}</g>`;
  s += grassFG(1050, '#06051A', 12) + bokeh(t, 9, 17, { op: 0.6, max: 24 });
  return s;
}
/* front door, seen from the street: the door swings open on `open` 0..1 */
function frontDoor(o = {}) {
  const t = o.t ?? 0, op = o.open ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#2B2660"/>`;
  for (let i = 0; i < 18; i++) s += `<rect x="-600" y="${i * 70}" width="3120" height="4" fill="#000" opacity="0.12"/>`;   // siding
  s += `<rect x="700" y="160" width="520" height="760" fill="${PAL.ink}"/><rect x="730" y="190" width="460" height="730" fill="${lerpColor('#0E0C2B', '#FFD9A0', op * 0.85)}"/>`;
  s += `<g transform="translate(730,190) scale(${1 - op * 0.82},1)"><rect width="460" height="730" fill="#7A2E2A" stroke="${PAL.ink}" stroke-width="6"/><rect x="50" y="60" width="150" height="240" rx="6" fill="#64241F"/><rect x="260" y="60" width="150" height="240" rx="6" fill="#64241F"/><rect x="50" y="380" width="150" height="280" rx="6" fill="#64241F"/><rect x="260" y="380" width="150" height="280" rx="6" fill="#64241F"/><circle cx="410" cy="400" r="16" fill="${PAL.mustard}"/></g>`;
  s += `<rect x="640" y="920" width="640" height="40" fill="#3A3577" stroke="${PAL.ink}" stroke-width="5"/><rect x="560" y="960" width="800" height="40" fill="#2A2770" stroke="${PAL.ink}" stroke-width="5"/>`;
  s += `<ellipse cx="610" cy="300" rx="30" ry="40" fill="${PAL.mustard}"/><ellipse cx="610" cy="300" rx="160" ry="160" fill="url(#glowMustard)"/>`;
  return s;
}
function setObservatory(o = {}) {   // v6: dome on a ridge, pines, beam from the slit
  const t = o.t ?? 0;
  let s = sky({ t, crack: 1, dawn: 0.05 });
  s += `<path d="M-600 780 C 0 700, 500 640, 960 630 C 1420 640, 1920 700, 2520 780 L2520 1480 L-600 1480Z" fill="url(#hillG)"/>`;
  const pine = (x, y, h) => `<path d="M${x} ${y - h} L${x + h * 0.28} ${y - h * 0.45} L${x + h * 0.16} ${y - h * 0.45} L${x + h * 0.36} ${y} L${x - h * 0.36} ${y} L${x - h * 0.16} ${y - h * 0.45} L${x - h * 0.28} ${y - h * 0.45}Z" fill="#0B0925"/>`;
  [[260, 760, 210], [380, 740, 160], [1560, 740, 180], [1700, 770, 230], [1840, 780, 150], [120, 800, 150]].forEach(([x, y, h]) => s += pine(x, y, h));
  const beamA = -28 + Math.sin(t * 0.8) * 3;
  s += `<g transform="rotate(${beamA},960,500)"><path d="M945 500 L975 500 L1060 -400 L860 -400Z" fill="url(#rayG)" opacity="0.6"/></g>`;
  s += `<ellipse cx="960" cy="820" rx="420" ry="30" fill="#000" opacity="0.35"/>`;
  s += `<rect x="640" y="560" width="640" height="260" fill="#DAD3C2" stroke="${PAL.ink}" stroke-width="7"/><rect x="1100" y="560" width="180" height="260" fill="#000" opacity="0.15"/>`;
  s += `<path d="M620 560 A 340 300 0 0 1 1300 560Z" fill="#EFE9DA" stroke="${PAL.ink}" stroke-width="7"/><path d="M620 560 A 340 300 0 0 1 1300 560Z" fill="url(#sphereShade)" opacity="0.8"/><path d="M700 520 A 280 240 0 0 1 900 330" stroke="#fff" stroke-width="8" fill="none" opacity="0.5" stroke-linecap="round"/>`;
  s += `<path d="M900 290 L1020 290 L1060 560 L860 560Z" fill="#141236" stroke="${PAL.ink}" stroke-width="6"/><path d="M905 300 L1015 300 L1050 556 L870 556Z" fill="url(#glowMustard)" opacity="0.5"/>`;
  s += `<g transform="rotate(${beamA},960,520)"><rect x="940" y="250" width="44" height="300" rx="10" fill="#9EA4B8" stroke="${PAL.ink}" stroke-width="6"/><rect x="930" y="240" width="64" height="40" rx="8" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="6"/></g>`;
  for (let i = 0; i < 3; i++) s += `<rect x="${680 + i * 190}" y="620" width="130" height="110" fill="url(#glowMustard)" opacity="0.7"/><rect x="${700 + i * 190}" y="640" width="90" height="60" fill="url(#winG)" stroke="${PAL.ink}" stroke-width="5"/>`;
  s += grassFG(1070, '#06051A', 21) + bokeh(t, 10, 23, { op: 0.6, max: 24 });
  return s;
}
function dinoShape(x, y, s, flip = false, col = '#4A7A3A') {
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><path d="M0 0 C 20 -40, 70 -46, 100 -30 C 120 -60, 150 -70, 170 -60 C 180 -54, 176 -44, 160 -44 C 150 -30, 140 -20, 120 -10 L 110 20 L 96 20 L 96 0 L 50 4 L 46 22 L 32 22 L 32 2 C 10 4, -40 10, -70 0 C -40 -6, -20 -6, 0 0Z" fill="${col}" stroke="${PAL.ink}" stroke-width="5"/><circle cx="160" cy="-56" r="4" fill="${PAL.ink}"/></g>`;
}
function setDinos(o = {}) {
  const t = o.t ?? 0, look = o.look ?? 0;
  let s = `<defs><linearGradient id="dinoSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2A65A"/><stop offset="1" stop-color="#F6D7A0"/></linearGradient></defs><rect x="-600" y="-400" width="3120" height="1880" fill="url(#dinoSky)"/>`;
  s += `<path d="M1300 700 L1480 360 L1560 360 L1740 700Z" fill="#7A4A3A" stroke="${PAL.ink}" stroke-width="6"/><path d="M1480 360 q40 -${60 + 10 * Math.sin(t * 2)} 80 0" fill="#B0B0B0" opacity="0.8"/>`;
  s += `<path d="M-600 740 C 0 680, 800 720, 2520 690 L2520 1480 L-600 1480Z" fill="#6B9A4A"/>`;
  for (let i = 0; i < 6; i++) { const x = 100 + i * 330; s += `<path d="M${x} 740 q-30 -120 -90 -150 M${x} 740 q30 -110 100 -140 M${x} 740 q0 -130 10 -190" stroke="#3E6A2E" stroke-width="14" fill="none" stroke-linecap="round"/>`; }
  const step = Math.sin(t * 4) * 4;
  s += dinoShape(420 + (t * 30) % 300, 860 + step, 1.6) + dinoShape(1100 - (t * 20) % 200, 840 - step, 1.2, true, '#5A8A4A') + dinoShape(1600, 880, 2.2, true, '#3E6A2E');
  if (look) s += `<g opacity="${look}">${T(560, 600, '!', 90, PAL.ink)}${T(1060, 580, '?', 80, PAL.ink)}</g>`;
  return s;
}
function setBeach(o = {}) {
  const t = o.t ?? 0;
  let s = sky({ t, crack: 1, dawn: 0.7 });
  s += `<rect x="-600" y="620" width="3120" height="300" fill="#2A5E8A"/>`;
  for (let i = 0; i < 6; i++) { const y = 640 + i * 45, ph = t * 1.2 + i; s += `<path d="M-600 ${y + Math.sin(ph) * 6} Q -100 ${y - 12 + Math.sin(ph + 1) * 6} 400 ${y + Math.sin(ph + 2) * 6} T 1400 ${y} T 2520 ${y}" stroke="#9ED8F0" stroke-width="4" fill="none" opacity="0.5"/>`; }
  const tide = Math.sin(t * 0.9) * 40;
  s += `<path d="M-600 ${900 + tide} C 0 ${880 + tide}, 900 ${920 + tide}, 2520 ${890 + tide} L2520 1480 L-600 1480Z" fill="#F2D7A0"/><path d="M-600 ${900 + tide} C 0 ${880 + tide}, 900 ${920 + tide}, 2520 ${890 + tide}" stroke="#fff" stroke-width="10" fill="none" opacity="0.7"/>`;
  return s;
}
function birdsBranch(o = {}) {
  const t = o.t ?? 0;
  let s = sky({ t, crack: 1, dawn: 0.6 });
  s += `<path d="M-200 640 C 400 600, 900 660, 1500 600 L 2200 560" stroke="#5A3A22" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M700 640 q60 -80 160 -90 M1200 620 q-40 -90 -130 -110" stroke="#5A3A22" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  [[620, 600, PAL.coral], [960, 610, PAL.mustard], [1300, 590, PAL.teal]].forEach(([x, y, col], i) => {
    const sing = Math.sin(t * 6 + i * 2) > 0.2, hop = Math.abs(Math.sin(t * 3 + i)) * 8;
    s += `<g transform="translate(${x},${y - hop})"><ellipse cx="0" cy="-40" rx="56" ry="46" fill="${col}" stroke="${PAL.ink}" stroke-width="6"/><circle cx="-16" cy="-52" r="7" fill="${PAL.ink}"/><circle cx="18" cy="-52" r="7" fill="${PAL.ink}"/>
      <path d="M-8 -36 L0 ${sing ? -20 : -28} L8 -36Z" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="4"/><path d="M40 -40 q30 6 40 26" stroke="${PAL.ink}" stroke-width="6" fill="none"/></g>`;
    if (sing) s += T(x + 60, y - 120 - ((t * 40 + i * 30) % 60), '♪', 48, PAL.cream, { stroke: PAL.ink, sw: 6 });
  });
  return s;
}
function earthSpace(o = {}) {   // v6: lit planet with atmosphere, clouds, city lights, nebula
  const t = o.t ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#04030D"/>`;
  s += `<ellipse cx="420" cy="260" rx="700" ry="380" fill="url(#nebA)"/><ellipse cx="1560" cy="820" rx="760" ry="380" fill="url(#nebB)"/><ellipse cx="1500" cy="220" rx="520" ry="260" fill="url(#nebC)"/>`;
  s += starfield(t, 1, 1.2, 2400, 1300);
  s += `<circle cx="960" cy="560" r="420" fill="url(#glowTeal)" opacity="0.55"/><circle cx="960" cy="560" r="330" fill="url(#atmoG)"/>`;
  s += `<defs><clipPath id="earthC"><circle cx="960" cy="560" r="300"/></clipPath></defs><circle cx="960" cy="560" r="300" fill="#1F5F94"/>`;
  s += `<g clip-path="url(#earthC)"><g transform="translate(${-((t * 40) % 1000)},0)">${worldMap(460, 300, 1000, 500, '#5E9447', null)}${worldMap(1460, 300, 1000, 500, '#5E9447', null)}</g>`;
  { const r = rng(8); s += `<g transform="translate(${-((t * 55) % 1000)},0)">`; for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 16; i++) { const x = 600 + rep * 1000 + r() * 1000, y = 280 + r() * 560; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(40 + r() * 90).toFixed(0)}" ry="${(8 + r() * 14).toFixed(0)}" fill="#FFFFFF" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`; } s += '</g>'; }
  { const r = rng(12); for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 290, x = 960 + Math.cos(a) * d, y = 560 + Math.sin(a) * d; if (x + y * 0.4 < 1450) continue; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + r() * 2).toFixed(1)}" fill="#FFD27A" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`; } }
  s += `<circle cx="960" cy="560" r="300" fill="url(#sphereShade)"/></g><circle cx="960" cy="560" r="300" fill="none" stroke="#9FEAFF" stroke-width="3" opacity="0.6"/><circle cx="960" cy="560" r="300" fill="none" stroke="${PAL.ink}" stroke-width="6" opacity="0.6"/>`;
  s += flareStreak(340, 180, 900, 0.55) + `<circle cx="340" cy="180" r="160" fill="url(#bokehG)" opacity="0.5"/>`;
  s += `<path d="M560 330 L760 420 L720 470 L980 520 L1280 470 L1360 520" stroke="${PAL.coral}" stroke-width="8" fill="none" opacity="0.9"/><path d="M560 330 L760 420 L720 470 L980 520 L1280 470 L1360 520" stroke="${PAL.coral}" stroke-width="40" fill="none" opacity="0.25" filter="url(#blur14)"/><path d="M560 330 L760 420 L720 470 L980 520 L1280 470 L1360 520" stroke="#FFE3C9" stroke-width="2.5" fill="none"/>`;
  return s;
}
function hospitalRoom(o = {}) {
  const t = o.t ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#DCE6E2"/><rect x="-600" y="760" width="3120" height="700" fill="#9FB6B0"/>`;
  s += `<rect x="1180" y="180" width="460" height="360" fill="#2A2770" stroke="${PAL.ink}" stroke-width="8"/><path d="M1180 360 h460 M1410 180 v360" stroke="${PAL.ink}" stroke-width="6"/>${sky ? `<g opacity="0.0"></g>` : ''}`;
  s += `<path d="M1190 300 L1320 340 L1300 370 L1420 390" stroke="${PAL.coral}" stroke-width="5" fill="none"/>`;
  s += `<rect x="380" y="640" width="640" height="140" rx="16" fill="#F3F6F5" stroke="${PAL.ink}" stroke-width="6"/><rect x="380" y="560" width="40" height="300" fill="#C8CDDA" stroke="${PAL.ink}" stroke-width="5"/>`;
  s += `<ellipse cx="470" cy="610" rx="70" ry="38" fill="#fff" stroke="${PAL.ink}" stroke-width="5"/><circle cx="480" cy="585" r="46" fill="${SKIN.a}" stroke="${PAL.ink}" stroke-width="5"/><path d="M466 584 q6 4 12 0 M490 584 q6 4 12 0" stroke="${PAL.ink}" stroke-width="4" fill="none"/><path d="M470 604 q10 4 20 0" stroke="${PAL.ink}" stroke-width="3" fill="none"/>`;
  s += `<path d="M420 640 C 600 600, 900 610, 1020 650 L1020 760 L420 760Z" fill="#9ED8D6" stroke="${PAL.ink}" stroke-width="6"/>`;
  s += `<rect x="160" y="420" width="10" height="260" fill="#9EA4B8"/><rect x="120" y="400" width="90" height="70" rx="8" fill="#1B1845" stroke="${PAL.ink}" stroke-width="5"/><path d="M130 440 l14 0 l6 -14 l10 26 l8 -12 l22 0" stroke="${PAL.teal}" stroke-width="4" fill="none" transform="translate(${-((t * 30) % 20)},0)"/>`;
  return s;
}
function registerScene(o = {}) {
  const t = o.t ?? 0, glitch = o.glitch ?? 0;
  let s = setShop({ t, empty: 0.5 });
  s += `<rect x="560" y="560" width="800" height="420" rx="20" fill="#3A3577" stroke="${PAL.ink}" stroke-width="8"/><rect x="700" y="300" width="520" height="270" rx="16" fill="${PAL.ink}"/><rect x="730" y="330" width="460" height="210" rx="10" fill="#0E2A1E"/>`;
  const amt = glitch > 0 ? (Math.floor(t * 30) % 2 ? '$9,999,999' : '$0.00') : '$0.00';
  s += T(960, 470, glitch > 0.5 ? 'FREE' : amt, 86, '#7CFFB0', { mono: true, weight: 700 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s += `<rect x="${640 + i * 70}" y="${640 + j * 70}" width="54" height="54" rx="8" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/>`;
  s += `<rect x="1000" y="860" width="300" height="80" rx="10" fill="#2A2770" stroke="${PAL.ink}" stroke-width="5"/>`;
  return s;
}
function tableTop(o = {}) {
  const t = o.t ?? 0, k = o.down ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#2A1E3A"/><rect x="-600" y="600" width="3120" height="900" fill="#7A4A2C"/>`;
  for (let i = 0; i < 8; i++) s += `<rect x="-600" y="${620 + i * 60}" width="3120" height="3" fill="#000" opacity="0.15"/>`;
  const y = lerp(260, 700, ease.inOut(k)), rot = lerp(-10, 0, k);
  s += `<ellipse cx="960" cy="${740}" rx="${lerp(60, 230, k)}" ry="${lerp(10, 30, k)}" fill="#000" opacity="${0.15 + 0.3 * k}"/>`;
  s += `<g transform="translate(960,${y}) rotate(${rot}) scale(1,${lerp(1, 0.42, k)})"><rect x="-150" y="-280" width="300" height="560" rx="38" fill="${PAL.ink}"/><rect x="-130" y="-255" width="260" height="510" rx="24" fill="${lerpColor('#3A6A9A', '#0B0A22', k)}"/>${k < 0.95 ? T(0, 0, '47', 90, PAL.coral, { op: 1 - k }) : ''}</g>`;
  if (k < 0.9) s += `<path d="M${1060} ${y - 240} C 1200 ${y - 300}, 1400 ${y - 360}, 1600 -100" stroke="${PAL.cream}" stroke-width="120" fill="none" stroke-linecap="round" opacity="${1 - k}"/><circle cx="1060" cy="${y - 220}" r="62" fill="${SKIN.b}" stroke="${PAL.ink}" stroke-width="6" opacity="${1 - k}"/>`;
  return s;
}
function pourScene(o = {}) {
  const t = o.t ?? 0, k = o.fill ?? 0;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#2B2660"/><rect x="-600" y="760" width="3120" height="700" fill="#5A3A22"/>`;
  s += `<g transform="translate(760,380) rotate(38)"><path d="M-160 -40 C -180 -200, 180 -200, 160 -40 C 150 60, -150 60, -160 -40Z" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="8"/><path d="M150 -80 C 240 -100, 260 -170, 300 -200" stroke="${PAL.ink}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M150 -80 C 240 -100, 260 -170, 300 -200" stroke="${PAL.teal}" stroke-width="16" fill="none" stroke-linecap="round"/></g>`;
  s += `<path d="M1010 330 C 1030 420, 1040 560, 1045 ${700 - k * 40}" stroke="#B5651D" stroke-width="${14 + Math.sin(t * 20) * 2}" fill="none" opacity="0.9"/>`;
  s += `<path d="M940 640 h220 l-20 160 h-180Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="8"/><rect x="950" y="${790 - k * 140}" width="200" height="${k * 140}" fill="#B5651D" opacity="0.85"/><path d="M1160 670 q60 10 40 70 q-14 30 -46 26" stroke="${PAL.ink}" stroke-width="10" fill="none"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M${1000 + i * 40} ${600 - ((t * 40 + i * 20) % 60)} q12 -20 0 -40 q-12 -20 0 -40" stroke="#fff" stroke-width="5" fill="none" opacity="0.5"/>`;
  return s;
}
/* 2×2 split screen of faces lit by phones (uses person() pool) */
function phoneGrid(o = {}) {
  const t = o.t ?? 0, lt = o.lt ?? 9;
  let s = `<rect x="-600" y="-400" width="3120" height="1880" fill="#05040F"/>`;
  [[0, 0, 2], [1, 0, 7], [0, 1, 11], [1, 1, 4]].forEach(([cx, cy, pi], k) => {
    const x = cx * 960, y = cy * 540, on = lt > k * 0.15, id = 'pg' + k;
    s += `<defs><clipPath id="${id}"><rect x="${x + 6}" y="${y + 6}" width="948" height="528"/></clipPath></defs><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="960" height="540" fill="${['#1B1845', '#2A1E3A', '#1E2A4A', '#2B2660'][k]}"/>`;
    s += place(x + 480, y + 690, 1.5, person(pi, { expression: on ? ['shocked', 'terrified', 'shocked', 'sad'][k] : 'neutral', pose: 'idle', look: [0, 0.5], t: t + k, seed: k }));
    if (on) s += `<ellipse cx="${x + 480}" cy="${y + 290}" rx="260" ry="200" fill="#9ED8F0" opacity="${0.14 + 0.06 * Math.sin(t * 9 + k)}"/><g transform="translate(${x + 640},${y + 400}) rotate(-12)"><rect x="-50" y="-90" width="100" height="180" rx="16" fill="${PAL.ink}"/><rect x="-42" y="-80" width="84" height="160" rx="10" fill="${PAL.coral}" opacity="${0.6 + 0.4 * Math.sin(t * 10 + k)}"/></g>`;
    s += `</g>`;
  });
  return s;
}
