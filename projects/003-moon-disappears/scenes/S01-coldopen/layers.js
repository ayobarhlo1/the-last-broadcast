/* S01 — cold open: NIGHT 3, a hatchling crawls toward the city; then tonight's full Moon over the seafront */
const LAYERS = {
  hatchWide: c => { let s = ''; for (let i = 0; i < 7; i++) { const x = 1250 - i * 95 - c.lt * (14 + i * 2), y = 1000 + (i % 3) * 34; s += hatchling(x, y, 1.9, c.t + i, -1); } return nest(1420, 1040, 1.3, 1) + s; },
  hatchMacro: c => hatchling(1260 - c.lt * 70, 960, 6.5, c.t, -1),
  hatchCU: c => hatchling(1000 - c.lt * 18, 930, 8.5, c.t * 0.8, -1),
  stroll: c => strollers(c, 9, 4, 1000, 0.7),
  moonECU: c => MOON03.moon(960, 520, 230 + c.lt * 6, 1, c.t),
  stampN3: c => stamp(c.lt, 'NIGHT 3', 'THREE NIGHTS FROM NOW', { hold: 4.6 }),
  stampTonight: c => stamp(c.lt, '8:31 PM', 'TONIGHT', { hold: 3 }),
};
