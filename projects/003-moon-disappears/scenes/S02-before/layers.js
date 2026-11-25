/* S02 — 8:52 PM: the city under a full Moon; meet everyone, each doing their thing */
const ROSA_FRY = t => ({ head: [0, 4, 6], L: [[-60, -262], [-70, -200], [-20, -170], 'fist', 0], R: [[60, -262], [104, -224 + Math.sin(t * 5) * 10], [150, -250 + Math.sin(t * 5) * 18], 'fist', -30], legs: 'contra' });
const LAYERS = {
  stamp852: c => stamp(c.lt, '8:52 PM', 'A CITY BY THE SEA', { hold: 4.2 }),
  strollWide: c => strollers(c, 14, 8, 1000, 0.55),
  streetPeople: c => { let s = pavementFG(1010); const r = rng(3); for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, x = (i < 3 ? 360 : 1500) + (r() - 0.5) * 200 + dir * 40 * c.lt, y = 1060 + (i % 3) * 40;
    s += place(x, y, 0.95, person(i * 3 + 1, { t: c.t + i, walk: c.lt * 6 * dir, pose: i % 3 ? 'phone' : 'idle', seed: i }), dir < 0); } return s; },
  rosaFry: c => place(1300, 990, 1.25, ROSA({ t: c.t, pose: ROSA_FRY(c.t), ...PF({ expr: [[0, 'happy']], look: [[0, [0.4, 0.6]], [2.2, [-0.3, 0.2]], [3.2, [0.4, 0.6]]] }, c.t, 2), hold: PROP.spatula(), holdRot: -10 })),
  rosaBack: c => place(1560, 990, 1.05, ROSA({ t: c.t, pose: ROSA_FRY(c.t), expression: 'neutral', look: [0.6, 0.6], hold: PROP.spatula() })),
  daughterSneak: c => { const x = 1180 - c.lt * 75; return place(x, 1000, 1.25, DAUGHTER({ t: c.t, walk: c.lt * 6, bounce: 0.05, ...PF({ expr: [[0, 'smug']], look: [[0, [0.7, 0]], [1.4, [0.8, -0.1]], [2.6, [-0.4, 0]]] }, c.t, 5), hold: `<rect x="-20" y="-34" width="40" height="52" rx="4" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="4"/>`, holdSide: 'L' }), true); },
  tomasJetty: c => place(1660, 930, 0.95, TOMAS({ t: c.t, ...PF({ expr: [[0, 'neutral'], [3, 'happy']], look: [[0, [0.8, 0.3]], [2.5, [0.5, 0.6]]], nod: [[0, 0], [3.2, 6], [3.6, 0]] }, c.t, 3) }), true),
  tomasMCU: c => place(980, 1180, 2.3, TOMAS({ t: c.t, pose: PF_pose('HALE', { R: PF_arm('HALE', 1, [30, -140], 30, 'fist', -60) }), ...PF({ expr: [[0, 'neutral'], [0.8, 'happy']], look: [[0, [0.2, 0.9]], [1.2, [-0.6, 0.1]]], nod: [[1.2, 0], [1.5, 8], [1.9, 0]] }, c.t, 3),
    hold: `<rect x="-30" y="-16" width="60" height="36" rx="8" fill="${PAL.mustard}" stroke="${PAL.ink}" stroke-width="4"/><circle cx="0" cy="2" r="12" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="3"/>` })),
  mayaPatrol: c => { const w = W3(c, 300, 85, 6.5); return place(w.x + 220, 1000, 1.15, MAYA({ t: c.t, walk: w.walk, pose: PF_pose('YOU', { R: PF_arm('YOU', 1, [120, -150], 22, 'fist', 40) }), ...PF({ expr: [[0, 'neutral'], [2.5, 'happy']], look: [[0, [0.5, 0.7]], [2, [0.9, 0.5]]] }, c.t, 7), hold: PROP.torch(1, '#FF5A4F'), holdRot: 60 }))
    + torchBeam(w.x + 220 + 150, 830, 65, 300, 0.7, '#FF7A6A', 46)
    + place(w.x - 40, 1010, 1.05, person(6, { t: c.t + 2, walk: w.walk + 1, pose: 'phone', seed: 2 })) + place(w.x - 260, 1020, 1.0, person(8, { t: c.t + 4, walk: w.walk + 2, seed: 4 })); },
  busStopProp: c => busStop(250, 1080, 1.1),
  busCrowd: c => { let s = pavementFG(990); [[560, 1080, 0], [1380, 1090, 9], [1620, 1070, 11]].forEach(([x, y, i]) => s += place(x, y, 1.25, person(i, { t: c.t + i, pose: 'phone', look: [0.3, 0.5], seed: i }))); return s; },
  youPhone: c => { const isYou = seg(c.lt, c.w('L12', 13) - 0.1, c.w('L12', 13) + 0.3);
    return place(1000, 1100, 1.55, YOU({ t: c.t, pose: 'phone', ...PF({ expr: [[0, 'neutral'], [c.w('L12', 13), 'happy']], look: [[0, [0.4, 0.5]], [c.w('L12', 13), [0, 0]]] }, c.t, 1), marker: isYou > 0 ? { state: 'calm', label: 'YOU', t: c.t } : false, squash: take(c.lt, c.w('L12', 13), 0.6) })) + place(1000, 1100, 1.55, `<g transform="translate(76,-262)">${PROP.phone(1)}</g>`); },
  lookDown: c => { let s = ''; for (let i = 0; i < 5; i++) s += place(200 + i * 380, 1330 + (i % 2) * 50, 1.45, person(i * 2 + 1, { t: c.t + i, pose: 'phone', look: [0, 0.8], seed: i })); return s; },
  moonUp: c => MOON03.moon(1180, 300, 150 + c.lt * 4, 1, c.t),
};
/* v3 */
LAYERS.stamp852v3 = c => stamp(c.lt, '8:52 PM', '8 MINUTES LEFT', { hold: 3.4 });
LAYERS.daughterGame = c => place(960, 1330, 3.0, DAUGHTER({ t: c.t, bounce: 0.2 * Math.abs(Math.sin(c.t * 6)), pose: PF_pose('PIP', { R: PF_arm('PIP', 1, [30, -130], 20, 'fist', -90), L: PF_arm('PIP', -1, [-30, -130], 20, 'fist', -90) }), expression: 'joyful', look: [0, 0.7], hold: `<g transform="translate(-30,-10)">${PROP.phone(1)}</g>` }));
LAYERS.tomasOTS = c => place(560, 1500, 3.4, TOMAS({ t: c.t, expression: 'neutral', look: [1, 0], pose: 'idle' }), true);
LAYERS.tideHigh = c => tidePost(c.lt, 0.92, { moon: true });
LAYERS.party = c => banner(c.t) + partyTable(960, 1010, 1.1, c.t, 1) + partyCrowd(c, 99);
LAYERS.spaceBoth = c => `<g transform="translate(960,540) scale(${1 + 0.12 * seg(c.lt, 0, c.d)}) translate(-960,-540)">${spaceMoon(c.lt, 99, { orbit: true })}</g>`;
