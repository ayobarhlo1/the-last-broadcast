/* S06 — NIGHT 3: lost in the dark */
const LAYERS = {
  stampN3b: c => stamp(c.lt, 'NIGHT 3', 'THE BEACH', { hold: 3.2 }),
  nestHatch: c => { const o = seg(c.lt, 0.3, 1.6); let s = nest(960, 900, 3.2, o, c.t); for (let i = 0; i < 4; i++) { const k = seg(c.lt, 1.0 + i * 0.5, 1.8 + i * 0.5); if (k > 0) s += hatchling(900 + i * 50 - k * 60, 830 - k * 20 + i * 8, 2.4 * (0.5 + 0.5 * k), c.t + i, i % 2 ? 1 : -1); } return s; },
  toMoonSea: c => { let s = ''; for (let i = 0; i < 9; i++) s += hatchling(700 + i * 80 + (i % 3) * 20, 1040 - c.lt * 30 - (i % 3) * 30, 1.4, c.t + i, 1).replace('scale(1.4,1.4)', 'scale(1.4,1.4) rotate(-60)'); return s; },
  toCity: c => { let s = ''; for (let i = 0; i < 9; i++) { const turn = seg(c.lt, 0.2 + i * 0.12, 0.8 + i * 0.12); s += hatchling(900 + i * 60 - c.lt * 40 * turn, 1000 + (i % 3) * 30, 1.4, c.t + i, turn > 0.5 ? -1 : 1); } return s; },
  crawlLow: c => { let s = ''; for (let i = 0; i < 6; i++) s += hatchling(1500 - c.lt * 90 - i * 160, 960 + (i % 2) * 40, 3.6 - (i % 2) * 0.6, c.t + i, -1); return s; },
  mayaRun: c => { const ph = c.t * 11, x = 300 + c.lt * 230, pick = seg(c.lt, 2.2, 2.6);
    return place(x, 1010, 1.25, MAYA({ t: c.t, walk: ph, swing: false, pose: pick > 0.5 ? PF_pose('YOU', { R: PF_arm('YOU', 1, [110, -60], 20, 'open', 90) }) : poseMix(YOU_POSES.runA, YOU_POSES.runB, 0.5 + 0.5 * Math.sin(ph)), expression: 'determined', look: [0.9, 0.6], lean: pick > 0.5 ? 14 : 8, hold: PROP.bucket(Math.floor(seg(c.lt, 2.6, 4) * 4)), holdSide: 'L' })); },
  mayaCarry: c => { const x = 820 + c.lt * 40; return place(x, 1000, 1.2, MAYA({ t: c.t, walk: c.lt * 5, pose: PF_pose('YOU', { L: PF_arm('YOU', -1, [-60, -130], 22, 'fist', 0) }), expression: 'happy', look: [0.4, -0.2], hold: PROP.bucket(4), holdSide: 'L' }), false) + (c.lt > 1.5 ? hatchling(x + 260 + (c.lt - 1.5) * 50, 860, 1, c.t, 1) : ''); },
  earthNight: c => earthAlone(c.lt, 280 + c.lt * 4, { cityLights: true }),
  reef: c => coralReef(c.t, 0),
  beetleDune: c => beetle(1100 - c.lt * 40, 940, 2.2, c.t),
  mayaLonely: c => place(1200, 870, 0.55, MAYA({ t: c.t, expression: 'sad', look: [0.2, 0.6], hold: PROP.bucket(0), holdSide: 'L' })),
};
