/* S11 — TONIGHT: the last turtle, the Milky Way, Earth alone */
const LAYERS = {
  mayaHold: c => place(1000, 1000, 1.25, MAYA({ t: c.t, pose: PF_pose('YOU', { R: PF_arm('YOU', 1, [60, -170], 26, 'open', -90) }), ...PF({ expr: [[0, 'happy']], look: [[0, [0.4, 0.5]]] }, c.t, 7), hold: `<g transform="translate(6,-14)">${hatchling(0, 0, 1.3, c.t, 1)}</g>` })),
  mayaWalk: c => { const x = 700 + c.lt * 110, on = seg(c.lt, 0.15, 0.2); return place(x, 1010, 1.15, MAYA({ t: c.t, walk: c.lt * 6, pose: PF_pose('YOU', { R: PF_arm('YOU', 1, [110, -130], 22, 'fist', 50), L: PF_arm('YOU', -1, [-30, -170], 22, 'open', -90) }), expression: 'happy', look: [0.7, 0.6], hold: PROP.torch(on, '#FF3B30'), holdRot: 70 }))
    + torchBeam(x + 150, 860, 70, 260, on, '#FF5A4F', 50) + hatchling(x + 200 + c.lt * 40, 1000, 1.1, c.t, 1); },
  mayaTiny: c => place(1060, 880, 0.42, MAYA({ t: c.t, pose: 'idle', look: [0, -0.8], expression: 'awe' })) + torchBeam(1070, 820, 80, 70, 0.8, '#FF5A4F', 16),
  mayaUp: c => place(980, 1400, 3.1, MAYA({ t: c.t, ...PF({ expr: [[0, 'awe']], look: [[0, [0.1, -0.9]]], noBlink: false, lids: [[0, 0]], headTilt: [[0, -6]] }, c.t, 7) })) + lightPool(1100, 1080, 380, 200, '#FF5A4F', 0.35),
  earthFinal: c => `<g transform="translate(960,540) scale(${1.6 - 0.9 * ease.inOut(seg(c.lt, 0, c.d))}) translate(-960,-540)">${earthAlone(c.lt, 260, { cityLights: true })}</g>`,
  endBoard: c => earthAlone(c.lt + 4, 170, { x: 1500, y: 560 }) + txt(150, 300, 'WHAT WOULD YOU', 70, PAL.cream, { ls: 2, op: ease.out(seg(c.lt, 0.3, 0.9)) }) + txt(150, 380, 'MISS MOST?', 70, PAL.mustard, { ls: 2, op: ease.out(seg(c.lt, 0.5, 1.1)) }),
};
LAYERS.endScreen = c => earthAlone(c.lt + 8, 120, { x: 960, y: 200 }) + `<g opacity="${ease.out(seg(c.lt, 0.2, 0.8))}">` +
  `<rect x="150" y="390" width="780" height="440" rx="24" fill="none" stroke="${PAL.mustard}" stroke-width="5" stroke-dasharray="18 12" opacity="0.5"/>` + txt(540, 360, 'WHAT IF THE SUN DISAPPEARED?', 34, PAL.mustard, { anchor: 'middle', ls: 3 }) +
  `<circle cx="1420" cy="610" r="170" fill="none" stroke="${PAL.cream}" stroke-width="5" stroke-dasharray="18 12" opacity="0.5"/>` + txt(1420, 360, 'SUBSCRIBE', 34, PAL.cream, { anchor: 'middle', ls: 6 }) + `</g>`;
