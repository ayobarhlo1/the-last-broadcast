// Thumbnails for No. 01 — tools/thumb.js renders every entry of THUMBS at 1280×720
const W2 = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>${s}<rect width="1920" height="1080" fill="url(#vig)"/><rect width="1920" height="1080" fill="url(#grade)" style="mix-blend-mode:soft-light" opacity="0.3"/></svg>`;
const THUMBS = {
  // A — the face + the crack (highest-CTR formula: big emotional face, 2 words)
  'thumb-A-face': () => {
    let w = sky({ t: 1.3, crack: 1, dawn: 0.05, stars: 1.3 }) + streetNear({ t: 1.3, lit: 0.8 });
    w += place(600, 1560, 3.4, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0.5, -0.6], t: 0.42, rimLightColor: '#FF7A5C', marker: false }));
    let s = cam(w, { x: 960, y: 540, z: 1 });
    s += g(marker({ state: 'panic', icon: 'crack', label: '9 HRS LEFT', t: 0.42 }), 'translate(640,170) scale(2.2)');
    s += `<g transform="translate(1440,560) rotate(-4)">${T(0, 0, 'TODAY.', 210, 'url(#coralGrad)', { glow: true, stroke: PAL.ink, sw: 20, ls: 4 })}${T(0, 160, 'THE END?', 120, 'url(#titleGrad)', { stroke: PAL.ink, sw: 16, ls: 4 })}</g>`;
    return W2(s);
  },
  // B — the countdown over everyone on the roof
  'thumb-B-countdown': () => {
    let w = sky({ t: 2, crack: 1, dawn: 0.15, stars: 1.4 }) + rooftopNear({ t: 2 });
    w += crowd([[300, 905, 1.4, 1, { expression: 'awe', look: [0, -0.95], t: 2 }], [620, 905, 1.45, 3, { expression: 'terrified', look: [0, -0.95], t: 2 }], [1300, 905, 1.35, 5, { expression: 'shocked', look: [0, -0.95], t: 2 }], [1620, 905, 1.4, 7, { expression: 'awe', look: [0, -0.95], t: 2 }]]);
    w += place(960, 920, 1.75, YOU({ expression: 'terrified', look: [0, -0.95], t: 2, rimLightColor: '#FF7A5C', marker: false }));
    let s = cam(w, { x: 960, y: 540, z: 1 });
    s += `<rect x="0" y="0" width="1920" height="330" fill="${PAL.deep}" opacity="0.6"/>${T(960, 230, '08:59:59', 220, PAL.coral, { mono: true, weight: 700, glow: true, stroke: PAL.ink, sw: 14, ls: 6 })}${T(960, 300, 'UNTIL THE END OF THE WORLD', 40, PAL.cream, { ls: 12, weight: 900, stroke: PAL.ink, sw: 8 })}`;
    return W2(s);
  },
  // C — the forecast: Vale + ENDING on the strip
  'thumb-C-forecast': () => {
    let w = setStudio({ storm: 1, t: 1, screen: 'signal' }) + place(1300, 900, 1.75, VALE({ expression: 'shocked', pose: 'handsOnHead', t: 1, marker: false, rimLightColor: '#FF7A5C' })) + place(1820, 790, 1.35, GUST({ expression: 'terrified', angle: 180, flutter: 0.8, t: 1 }));
    let s = cam(w, { x: 1150, y: 520, z: 1.12 });
    s += `<g transform="translate(560,470) rotate(-5)">${T(0, 0, '100% CHANCE OF', 70, 'url(#titleGrad)', { stroke: PAL.ink, sw: 12, ls: 3 })}${T(0, 190, 'ENDING', 220, 'url(#coralGrad)', { glow: true, stroke: PAL.ink, sw: 20, ls: 6 })}</g>`;
    return W2(s);
  },
};

const teapot = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40 -10 C -46 -50, 46 -50, 40 -10 C 36 10, -36 10, -40 -10Z" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="5"/><path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.ink}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.teal}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-44" rx="20" ry="6" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><path d="M70 -70 q8 -14 0 -26 q-8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" opacity="0.6"/></g>`;
/* ---------- niche-style variants (our cast, their layout language) ---------- */
const rich = (x, y, parts, size, o = {}) => `<g transform="translate(${x},${y}) rotate(${o.rot || 0})"><text text-anchor="${o.anchor || 'middle'}" font-family="Nunito" font-weight="900" font-size="${size}" letter-spacing="${o.ls ?? 1}" stroke="#0A0814" stroke-width="${o.sw ?? 22}" paint-order="stroke" stroke-linejoin="round">${parts.map(([t, c]) => `<tspan fill="${c}">${esc(t)}</tspan>`).join('')}</text></g>`;
const burst = (x, y, r, n, col, a0 = -60, a1 = 60) => { let s = ''; for (let i = 0; i < n; i++) { const a = (a0 + (a1 - a0) * i / Math.max(1, n - 1)) * Math.PI / 180; s += `<path d="M${x + Math.cos(a) * r} ${y + Math.sin(a) * r} L${x + Math.cos(a) * (r + 60)} ${y + Math.sin(a) * (r + 60)}" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="M${x + Math.cos(a) * r} ${y + Math.sin(a) * r} L${x + Math.cos(a) * (r + 60)} ${y + Math.sin(a) * (r + 60)}" stroke="#0A0814" stroke-width="26" stroke-linecap="round" opacity="0.0"/>`; } return s; };
const neon = (d, col = '#FF3DF0') => `<path d="${d}" stroke="${col}" stroke-width="46" fill="none" opacity="0.35" filter="url(#blur14)" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const arrowLab = (txt, x, y, tx, ty, col = '#FFD23F') => `<path d="M${x} ${y + 30} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}" stroke="#0A0814" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M${x} ${y + 30} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}" stroke="${PAL.rimRed}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M${tx - 22} ${ty - 30} L${tx} ${ty} L${tx + 26} ${ty - 22}" stroke="#0A0814" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${tx - 22} ${ty - 30} L${tx} ${ty} L${tx + 26} ${ty - 22}" stroke="${PAL.rimRed}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + rich(x, y, [[txt, col]], 92, { sw: 20 });

