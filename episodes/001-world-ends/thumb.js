// Thumbnail for No. 01 — rendered with tools/thumb.js (1920×1080, export downscaled to 1280×720)
function THUMB() {
  let w = setStreet({ t: 1.3, crack: 1, dawn: 0.05, lit: 0.7 });
  w += `<rect x="-600" y="-400" width="3120" height="1880" fill="${PAL.deep}" opacity="0.25"/>`;
  w += place(640, 1500, 3.3, YOU({ expression: 'panicked', pose: 'handsOnHead', look: [0.5, -0.6], t: 0.42, rimLightColor: '#FF7A5C', marker: false }));
  let s = cam(w, { x: 960, y: 540, z: 1 });
  s += g(marker({ state: 'panic', icon: 'crack', label: '9 HRS LEFT', t: 0.42 }), 'translate(700,200) scale(2.2)');
  s += `<g transform="translate(1440,620) rotate(-4)">${T(0, 0, 'TODAY.', 190, PAL.coral, { glow: true, stroke: PAL.ink, sw: 18, ls: 4 })}${T(0, 150, 'THE END?', 110, PAL.cream, { stroke: PAL.ink, sw: 16, ls: 4 })}</g>`;
  s += `<rect width="1920" height="1080" fill="url(#vig)"/>` ;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><defs>${DEFS}</defs>${s}</svg>`;
}
