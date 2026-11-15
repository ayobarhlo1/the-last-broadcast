// Channel art for Story Voltage — profile picture (800×800) + YouTube banner (2560×1440).
// Render: node tools/brand.js brand
const boltPin = (x, y, s = 1, t = 0.4) => `<g transform="translate(${x},${y}) scale(${s})">
  ${[0, 1, 2].map(i => { const p = ((t * 0.9) + i / 3) % 1; return `<circle cx="0" cy="-12" r="${30 + p * 50}" fill="none" stroke="#FFD23F" stroke-width="${5 * (1 - p)}" opacity="${0.8 * (1 - p)}"/>`; }).join('')}
  <circle cx="0" cy="-12" r="46" fill="#FFD23F" opacity="0.25" filter="url(#mglow)"/>
  <path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="0" cy="-12" r="17" fill="#FFF6E0" stroke="${PAL.ink}" stroke-width="3.5"/>
  <path d="M3 -27 L-8 -10 L-1 -10 L-4 3 L8 -15 L1 -15 Z" fill="#FFC21A" stroke="${PAL.ink}" stroke-width="2.4" stroke-linejoin="round"/>
</g>`;
const SVG = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${DEFS}</defs>${body}</svg>`;
const avatar = (expr, look, ring) => SVG(800, 800, (() => {
  let s = `<rect width="800" height="800" fill="url(#cardBgG)"/><ellipse cx="250" cy="200" rx="420" ry="300" fill="url(#nebA)"/><ellipse cx="620" cy="640" rx="420" ry="280" fill="url(#nebB)"/>`;
  s += `<g transform="scale(0.42)">${starfield(1.2, 1, 1.4, 1920, 1920)}</g>` + bokeh(2, 6, 9, { op: 0.6, max: 26 }).replace(/cx="(\d+)"/g, (m, v) => `cx="${v % 800}"`).replace(/cy="(-?\d+)"/g, (m, v) => `cy="${((v % 800) + 800) % 800}"`);
  // glowing halo behind the head (Hypo Room-style outline glow)
  s += `<circle cx="400" cy="420" r="280" fill="url(#glowCoral)" opacity="0.55"/><circle cx="400" cy="410" r="240" fill="none" stroke="${ring}" stroke-width="10" opacity="0.9"/><circle cx="400" cy="410" r="240" fill="none" stroke="${ring}" stroke-width="34" opacity="0.18"/>`;
  s += place(400, 1010, 2.0, YOU({ expression: expr, pose: 'idle', look, t: 0.3, rimLightColor: ring, marker: false }));
  s += boltPin(400, 112, 1.45, 0.35);
  return s;
})());
const banner = () => SVG(2560, 1440, (() => {
  let s = `<g transform="scale(1.3334)">${cardBg(1.5, 1.1)}</g>`;
  // crack across the visible band
  s += `<g transform="translate(0,380) scale(1.45,0.5)"><path d="${CRACK}" stroke="${PAL.coral}" stroke-width="60" fill="none" opacity="0.3" filter="url(#blur30)"/><path d="${CRACK}" stroke="${PAL.coral}" stroke-width="10" fill="none" stroke-linejoin="bevel"/><path d="${CRACK}" stroke="#FFE3C9" stroke-width="3.5" fill="none"/></g>`;
  s += sunburst(1280, 720, 2, 22, 0.045) + `<ellipse cx="1280" cy="720" rx="900" ry="260" fill="url(#glowCoral)" opacity="0.35"/>`;
  // desktop-only extras (outside the mobile safe area): Pip + Mr. Hale
  s += place(300, 1010, 1.45, PIP({ expression: 'awe', pose: 'wave', look: [0.6, -0.4], bounce: 0, t: 1, marker: false, rimLightColor: PAL.rimCyan }));
  s += place(2270, 1060, 1.5, HALE({ expression: 'happy', pose: 'wave', look: [-0.6, 0], t: 1, marker: false, rimLightColor: PAL.rimCyan }), true);
  // the hosts inside the safe area
  s += place(665, 1105, 1.5, YOU({ expression: 'smug', pose: 'pointing', look: [0.7, -0.2], t: 0.6, rimLightColor: '#FF7A5C', marker: false }));
  s += boltPin(665, 430, 1.2, 0.6);
  s += place(1850, 1170, 1.4, VALE({ expression: 'happy', pose: 'present', look: [-0.5, 0], t: 1, marker: false, rimLightColor: PAL.rimCyan }), true);
  // title
  s += popWords('STORY', 1280, 600, 118, 'url(#titleGrad)', 5, 0, { sw: 16, depth: 10 });
  s += popWords('VOLTAGE', 1280, 735, 140, 'url(#coralGrad)', 5, 0, { sw: 18, glow: true, depth: 12 });
  // SUBSCRIBE NOW button with a bell
  s += `<g transform="translate(1280,862)"><rect x="-300" y="-46" width="600" height="92" rx="46" fill="#FF2D3A" opacity="0.5" filter="url(#blur14)"/>
    <rect x="-290" y="-42" width="580" height="84" rx="42" fill="#E8202E" stroke="${PAL.ink}" stroke-width="7"/><rect x="-274" y="-34" width="548" height="26" rx="13" fill="#fff" opacity="0.16"/>
    <g transform="translate(-228,2) rotate(-12)"><path d="M0 -24 C -15 -24, -19 -10, -19 2 L -24 12 H24 L19 2 C 19 -10, 15 -24, 0 -24Z" fill="#fff" stroke="${PAL.ink}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="0" cy="17" r="5.5" fill="#fff" stroke="${PAL.ink}" stroke-width="3"/><path d="M-30 -18 q-7 9 0 18 M30 -18 q7 9 0 18" stroke="#FFD23F" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    ${T(32, 15, 'SUBSCRIBE NOW', 42, '#FFFFFF', { ls: 4, stroke: PAL.ink, sw: 6 })}</g>`;
  s += flareStreak(1280, 540, 1400, 0.55);
  return s;
})());
const BRAND = {
  'avatar-A-smug': { w: 800, h: 800, svg: () => avatar('smug', [0.35, -0.1], '#FF7A5C') },
  'avatar-B-curious': { w: 800, h: 800, svg: () => avatar('shocked', [0.2, -0.5], PAL.rimCyan) },
  'banner': { w: 2560, h: 1440, svg: banner },
};

