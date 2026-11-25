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
/* v3 hook */
LAYERS.moonVanish = c => MOON03.moon(960, 500, 250 + c.lt * 30, c.lt < c.w('L01', 9) ? 1 : 0, c.t);
LAYERS.partyLook = c => partyCrowd(c, -1);
LAYERS.driversHook = c => brakingTraffic(c, -1, { light: 0.02, lamps: 0.25 }) + pavementFG(1060, 0.02) + driversOut(c, 0);
LAYERS.spaceGone = c => `<g transform="translate(960,540) scale(${1.15 - 0.15 * seg(c.lt, 0, c.d)}) translate(-960,-540)">${spaceMoon(c.lt, -1, { orbit: true })}</g>`;
LAYERS.stampede = c => { let s = ''; const r = rng(31); for (let i = 0; i < 10; i++) { const x = 1800 - c.lt * (320 + r() * 140) - i * 140, y = 960 + (i % 4) * 40, ph = c.t * 12 + i;
  s += place(x, y, 1.0 + (i % 4) * 0.05, person(i + 2, { t: c.t + i, pose: poseMix(YOU_POSES.runA, YOU_POSES.runB, 0.5 + 0.5 * Math.sin(ph)), walk: ph, expression: 'panicked', look: [1, 0], seed: i, lean: -10 }), true) + torchBeam(x - 60, y - 300, 200 + (i % 3) * 8, 260, 0.6); } return s; };
LAYERS.hookTurtles = c => { let s = ''; for (let i = 0; i < 5; i++) s += hatchling(1500 - c.lt * 110 - i * 220, 980 + (i % 2) * 50, 3.4 - (i % 2) * 0.5, c.t + i, -1); return s; };
LAYERS.hookKid = c => place(960, 1430, 3.4, PIP({ t: c.t, marker: false, bounce: 0, style: { hoodie: PAL.coral, skin: SKIN.b }, ...PF({ expr: [[0, 'neutral'], [1.2, 'sad']], look: [[0, [0.5, -0.6]]], headTilt: [[0, 0], [0.6, 8]] }, c.t, 9) }));
LAYERS.hookDim = c => c.lt < c.w('L01', 9) ? '' : dimRamp(c, 0.55, 0.7, c.w('L01', 9), c.w('L01', 9) + 0.6);
/* v4 (recorded v2 narration): cold flash before the first word, and the vanish on "disappear" */
LAYERS.moonFlash = c => MOON03.moon(960, 520, 250 + c.lt * 40, c.lt < 0.9 ? 1 : 0, c.t);
LAYERS.flashDim = c => c.lt < 0.9 ? '' : dimRamp(c, 0.55, 0.75, 0.9, 1.3);
LAYERS.moonVanish5 = c => MOON03.moon(960, 520, 230 + c.lt * 30, c.lt < c.w('L05', 5) ? 1 : 0, c.t);
LAYERS.vanishDim5 = c => c.lt < c.w('L05', 5) ? '' : dimRamp(c, 0.55, 0.75, c.w('L05', 5), c.w('L05', 5) + 0.5);