Object.assign(THUMBS, {
  // 1 — NEON DIALOGUE (dark, neon line, huge worried face, lowercase dialogue)
  'thumb-1-neon-dialogue': () => {
    let w = sky({ t: 3, crack: 1, dawn: 0.0, stars: 1.2 }) + rooftopNear({ t: 3 });
    w += `<rect x="-600" y="-400" width="3120" height="1880" fill="#7A1FA0" opacity="0.22" style="mix-blend-mode:screen"/>`;
    w += place(1430, 1030, 1.9, HALE({ expression: 'smug', pose: 'carry', look: [-0.6, 0], t: 1, marker: false, rimLightColor: '#FF3DF0' })) + teapot(1440, 820, 1.4, 30);
    w += place(520, 1700, 3.6, YOU({ expression: 'terrified', pose: 'idle', look: [0.6, -0.2], t: 0.4, rimLightColor: '#FF3DF0', marker: false }));
    let s = cam(w, { x: 960, y: 540, z: 1 });
    s += neon('M620 470 C 820 300, 1050 260, 1400 200');
    s += rich(960, 150, [['we have ', '#FFFFFF'], ['9 hours..', '#FFD23F']], 128, { sw: 24 });
    return W2(s);
  },
  // 2 — BRIGHT REACTION (saturated, emotion marks, speech bubble)
  'thumb-2-bright-reaction': () => {
    let w = sky({ t: 2, crack: 1, dawn: 0.95, stars: 0, noMoon: true }) + streetNear({ t: 2, lit: 1 });
    w += `<rect x="-600" y="-400" width="3120" height="1880" fill="#FFB347" opacity="0.18" style="mix-blend-mode:screen"/>`;
    w += place(560, 1520, 3.1, YOU({ expression: 'shocked', pose: 'pointing', look: [0.7, -0.4], t: 0.5, marker: false, rimLightColor: '#FFD23F' }));
    w += place(1440, 1180, 2.6, PIP({ expression: 'joyful', pose: 'handsOnHead', look: [-0.4, -0.2], t: 1, bounce: 0.2, marker: false }));
    let s = cam(w, { x: 960, y: 540, z: 1 });
    s += burst(640, 420, 230, 4, '#FFD23F', -150, -40) + burst(1440, 420, 210, 4, '#FF4D8D', -140, -40);
    s += `<g transform="translate(1400,230) rotate(5) scale(0.92)"><path d="M-310 -90 Q-320 -150 -250 -150 L250 -150 Q320 -150 310 -90 L300 40 Q300 90 240 90 L-60 90 L-120 150 L-110 90 L-250 90 Q-310 90 -305 40Z" fill="#fff" stroke="#0A0814" stroke-width="12"/>${rich(0, 10, [['IS SCHOOL', '#0A0814']], 66, { sw: 0 })}${rich(0, 76, [['CANCELLED?!', '#FF3D5E']], 66, { sw: 0 })}</g>`;
    return W2(s);
  },
  // 3 — LABELS + BEFORE/AFTER (HOUR 1 → HOUR 9, "YOU" arrows)
  'thumb-3-hour1-hour9': () => {
    const left = cam(sky({ t: 1, crack: 1, dawn: 0.05 }) + streetNear({ t: 1, lit: 0.8 }) + `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.rimRed}" opacity="0.18"/>` + crowd([[300, 1000, 1.3, 0, { expression: 'terrified', pose: 'handsOnHead', t: 1 }], [1500, 1000, 1.3, 2, { expression: 'terrified', pose: 'handsOnHead', t: 1 }]]) + place(960, 1120, 2.4, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0, -0.9], t: 0.4, rimLightColor: PAL.rimRed, marker: false })), { x: 960, y: 540, z: 1 });
    const right = cam(sky({ t: 2, crack: 1, dawn: 0.2 }) + rooftopNear({ t: 2 }) + crowd([[420, 1000, 1.4, 1, { expression: 'awe', look: [0, -0.95], t: 2 }], [1500, 1000, 1.4, 4, { expression: 'joyful', pose: 'wave', t: 2 }]]) + place(960, 1060, 2.2, YOU({ expression: 'awe', look: [0, -0.95], t: 2, rimLightColor: '#FF7A5C', marker: false })), { x: 960, y: 540, z: 1 });
    let s = `<defs><clipPath id="hL"><rect x="0" y="0" width="960" height="1080"/></clipPath><clipPath id="hR"><rect x="960" y="0" width="960" height="1080"/></clipPath></defs>`;
    s += `<g clip-path="url(#hL)"><g transform="translate(-480,0)">${left}</g></g><g clip-path="url(#hR)"><g transform="translate(480,0)">${right}</g></g>`;
    s += `<rect x="948" y="0" width="24" height="1080" fill="#0A0814"/>`;
    s += rich(460, 150, [['HOUR 1', '#FFFFFF']], 120) + rich(1460, 150, [['HOUR 9', '#FFD23F']], 120);
    s += `<g transform="translate(960,130)"><path d="M-80 0 H60 M30 -40 L80 0 L30 40" stroke="#0A0814" stroke-width="40" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-80 0 H60 M30 -40 L80 0 L30 40" stroke="#FFD23F" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    s += arrowLab('YOU', 170, 330, 330, 470) + arrowLab('YOU', 1720, 360, 1580, 500);
    return W2(s);
  },
  // 4 — CURIOSITY SPLIT (clear left, blurred right with "?")
  'thumb-4-curiosity-split': () => {
    const left = cam(sky({ t: 1, crack: 1, dawn: 0.05 }) + streetNear({ t: 1, lit: 0.8 }) + place(900, 1500, 3.2, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0.3, -0.9], t: 0.4, rimLightColor: PAL.rimRed, marker: false })), { x: 960, y: 540, z: 1 });
    const right = cam(sky({ t: 2, crack: 1, dawn: 0.3 }) + rooftopNear({ t: 2 }) + crowd([[700, 1000, 1.6, 1, { expression: 'joyful', t: 2 }], [1150, 1040, 1.9, 0, { expression: 'tearsHappy', t: 2 }], [1500, 1000, 1.6, 4, { expression: 'joyful', pose: 'wave', t: 2 }]]), { x: 960, y: 540, z: 1 });
    let s = `<defs><clipPath id="dL"><path d="M0 0 H1080 L860 1080 H0Z"/></clipPath><clipPath id="dR"><path d="M1080 0 H1920 V1080 H860Z"/></clipPath></defs>`;
    s += `<g clip-path="url(#dL)"><g transform="translate(-220,0)">${left}</g></g>`;
    s += `<g clip-path="url(#dR)"><g filter="url(#blur14)" transform="translate(300,0)">${right}</g><rect x="0" y="0" width="1920" height="1080" fill="#FF4D8D" opacity="0.12"/></g>`;
    s += `<path d="M1080 0 L860 1080" stroke="#fff" stroke-width="18"/><path d="M1080 0 L860 1080" stroke="#0A0814" stroke-width="6"/>`;
    [[1400, 380, 280], [1700, 250, 140], [1240, 760, 120], [1760, 760, 170]].forEach(([x, y, z], i) => s += rich(x, y, [['?', i ? '#FF6FB0' : '#FFFFFF']], z, { sw: 18, rot: i % 2 ? 12 : -8 }));
    for (let i = 0; i < 5; i++) { const x = 1200 + i * 150, y = 200 + (i % 2) * 520; s += `<path d="M${x} ${y + 20} C ${x - 40} ${y - 10}, ${x - 30} ${y - 50}, ${x} ${y - 30} C ${x + 30} ${y - 50}, ${x + 40} ${y - 10}, ${x} ${y + 20}Z" fill="#FF4D8D" stroke="#0A0814" stroke-width="6"/>`; }
    s += rich(300, 1010, [['HOUR 1', '#FFFFFF']], 130, { rot: -4, sw: 24 }) + rich(1520, 1010, [['HOUR 9', '#FFD23F']], 130, { rot: -4, sw: 24 });
    return W2(s);
  },
});

/* ---------- 5 — UPGRADED HERO: YOU panics in front, VALE points at the red alert screen ---------- */
const doomSky = () => `<defs><radialGradient id="doomG" cx="0.55" cy="-0.05" r="0.9"><stop offset="0" stop-color="#FFB15A" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FF5A2B" stop-opacity="0.6"/><stop offset="0.75" stop-color="#8A1530" stop-opacity="0.25"/><stop offset="1" stop-color="#2A0A20" stop-opacity="0"/></radialGradient><linearGradient id="alertScr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF4A3A"/><stop offset="1" stop-color="#9A0F22"/></linearGradient><radialGradient id="redPool" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF3B30" stop-opacity="0.55"/><stop offset="1" stop-color="#FF3B30" stop-opacity="0"/></radialGradient></defs>
<rect x="-600" y="-400" width="3120" height="1880" fill="#FF6A2B" opacity="0.30" style="mix-blend-mode:multiply"/>
<rect x="-600" y="-400" width="3120" height="1500" fill="url(#doomG)" style="mix-blend-mode:screen"/>`;
const meteor = (x, y, len, ang = 62) => { const a = ang * Math.PI / 180, x2 = x - Math.cos(a) * len, y2 = y - Math.sin(a) * len; return `<path d="M${x2} ${y2} L${x} ${y}" stroke="#FF8A3A" stroke-width="34" opacity="0.35" filter="url(#blur14)" stroke-linecap="round"/><path d="M${x2} ${y2} L${x} ${y}" stroke="#FFC46B" stroke-width="9" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="13" fill="#FFF3D6"/><circle cx="${x}" cy="${y}" r="40" fill="#FF7A2B" opacity="0.5" filter="url(#blur14)"/>`; };
const embers = (n, seed = 5) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const x = r() * 1920, y = 120 + r() * 900, z = 3 + r() * 7; s += `<circle cx="${x}" cy="${y}" r="${z * 2.6}" fill="#FF7A2B" opacity="0.35" filter="url(#blur14)"/><circle cx="${x}" cy="${y}" r="${z * 0.6}" fill="#FFD9A0"/>`; } return s; };
const alertScreen = (x, y, w, h) => `<g transform="translate(${x},${y})">
  <rect x="-60" y="-60" width="${w + 120}" height="${h + 120}" fill="#FF3B30" opacity="0.45" filter="url(#blur30)"/>
  <rect x="-22" y="-22" width="${w + 44}" height="${h + 44}" rx="14" fill="#0A0814"/>
  <rect x="0" y="0" width="${w}" height="${h}" rx="6" fill="url(#alertScr)"/>
  ${worldMap(20, 70, w - 40, h - 120, '#FFB3A8', 'none')}
  <path d="M${w * 0.25} ${h * 0.1} L${w * 0.42} ${h * 0.45} L${w * 0.34} ${h * 0.55} L${w * 0.55} ${h * 0.95}" stroke="#FFF1D6" stroke-width="7" fill="none" stroke-linejoin="bevel"/>
  <rect x="0" y="0" width="${w}" height="64" fill="#0A0814" opacity="0.55"/>
  <path d="M34 50 L56 12 L78 50Z" fill="${PAL.mustard}" stroke="#0A0814" stroke-width="4" stroke-linejoin="round"/><text x="56" y="45" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="28" fill="#0A0814">!</text>
  ${T(w / 2 + 40, 45, 'EMERGENCY ALERT', 31, '#FFF1D6', { ls: 4 })}
  ${[...Array(9)].map((_, i) => `<rect x="0" y="${70 + i * ((h - 70) / 9)}" width="${w}" height="3" fill="#000" opacity="0.18"/>`).join('')}
  <rect x="0" y="${h - 56}" width="${w}" height="56" fill="#0A0814" opacity="0.6"/>${T(w - 24, h - 14, 'T-09:00:00', 34, PAL.mustard, { ls: 4, anchor: 'end', mono: true, weight: 700 })}
