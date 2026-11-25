/* S04 — 9:20 PM: the wave that never comes */
const MSGS = [[0.2, 'Is anyone seeing|this??', 0], [0.9, 'the moon is GONE', 1], [1.6, 'my cousin says|the sea will rise', 0], [2.3, 'pray for us 😭', 0]];
const LAYERS = {
  stamp920: c => stamp(c.lt, '9:20 PM', 'THE BEACH', { hold: 3 }),
  chat: c => `<rect x="0" y="0" width="1920" height="1080" fill="#0A0920"/>` + phoneFrame(960 + 30 * Math.sin(c.t * 0.6), 560, 1.15, chatScreen(c.lt, MSGS)),
  alert: c => `<rect x="0" y="0" width="1920" height="1080" fill="#0A0920"/>` + phoneFrame(960, 600, 1.15 + c.lt * 0.06, chatScreen(c.lt + 3, MSGS.concat([[3.1, 'TSUNAMI COMING.|Leave the beach.|Forward to everyone', 0, 1]])), { rot: -2 }),
  runners: c => { let s = ''; const r = rng(31); for (let i = 0; i < 9; i++) { const x = 1700 - c.lt * (260 + r() * 120) - i * 150, y = 960 + (i % 4) * 40, ph = c.t * 11 + i;
    s += place(x, y, 0.95 + (i % 4) * 0.05, person(i + 2, { t: c.t + i, pose: poseMix(YOU_POSES.runA, YOU_POSES.runB, 0.5 + 0.5 * Math.sin(ph)), walk: ph, expression: 'panicked', look: [1, 0], seed: i, lean: -8 }), true) + torchBeam(x - 60, y - 300, 200 + (i % 3) * 8, 260, 0.6); } return s; },
  tomasStand: c => place(1180, 1000, 1.3, TOMAS({ t: c.t, ...PF({ expr: [[0, 'neutral']], look: [[0, [0.9, -0.1]], [2.4, [0.9, 0.1]]] }, c.t, 3) }), false),
  tomasEyes: c => place(960, 1420, 3.4, TOMAS({ t: c.t, ...PF({ expr: [[0, 'neutral'], [0.4, 'determined']], look: [[0, [0.9, 0]], [1.2, [0.95, -0.05]]], lids: [[0, 0], [0.4, 0.3]] }, c.t, 3) })),
  tide: c => diagTide(c.lt, c.w('L29', 9)),
  pull: c => diagPull(c.lt),
  gauge: c => diagGauge(c.lt, c.w('L31', 15) - 0.4),
  tomasWatch: c => place(1500, 960, 1.0, TOMAS({ t: c.t, ...PF({ expr: [[0, 'neutral']], look: [[0, [-0.9, 0.2]]] }, c.t, 3) }), true),
};
/* v3 */
LAYERS.toCam = c => runnersToCam(c);
LAYERS.tomasAlone = c => place(1000, 1000, 1.25, TOMAS({ t: c.t, ...PF({ expr: [[0, 'neutral']], look: [[0, [0.9, -0.1]], [2.0, [0.4, 0.3]]] }, c.t, 3) }));
LAYERS.washFeet = c => tidePost(c.lt, 0.18 - 0.05 * seg(c.lt, 0, c.d), { bg: '#10132E' });
