/* S03 — 9:00 PM: gone */
const GONE = c => c.w('L16', 6) - 0.05;   // the Moon vanishes on "GONE"
const LAYERS = {
  lock: c => `<rect x="0" y="0" width="1920" height="1080" fill="#0A0920"/>` + phoneFrame(960, 560 + 10 * Math.sin(c.t), 1.15, lockScreen(c.lt, '8:59', '9:00', c.at('L15') + 0.25)) + stamp(c.lt, '9:00 PM', '', { hold: 9 }),
  moonGone: c => MOON03.moon(1420, 220, 62, c.lt < GONE(c) ? 1 : 0, c.t),
  glitter: c => { if (c.lt >= GONE(c)) return ''; const r2 = rng(17); let s = ''; for (let i = 0; i < 26; i++) { const yy = 706 + i * 10, k = i / 26, w = (20 + k * 130) * (0.5 + r2() * 0.9); s += `<rect x="${(1420 - w / 2 + (r2() - 0.5) * 60 * k).toFixed(0)}" y="${yy}" width="${w.toFixed(0)}" height="${(2 + k * 3).toFixed(1)}" rx="2" fill="#F4F1FF" opacity="${(0.7 - k * 0.3).toFixed(2)}"/>`; } return s; },
  moonWash: c => `<rect x="0" y="0" width="1920" height="1080" fill="#3A4C94" opacity="${c.lt < GONE(c) ? 0.16 : 0}"/>`,
  strollGone: c => strollers(c, 12, 8, 1000, 0.55),
  goDark: c => dimRamp(c, 0, 0.32, 0.2, 1.6),
  streetStop: c => { let s = pavementFG(1010, 0.02); const r = rng(3); for (let i = 0; i < 6; i++) { const x = (i < 3 ? 360 : 1500) + (r() - 0.5) * 220, y = 1060 + (i % 3) * 40, stop = seg(c.lt, 0.4 + i * 0.2, 0.8 + i * 0.2);
    s += place(x + (1 - stop) * 30, y, 0.95, person(i * 3 + 1, { t: c.t + i, walk: (1 - stop) * c.lt * 6, pose: stop > 0.5 && i % 2 ? 'shrug' : 'idle', expression: stop > 0.5 ? 'shocked' : 'neutral', look: [Math.sin(c.t * 0.7 + i) * 0.8, -0.6 * stop], seed: i })); } return s; },
  lux: c => diagLux(c.lt),
  rosaDark: c => place(980, 1260, 2.4, ROSA({ t: c.t, pose: { head: [0, 10, 8], L: [[-60, -262], [-70, -200], [-20, -170], 'fist', 0], R: [[60, -262], [104, -224], [140, -236], 'fist', -30], legs: 'contra' }, ...PF({ expr: [[0, 'neutral'], [0.6, 'sad']], look: [[0, [0.3, 0.9]], [1.4, [0.6, 0.9]], [2.4, [-0.2, 0.7]]], lids: [[0, 0], [0.8, 0.35]] }, c.t, 2), hold: PROP.spatula(), holdRot: -10 })) + lightPool(1050, 900, 420, 260, '#7FD0FF', 0.4),
  torches: c => { let s = pavementFG(990, 0.02); const P = [[300, 1060, 1], [560, 1090, 0], [820, 1050, 9], [1120, 1080, 11], [1380, 1060, 3], [1640, 1090, 6]];
    P.forEach(([x, y, i], k) => { const on = seg(c.lt, 0.3 + k * 0.32, 0.36 + k * 0.32); s += place(x, y, 1.05, person(i, { t: c.t + k, pose: 'phone', look: [0, -0.3], expression: 'shocked', seed: k })) + torchBeam(x + 78, y - 300, -70 - (k % 3) * 8, 600, on); }); return s; },
  youLook: c => place(960, 1340, 3.0, YOU({ t: c.t, pose: 'phone', ...PF({ expr: [[0, 'neutral'], [0.5, 'awe']], look: [[0, [0.3, 0.6]], [0.5, [0, -0.9]]], headTilt: [[0, 0], [0.5, -10]] }, c.t, 1), marker: false })) + lightPool(1060, 760, 260, 300, '#BFEFFF', 0.45),
};
/* v3 */
LAYERS.moonECU9 = c => MOON03.moon(960, 520, 230 + c.lt * 10, 1, c.t);
LAYERS.spaceVanish = c => spaceMoon(c.lt, 0.5, { orbit: true });
LAYERS.partyStop = c => banner(c.t) + partyTable(960, 1010, 1.1, c.t, 1 - seg(c.lt, 1.2, 1.5) * 0.0) + partyCrowd(c, 0.35);
LAYERS.brakes = c => brakingTraffic(c, 0.4, { light: 0.02, lamps: 0.25 }) + pavementFG(1090, 0.02);
LAYERS.spaceLast = c => `<g transform="translate(960,540) scale(${1 + 0.1 * seg(c.lt, 0, c.d)}) translate(-960,-540)">${spaceMoon(c.lt, 99, { orbit: false })}</g>`;
