/* S09 — YEARS LATER: "Grandma… what's a Moon?" */
const KIDS = [[560, 1010, 1.05, 1], [760, 1030, 1.0, 5], [380, 1040, 0.95, 11]];
const GRAN_TELL = t => ({ head: [-4, 2, -6], L: [[-60, -262], [-104, -214], [-128, -246 + Math.sin(t * 1.6) * 10], 'open', -150], R: [[60, -262], [104, -214], [128, -246], 'open', -30], legs: 'contra' });
const LAYERS = {
  stampYL: c => stamp(c.lt, 'YEARS LATER', '', { hold: 2.6 }),
  timelapse: c => { const cyc = (c.lt * 1.2) % 1, day = Math.max(0, Math.sin(cyc * Math.PI * 2)); return envLayer('seafront', 'sky', { t: c.t, ls: { light: day, lamps: 0.6 * (1 - day), moon: 0, stars: 1 - day } }) + envLayer('seafront', 'skyline', { t: c.t, ls: { light: day, lamps: 0.6 * (1 - day), moon: 0 } }); },
  storyKids: c => { let s = ''; KIDS.forEach(([x, y, sc, i], k) => s += place(x, y, sc, PIP({ t: c.t + k, marker: false, bounce: 0, style: PEOPLE[i][1].hoodie ? { hoodie: [PAL.mustard, '#6B5CA5', PAL.coral][k], skin: [SKIN.a, SKIN.e, SKIN.b][k], hair: '#2A1B14' } : {}, expression: 'awe', look: [0.7, -0.5], seed: k })));
    return s + place(1060, 980, 1.25, GRANDMA({ t: c.t, pose: GRAN_TELL(c.t), ...PF({ expr: [[0, 'happy']], look: [[0, [-0.6, 0.4]]], nod: 2 }, c.t, 8) }), false); },
  shadowRabbit: c => rabbitShadow(700, 520, 1.6, c.t) + place(1240, 1260, 2.3, GRANDMA({ t: c.t, pose: { head: [-4, 2, -6], L: [[-60, -262], [-150, -300], [-210, -360 + Math.sin(c.t * 2.2) * 8], 'open', -120], R: [[60, -262], [80, -196], [70, -140], 'rest', 0], legs: 'contra' }, ...PF({ expr: [[0, 'happy']], look: [[0, [-0.8, -0.3]]] }, c.t, 8) })),
  kidRaise: c => { const up = seg(c.lt, 0.6, 1.0); return place(860, 1150, 1.7, PIP({ t: c.t, marker: false, bounce: 0, style: { hoodie: PAL.coral, skin: SKIN.b }, pose: up > 0.5 ? 'wave' : 'idle', ...PF({ expr: [[0, 'neutral'], [0.6, 'sad']], look: [[0, [0.6, -0.4]]] }, c.t, 9) }))
    + place(420, 1160, 1.6, PIP({ t: c.t, marker: false, bounce: 0, style: { hoodie: PAL.mustard, skin: SKIN.a }, expression: 'awe', look: [0.8, -0.3] })); },
  kidCU: c => place(960, 1420, 3.4, PIP({ t: c.t, marker: false, bounce: 0, style: { hoodie: PAL.coral, skin: SKIN.b }, ...PF({ expr: [[0, 'neutral']], look: [[0, [0.5, -0.6]]], headTilt: [[0, 0], [0.4, 8]] }, c.t, 9) })),
  granCU: c => place(960, 1420, 3.0, GRANDMA({ t: c.t, ...PF({ expr: [[0, 'neutral'], [0.6, 'sad'], [2.6, 'tearsHappy']], look: [[0, [-0.4, 0.5]], [1.4, [0, 0.2]]], lids: [[0, 0], [1.0, 0.3]] }, c.t, 8) })) + lightPool(1300, 700, 500, 400, '#FFC96B', 0.3),
};
