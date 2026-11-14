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