</g>`;
const sweatSet = (pts) => pts.map(([x, y, s]) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 q22 36 0 54 q-22 -18 0 -54Z" fill="#9EE6FF" stroke="#0A0814" stroke-width="6" stroke-linejoin="round"/><path d="M-4 22 q-4 10 2 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('');
const countdownBadge = (x, y, label, t = 0.42) => `<g transform="translate(${x},${y})">
  ${g(marker({ state: 'panic', icon: 'clock', t }), 'translate(0,10) scale(2.5)')}
  <rect x="90" y="-62" width="${label.length * 46 + 70}" height="120" rx="60" fill="#FF3B30" opacity="0.55" filter="url(#blur14)"/>
  <rect x="90" y="-56" width="${label.length * 46 + 70}" height="108" rx="54" fill="#E0202E" stroke="#0A0814" stroke-width="10"/>
  <rect x="104" y="-46" width="${label.length * 46 + 42}" height="34" rx="17" fill="#fff" opacity="0.18"/>
  ${T(90 + (label.length * 46 + 70) / 2, 26, label, 78, '#FFFFFF', { stroke: '#0A0814', sw: 8, ls: 3 })}
</g>`;
function heroWorld(t) {
  let w = sky({ t, crack: 1, dawn: 0.25, stars: 0.6, noMoon: true }) + streetNear({ t, lit: 0.9 });
  w += alertScreen(1420, 250, 440, 300);
  w += `<ellipse cx="1640" cy="760" rx="520" ry="120" fill="url(#redPool)"/>`;
  w += crowd([[230, 800, 0.85, 2, { expression: 'terrified', pose: 'runA', walk: 1, t, look: [-1, 0] }], [1780, 820, 0.85, 5, { expression: 'terrified', pose: 'handsOnHead', t, look: [0, -0.9] }], [960, 790, 0.8, 6, { expression: 'shocked', pose: 'runB', walk: 2, t, look: [1, 0] }]], { far: true });
  w += meteor(560, 300, 420) + meteor(1180, 150, 300, 58) + meteor(300, 90, 200, 66);
  w += place(1210, 990, 1.55, VALE({ expression: 'terrified', pose: 'pointing', look: [-0.7, -0.8], t: 1.1, marker: false, rimLightColor: PAL.rimCyan, rimSide: -1 }), true);
  w += place(520, 1700, 3.5, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0.55, -0.75], t: 0.42, rimLightColor: PAL.rimRed, marker: false }));
  w += doomSky() + embers(26);
  return w;
}
Object.assign(THUMBS, {
  'thumb-5-hero-happening': () => {
    let s = cam(heroWorld(1.3), { x: 960, y: 540, z: 1 });
    s += sweatSet([[965, 415, 1.58], [1015, 585, 1.05], [105, 420, 1.28]]);
    s += rich(70, 150, [["IT'S ACTUALLY", '#FFFFFF']], 112, { anchor: 'start', rot: -4, sw: 24 }) + rich(90, 280, [['HAPPENING..', '#FFD23F']], 136, { anchor: 'start', rot: -4, sw: 26 });
    s += countdownBadge(1300, 110, '9 HRS LEFT');
    return W2(s);
  },
  'thumb-6-hero-9hours': () => {
    let s = cam(heroWorld(1.6), { x: 960, y: 540, z: 1 });
    s += sweatSet([[965, 415, 1.58], [1015, 585, 1.05], [105, 420, 1.28]]);
    s += rich(70, 190, [['9 HOURS ', '#FFD23F'], ['LEFT?!', '#FFFFFF']], 126, { anchor: 'start', rot: -5, sw: 26 });
    s += countdownBadge(1360, 110, '08:59:59', 1.6);
    return W2(s);
  },
});
