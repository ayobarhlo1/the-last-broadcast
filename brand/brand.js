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
  s += `<path d="M1010 860 H1110 M1450 860 H1550" stroke="#FFC94A" stroke-width="5" stroke-linecap="round"/>` + T(1280, 875, 'WHAT IF...', 44, '#FFC94A', { ls: 14, weight: 900 });
  s += flareStreak(1280, 540, 1400, 0.55);
  return s;
})());
const BRAND = {
  'avatar-A-smug': { w: 800, h: 800, svg: () => avatar('smug', [0.35, -0.1], '#FF7A5C') },
  'avatar-B-curious': { w: 800, h: 800, svg: () => avatar('shocked', [0.2, -0.5], PAL.rimCyan) },
  'banner': { w: 2560, h: 1440, svg: banner },
};
