/* S08 — DAY 29: no new month */
const LAYERS = {
  stampD29: c => stamp(c.lt, 'DAY 29', 'SUNSET', { hold: 3.4 }),
  idrisClimb: c => { const k = ease.inOut(seg(c.lt, 0.2, 3.6)), y = lerp(1300, 1000, k); return ladder(1090, 1500, 960, 1.2) + place(1080, y, 1.55, IDRIS({ t: c.t, walk: (1 - k) > 0.02 ? c.lt * 4 : null, swing: false, pose: PF_pose('HALE', { L: PF_arm('HALE', -1, [-40, -260], 20, 'fist', -90), R: PF_arm('HALE', 1, [40, -230 + Math.sin(c.t * 4) * 20], 20, 'fist', -90) }), expression: 'determined', look: [0, -0.8] })); },
  idrisScan: c => place(980, 1300, 2.5, IDRIS({ t: c.t, pose: PF_shade('HALE'), ...PF({ expr: [[0, 'neutral'], [2.4, 'sad']], look: [[0, [-0.8, -0.6]], [1.3, [0, -0.7]], [2.4, [0.8, -0.6]]] }, c.t, 6) })),
  roofWatchers: c => { let s = ''; [[260, 820, 0.42, 1], [700, 760, 0.36, 5], [1500, 800, 0.4, 9], [1760, 760, 0.34, 3]].forEach(([x, y, sc, i]) => s += place(x, y, sc, person(i, { t: c.t + i, pose: 'pointing', look: [-0.6, -0.7], seed: i }), true)); return s + place(1080, 1000, 0.8, IDRIS({ t: c.t, look: [-0.8, -0.6] }), true); },
  cal: c => calendarSymbols(c.lt, [0.05, 0.05 + 1 * (c.d / 4.4), 0.05 + 2 * (c.d / 4.4), 0.05 + 3 * (c.d / 4.4)]),
  month: c => moonMonth(c.lt, Math.max(0.6, c.w('L55', 5) - 0.6)),
};
/* v3 */
LAYERS.idrisBack = c => place(1100, 1250, 2.3, IDRIS({ t: c.t, pose: PF_shade('HALE'), expression: 'sad', look: [0, -0.6] }), true);
