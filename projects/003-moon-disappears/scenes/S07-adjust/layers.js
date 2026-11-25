/* S07 — WEEK 1: the city adjusts (comedy) */
const ROSA_SERVE = t => ({ head: [-4, 0, -4], L: [[-60, -262], [-92, -200], [-54, -170], 'hip', 150], R: [[60, -262], [118, -232], [160 + Math.sin(t * 2) * 6, -250], 'open', -40], legs: 'contra' });
const LAYERS = {
  stampW1: c => stamp(c.lt, 'WEEK 1', 'THE SEAFRONT', { hold: 3.2 }),
  strollDay: c => strollers(c, 16, 21, 1000, 0.6),
  rosaServe: c => place(1300, 990, 1.25, ROSA({ t: c.t, pose: ROSA_SERVE(c.t), ...PF({ expr: [[0, 'happy'], [1.0, 'joyful']], look: [[0, [-0.6, 0.2]]], nod: 2 }, c.t, 2), hold: `<ellipse cx="20" cy="0" rx="34" ry="12" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><circle cx="12" cy="-10" r="10" fill="#C9862E" stroke="${PAL.ink}" stroke-width="2.5"/><circle cx="30" cy="-10" r="10" fill="#C9862E" stroke="${PAL.ink}" stroke-width="2.5"/>` }))
    + place(860, 1010, 1.2, person(4, { t: c.t, pose: 'pointing', expression: 'happy', look: [0.6, 0], seed: 3 })),
  rosaLamp: c => place(1300, 990, 1.25, ROSA({ t: c.t, pose: ROSA_SERVE(c.t), ...PF({ expr: [[0, 'smug']], look: [[0, [-0.5, 0]], [1.6, [0, 0]]] }, c.t, 2) }))
    + (() => { let s = ''; for (let i = 0; i < 4; i++) s += place(900 - i * 170, 1010 + (i % 2) * 14, 1.1, person(i * 2 + 3, { t: c.t + i, pose: i % 2 ? 'phone' : 'idle', look: [0.6, 0], seed: i })); return s; })(),
  ringTree: c => ringLightTree(1050, 520, 1.2, 1, c.t) + ticketSign(1380, 980, 0.9),
  queue: c => { let s = ''; for (let i = 0; i < 6; i++) s += place(600 - i * 150, 1040 + (i % 2) * 20, 1.05, person(i * 2 + 1, { t: c.t + i, pose: i % 3 === 0 ? 'pointing' : 'idle', look: [0.5, -0.6], expression: i % 2 ? 'awe' : 'happy', seed: i })); return s; },
  daughterSell: c => place(1250, 1040, 1.2, DAUGHTER({ t: c.t, bounce: 0.15 + 0.15 * Math.abs(Math.sin(c.t * 3)), pose: 'wave', expression: 'happy' })),
  daughterCU: c => place(980, 1300, 2.8, DAUGHTER({ t: c.t, bounce: 0, pose: PF_pose('PIP', { R: PF_arm('PIP', 1, [70, -150], 20, 'open', -60) }), ...PF({ expr: [[0, 'happy'], [1.0, 'smug']], look: [[0, [-0.6, 0]], [1.0, [0, 0]]] }, c.t, 5),
    hold: `<rect x="-6" y="-46" width="70" height="36" rx="4" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="4" transform="rotate(-20)"/>${txt(20, -20, '$1', 22, PAL.ink, { anchor: 'middle' })}` })),
  hale: c => place(960, 1100, 1.6, HALE({ t: c.t, ...PF({ set: HALE_POSES, pose: [[0, 'idle'], [0.4, 'wave'], [2.2, 'idle']], expr: [[0, 'smug'], [2.6, 'shocked']], look: [[0, [0, 0]], [2.6, [-1, 0]], [3.4, [1, 0]]], take: 2.6 }, c.t, 4), marker: false })),
  trend: c => `<rect x="0" y="0" width="1920" height="1080" fill="#0A0920"/>` + phoneFrame(960, 560, 1.15 - c.lt * 0.01, trendScreen(c.lt)),
};
/* v3 */
LAYERS.halePan = c => place(960, 1100, 1.6, HALE({ t: c.t, pose: { head: [14, 4, 8], L: [[-52, -190], [-74, -146], [-44, -118], 'hip', 160, 'back'], R: [[54, -184], [92, -230], [96, -300], 'fist', -90], legs: 'bent' },
  ...PF({ expr: [[0, 'smug'], [2.2, 'shocked']], look: [[0, [0, 0]], [2.2, [-1, 0]], [2.9, [1, 0]]], take: 2.2 }, c.t, 4), marker: false })) + place(960, 1100, 1.6 * 1.15, `<g transform="translate(96,-300)">${PAN}</g>`);