/* ---------- cast lineup + transparent cut-outs ---------- */
const castLineup = () => SVG(1920, 1080, (() => {
  let s = `<g transform="scale(1)">${cardBg(2, 1)}</g>` + sunburst(960, 560, 3, 22, 0.04);
  s += `<ellipse cx="960" cy="1000" rx="1000" ry="60" fill="#000" opacity="0.35"/>`;
  const L = (x, nm, role, col) => `<g transform="translate(${x},1010)"><rect x="-130" y="-30" width="260" height="62" rx="31" fill="#0B0A22" stroke="${col}" stroke-width="4"/>${T(0, 12, nm, 32, col, { ls: 4 })}</g>${T(x, 1064, role, 18, PAL.cream, { ls: 5, weight: 800, op: 0.75 })}`;
  s += place(290, 930, 1.45, PIP({ expression: 'joyful', pose: 'wave', look: [0.4, 0], bounce: 0, t: 1, marker: false, rimLightColor: PAL.rimCyan }));
  s += place(740, 935, 1.6, YOU({ expression: 'smug', pose: 'idle', look: [0.3, 0], t: 0.6, rimLightColor: '#FF7A5C', marker: { state: 'calm', t: 0.6 } }));
  s += place(1220, 935, 1.5, VALE({ expression: 'happy', pose: 'present', look: [-0.3, 0], t: 1, marker: false, rimLightColor: PAL.rimCyan }), true);
  s += place(1610, 935, 1.55, HALE({ expression: 'happy', pose: 'carry', look: [-0.5, 0], t: 1, marker: false, rimLightColor: PAL.rimCyan }), true) + teapotK(1580, 760, 1.2);
  s += L(290, 'PIP', 'THE KID', '#3FE0D0') + L(740, 'YOU', 'THE VIEWER', '#FF7A5C') + L(1220, 'VALE', 'THE HOST', '#FF9A8A') + L(1610, 'MR. HALE', 'THE NEIGHBOUR', '#FFC94A');
  s += popWords('MEET THE CAST', 960, 120, 92, 'url(#titleGrad)', 5, 0, { sw: 14, depth: 8 });
  s += flareStreak(960, 205, 900, 0.5);
  return s;
})());
const teapotK = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-40 -10 C -46 -50, 46 -50, 40 -10 C 36 10, -36 10, -40 -10Z" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="5"/><path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.ink}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M38 -24 C 60 -30, 62 -50, 70 -56" stroke="${PAL.teal}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-44" rx="20" ry="6" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/></g>`;
const cut = (fn) => ({ w: 900, h: 1200, transparent: true, svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200" width="900" height="1200"><defs>${DEFS}</defs>${fn()}</svg>` });
Object.assign(BRAND, {
  'cast-lineup': { w: 1920, h: 1080, svg: castLineup },
  'cutout-YOU': cut(() => place(450, 1150, 2.3, YOU({ expression: 'smug', pose: 'shrug', look: [0.2, 0], t: 0.6, marker: false }))),
  'cutout-VALE': cut(() => place(450, 1150, 2.15, VALE({ expression: 'happy', pose: 'present', look: [0.2, 0], t: 1, marker: false }))),
  'cutout-HALE': cut(() => place(450, 1150, 2.7, HALE({ expression: 'happy', pose: 'wave', look: [0.2, 0], t: 1, marker: false }))),
  'cutout-PIP': cut(() => place(450, 1150, 3.0, PIP({ expression: 'joyful', pose: 'wave', look: [0.2, 0], bounce: 0, t: 1, marker: false }))),
});
