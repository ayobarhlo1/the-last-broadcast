/* S05 — 6:00 AM: the tide that stopped */
const LAYERS = {
  stamp600: c => stamp(c.lt, '6:00 AM', 'THE NEXT MORNING', { hold: 3.4 }),
  tomasPush: c => { const x = 1260 - c.lt * 60; return beachBoat(x - 370, 935, 1.0, MOON03.L({ ls: { light: 0.6, moon: 0 } }), c.t) + place(x, 990, 1.2, TOMAS({ t: c.t, walk: c.lt * 5, swing: false, pose: PF_pose('HALE', { L: PF_arm('HALE', -1, [-120, -150], 20, 'open', 180), R: PF_arm('HALE', 1, [-60, -140], 20, 'open', 180) }), expression: 'determined', look: [-0.8, 0.2], lean: -6 }), false); },
  tomasBoat: c => `<g transform="translate(${900 + c.lt * 12},700) scale(0.5)">${beachBoat(0, 0, 1, MOON03.L({ ls: { light: 0.7, moon: 0 } }), c.t)}</g>` + place(905 + c.lt * 12, 690, 0.32, TOMAS({ t: c.t, expression: 'neutral' })),
};
