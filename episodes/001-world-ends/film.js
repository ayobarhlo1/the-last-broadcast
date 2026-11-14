/* =====================================================================
   THE LAST BROADCAST No. 01 — What If The World Ended Today
   One entry per shot. Shots span script lines (from → to). All timing
   inside a shot is local (c.lt) and anchored to lines with c.at('Lxx'),
   so the film re-times itself to the real voiceover automatically.
   ===================================================================== */
const NO = '01';
const RIM = '#FF7A5C';
const blinkAt = (t, seed = 0) => { const p = (t + seed * 1.37) % 3.9; return p < 0.13 ? Math.sin(p / 0.13 * Math.PI) : 0; };
const hud = (c, o = {}) => hudBug(NO, o.storm ?? 1) + hudLive(o.clock || '06:13', c.t, o.storm ?? 1) + (o.hour ? hudHour(o.hour, o.sub, c.lt) : '');
const extra = (style, p) => YOU({ style: { beanie: style.beanie, hoodie: style.hoodie, skin: style.skin, jeans: style.jeans || '#2A2A3A' }, ...p });
const EXTRAS = [
  { hoodie: '#6B5CA5', beanie: '#2A2770', skin: SKIN.e },
  { hoodie: PAL.mustard, beanie: PAL.teal, skin: SKIN.a },
  { hoodie: '#9ED8D6', beanie: PAL.indigo, skin: SKIN.c },
];
const chapter = (hour, title, clock) => ({ from: 'H' + hour, cutSfx: 'whoosh', sfx: [[0.05, 'tick', 1], [0.35, 'pop', 0.8]],
  draw: c => cardChapter({ lt: c.lt, hour, title, clock }), hud: c => hudBug(NO, 1), noCaptions: true });

const MOODS = [
  { at: 'L01', mood: 'sunny' }, { at: 'L02', mood: 'silence' }, { at: 'L03', mood: 'tense' },
  { at: 'L12', mood: 'silence' }, { at: 'L13', mood: 'hopeful', gain: 0.9 }, { at: 'H7', mood: 'tense', gain: 0.55 },
  { at: 'L22', mood: 'silence' }, { at: 'H9', mood: 'hopeful', gain: 1.1 }, { at: 'L27', mood: 'tense', gain: 0.7 },
];

const SHOTS = [
  /* ---------- COLD OPEN: the forecast ---------- */
  { from: 'L01', cutSfx: false, sfx: [[0, 'chime', 0.6]],
    draw: c => {
      const glitch = c.lt > c.d - 0.35;
      let w = setStudio({ storm: 0, t: c.t, screen: glitch ? 'static' : 'sunny' });
      w += place(1250, 900, 1.55, VALE({ expression: 'happy', pose: 'pointing', look: [-0.6, -0.1], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'neutral', angle: 82, flutter: 0.1, t: c.t, blink: blinkAt(c.t, 2) }));
      return cam(w, { x: 1000, y: 540, z: push(c, 1.0, 1.06), t: c.t, shake: glitch ? 6 : 0 })
        + strip({ lt: 9, label: 'FORECAST:', from: 'SUNNY', to: 'SUNNY', days: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: 0 });
    },
    hud: c => hudBug(NO, 0) + hudLive('06:12', c.t, 0), captionY: 850 },
  { from: 'L02', cutSfx: 'static',
    draw: c => {
      let w = setStudio({ storm: 0.15, t: c.t, screen: 'static' });
      w += place(1250, 900, 1.55, VALE({ expression: 'neutral', pose: 'idle', look: [-0.9, -0.3], blink: blinkAt(c.t), t: c.t, marker: false }));
      return cam(w, { x: 1250, y: 470, z: 1.75, t: c.t, shake: 1.5 }) + `<rect width="1920" height="1080" fill="#000" opacity="${0.15 * (Math.sin(c.t * 47) > 0.6 ? 1 : 0)}"/>`;
    },
    hud: c => hudBug(NO, 0.2) + hudLive('06:13', c.t, 0.2) },
  { from: 'L03', sfx: [],
    draw: c => {
      const fl = c.at('L03') + Math.max(0.5, c.line('L03').end - 2.6), st = ease.inOut(seg(c.lt, 0.3, 1.6));
      // pins dropping off the screen map
      let pins = '';
      const r = rng(9);
      for (let i = 0; i < 14; i++) { const x = 380 + r() * 900, y0 = 230 + r() * 380, d0 = 0.6 + r() * (c.d - 1.5), k = seg(c.lt, d0, d0 + 1.1);
        if (c.lt < d0) { pins += `<g transform="translate(${x},${y0}) scale(0.5)"><path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/></g>`; continue; }
        pins += `<g transform="translate(${x + k * 40},${y0 + ease.in(k) * 700}) rotate(${k * 160}) scale(0.5)"><path d="M0 36 C -9 22, -28 7, -28 -12 A 28 28 0 1 1 28 -12 C 28 7, 9 22, 0 36 Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/></g>`; }
      let w = setStudio({ storm: st, t: c.t, screen: c.lt < 0.6 ? 'static' : 'signal', screenInner: pins });
      w += `<rect x="1100" y="560" width="700" height="400" fill="url(#glowCoral)" opacity="${st}"/>`;
      const sh = c.lt > fl ? 'shocked' : 'neutral';
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fl + 0.9 ? 'neutral' : sh, pose: 'idle', look: c.lt > fl ? [0.2, 0.2] : [0, 0], blink: blinkAt(c.t), t: c.t, marker: false, rimLightColor: st > 0.5 ? RIM : null }));
      const ga = lerp(82, 180, ease.back(seg(c.lt, fl - 0.2, fl + 0.6)));
      w += place(1830, 790, 1.35, GUST({ expression: c.lt > fl ? 'smug' : 'neutral', angle: ga, flutter: 0.2 + st * 0.6, t: c.t, look: [-0.8, 0] }));
      return cam(w, { x: 1040, y: 540, z: push(c, 1.12, 1.0), t: c.t })
        + strip({ lt: c.lt, label: c.lt > fl ? '100% CHANCE OF:' : 'FORECAST:', from: 'SUNNY', to: 'ENDING', flipAt: fl, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['crack', 'blank', 'blank', 'blank', 'q'], storm: st });
    },
    hud: c => hudBug(NO, ease.inOut(seg(c.lt, 0.3, 1.6))) + hudLive('06:13', c.t, 1), captionY: 850,
    get sfx() { return [[0.2, 'glitch', 0.8]]; } },
  /* ---------- the crack ---------- */
  { from: 'L04', to: 'L05', sfx: [[0.1, 'riser', 0.9], [1.6, 'slam', 0.7], [0.0, 'crowd', 0.5]],
    draw: c => {
      const cr = ease.inOut(seg(c.lt, 0.2, 1.8)), five = c.at('L05');
      let w = setStreet({ t: c.t, crack: cr, dawn: 0.05, lit: 0.6 });
      const mk = { state: c.lt > five ? 'alert' : 'calm', icon: 'crack', color: PAL.coral, label: c.lt > five ? '9 HRS' : null, labelColor: PAL.coral, t: c.t };
      w += place(470, 1000, 1.5, HALE({ expression: 'shocked', pose: 'idle', look: [0.3, -0.9], t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'crack', t: c.t } }));
      w += place(1480, 1000, 1.35, PIP({ expression: 'shocked', pose: 'wave', look: [-0.3, -0.9], bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'crack', t: c.t } }));
      w += place(960, 1060, 1.95, YOU({ expression: c.lt > five ? 'shocked' : 'shocked', pose: 'idle', look: c.lt > five + 0.4 ? [0, 0] : [-0.2, -0.95], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: mk }));
      const k = ease.inOut(seg(c.lt, 0, 2.4));
      return cam(w, { x: 960, y: lerp(260, 560, k), z: lerp(1.35, 1.02, k), t: c.t, shake: cr < 1 && cr > 0 ? 3 : 0.6 }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    },
    hud: c => hud(c, { clock: '06:13' }), trans: c => rippleIn(c.lt, { color: PAL.coral }) },
  /* ---------- title ---------- */
  { from: 'L06', sfx: [[0.65, 'slam', 0.6], [0.95, 'slam', 0.45]],
    draw: c => cardTitle({ lt: c.lt, lines: ['WHAT IF THE WORLD', 'ENDED TODAY?'], no: NO }), hud: c => '', captionY: 1030 },
  /* ---------- HOUR 1: the phone ---------- */
  chapter(1, 'Your phone', '06:13'),
  { from: 'L07', sfx: [[0.0, 'alert', 1]],
    draw: c => {
      let bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.05 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.45"/>`;
      const buzz = Math.sin(c.lt * 90) * 6 * (c.lt < 1.8 ? 1 : 0.3);
      return bg + cam(phoneProp(960 + buzz, 560, 1.2, { lt: c.lt, state: 'alert', clock: '06:13', count: Math.min(47, 1 + Math.floor(c.lt * 26)), rot: -4 + buzz * 0.3 }), { z: push(c, 1, 1.08), t: c.t, shake: 2 })
        + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '06:13', hour: 'HOUR 01', sub: 'THE ALERT' }) },
  { from: 'L08', to: 'L09', sfx: [[0.1, 'crowd', 0.4]],
    draw: c => {
      const nine = c.at('L09'), k = ease.out(seg(c.lt, 0, nine - 0.2));
      let w = setPinMap({ t: c.t, reveal: k, n: 950 });
      const yx = 1280, yy = 368, zk = ease.inOut(seg(c.lt, nine - 0.1, nine + 1.0));
      w += place(yx, yy + 30, 0.9, `<g>${marker({ state: c.lt > nine ? 'alert' : 'calm', color: PAL.coral, label: c.lt > nine ? 'YOU' : null, labelColor: PAL.coral, t: c.t })}</g>`);
      const num = c.lt < nine ? `<g opacity="${seg(c.lt, 0.2, 0.6)}"><rect x="0" y="90" width="1920" height="300" fill="${PAL.deep}" opacity="0.82"/><rect x="460" y="110" width="1000" height="260" fill="url(#glowMustard)"/>${T(960, 250, (Math.round(82 * ease.out(seg(c.lt, 0.2, nine - 0.5))) / 10).toFixed(1) + ' BILLION', 150, PAL.mustard, { stroke: PAL.deep, sw: 14 })}${T(960, 320, 'PHONES BUZZ AT ONCE', 34, PAL.cream, { ls: 8, weight: 800 })}${T(960, 360, 'SOURCE · UN WORLD POPULATION PROSPECTS 2024', 18, PAL.cream, { ls: 3, weight: 600, op: 0.55 })}</g>` : '';
      return cam(w, { x: lerp(960, yx, zk), y: lerp(540, yy, zk), z: lerp(1, 3.2, zk), t: c.t }) + num + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '06:14', hour: 'HOUR 01', sub: 'THE ALERT' }) },
  { from: 'L10', sfx: [[0.2, 'glitch', 0.6], [1.3, 'glitch', 0.4]],
    draw: c => {
      let bg = `<g filter="url(#blur14)">${setStreet({ t: c.t, crack: 1, dawn: 0.1 })}</g><rect width="1920" height="1080" fill="${PAL.deep}" opacity="0.5"/>`;
      const bars = Math.max(0, 4 - Math.floor(c.lt * 1.6));
      let w = phoneProp(700, 560, 1.15, { lt: c.lt, state: 'sending', sent: c.lt < 1 ? 3 : 1, bars, clock: '06:21', rot: -3 });
      w += place(1380, 1080, 1.7, YOU({ expression: 'panicked', pose: 'handsOnHead', look: [-0.6, 0.2], t: c.t, marker: { state: 'alert', icon: 'bang', t: c.t } }));
      return bg + cam(w, { z: push(c, 1, 1.06), t: c.t, shake: 1 }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '06:21', hour: 'HOUR 01', sub: 'THE ALERT' }) },
  /* ---------- HOUR 2: the streets ---------- */
  chapter(2, 'The streets', '07:13'),
  { from: 'L11', sfx: [[0.3, 'heartbeat', 0.8], [1.5, 'heartbeat', 0.9]],
    draw: c => {
      const k = seg(c.lt, 0, c.d);
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.3, lit: 0.8 });
      // imagined chaos: flickering fire glow behind the houses
      for (let i = 0; i < 4; i++) { const x = [140, 380, 1500, 1730][i], f = 0.6 + 0.4 * Math.sin(c.t * (9 + i * 3)); w += `<ellipse cx="${x}" cy="520" rx="${180 * f}" ry="${220 * f}" fill="url(#glowCoral)" opacity="${0.9 * k + 0.2}"/>`; }
      w += place(960, 1080, 2.0, YOU({ expression: 'panicked', pose: 'handsOnHead', look: [Math.sin(c.t * 3) * 0.8, -0.2], t: c.t, rimLightColor: PAL.rimRed, marker: { state: 'panic', t: c.t } }));
      return cam(w, { y: 560, z: push(c, 1.05, 1.25), t: c.t, shake: 2 + k * 5, rot: Math.sin(c.t * 2) * 1.2 }) + `<rect width="1920" height="1080" fill="${PAL.rimRed}" opacity="${0.12 * k}"/><rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '07:13', hour: 'HOUR 02', sub: 'THE STREETS' }) },
  { from: 'L12', cutSfx: 'tick',
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.35, lit: 0.8 });
      w += place(960, 1080, 2.0, YOU({ expression: 'neutral', pose: 'idle', look: [Math.sin(c.lt * 1.4) * 0.9, 0], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, icon: 'q', t: c.t } }));
      return cam(w, { x: 960, y: 520, z: push(c, 1.25, 1.45), t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '07:14', hour: 'HOUR 02', sub: 'THE STREETS' }) },
  { from: 'L13', sfx: [[0.4, 'pop', 0.9]],
    draw: c => cardFact({ lt: c.lt, big: 'RARE', bigY: 380, bigSize: 230, bigColor: PAL.mustard, lines: ['MASS PANIC IN REAL DISASTERS', 'MOST PEOPLE STAY CALM — AND HELP'], lineSize: 40, source: 'Disaster Research Center, University of Delaware (Quarantelli)',
      bgInner: (() => { let s = ''; for (let i = 0; i < 9; i++) { const x = 330 + i * 160, show = c.lt > c.at('L13') + 2.2; s += place(x, 980, 0.55, YOU({ style: { hoodie: [PAL.cream, PAL.mustard, PAL.teal][i % 3], beanie: [PAL.coral, PAL.indigo, '#6B5CA5'][i % 3], skin: [SKIN.a, SKIN.c, SKIN.e, SKIN.b][i % 4] }, expression: show ? 'happy' : 'neutral', pose: show && i % 2 ? 'shrug' : 'idle', t: c.t + i, marker: { state: 'calm', t: c.t + i } })); } return `<g opacity="0.95">${s}</g>`; })() }),
    hud: c => hud(c, { clock: '07:20', hour: 'HOUR 02', sub: 'THE STREETS' }), captionY: 1050 },
  { from: 'L14', sfx: [[0.2, 'crowd', 0.6]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.55, lit: 0.9, chairs: chairProp(1180, 900, 1.3, PAL.coral) + chairProp(1330, 910, 1.3, PAL.mustard) + chairProp(1480, 905, 1.3, PAL.teal) });
      const hx = lerp(380, 780, ease.inOut(seg(c.lt, 0, c.d * 0.9))), bob = Math.abs(Math.sin(c.lt * 7)) * 8;
      w += place(1400, 980, 1.35, extra(EXTRAS[0], { expression: 'happy', pose: 'shrug', look: [-0.6, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(1650, 990, 1.3, extra(EXTRAS[1], { expression: 'smug', pose: 'idle', look: [-0.8, 0], t: c.t + 1, marker: { state: 'calm', t: c.t + 1 } }));
      w += place(hx, 1000 - bob, 1.6, HALE({ expression: 'happy', pose: 'carry', look: [0.6, 0], t: c.t, blink: blinkAt(c.t), marker: { state: 'calm', t: c.t } }));
      w += chairProp(hx + 10, 1000 - bob - 40, 1.25, PAL.cream);
      return cam(w, { x: lerp(820, 1000, c.p), y: 560, z: 1.08, t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '07:40', hour: 'HOUR 02', sub: 'THE STREETS' }) },
  { from: 'L15', to: 'L16', sfx: [[0.3, 'pop', 0.8]],
    draw: c => {
      const yes = c.lt > c.at('L16');
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.6, lit: 0.9 });
      w += place(960, 1000, 2.3, PIP({ expression: yes ? 'happy' : 'neutral', pose: yes ? 'handsOnHead' : 'wave', look: [0, -0.2], t: c.t, bounce: yes ? Math.abs(Math.sin(c.lt * 7)) : 0, blink: blinkAt(c.t), marker: { state: 'calm', label: 'PIP', t: c.t } }));
      w += yes ? bubble(1330, 430, 'YESSSS!', { lt: c.lt - c.at('L16'), size: 46, tail: -60 }) : bubble(1380, 470, 'IS SCHOOL CANCELLED?', { lt: c.lt - 0.3, size: 34, tail: -120 });
      return cam(w, { x: 1050, y: 560, z: 1.05, t: c.t });
    }, hud: c => hud(c, { clock: '08:02', hour: 'HOUR 02', sub: 'THE STREETS' }) },
  { from: 'L17', sfx: [[0.1, 'whoosh', 0.4], [1.0, 'pop', 0.7]],
    draw: c => {
      let w = setStudio({ storm: 1, t: c.t, screen: 'signal' });
      w += place(1150, 900, 1.55, VALE({ expression: 'smug', pose: 'idle', look: [0.9, 0], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'happy', angle: 182, flutter: 0.6, t: c.t, look: [-0.9, 0] }));
      w += `<g opacity="${seg(c.lt, 1.5, 1.9)}">${bubble(1640, 300, 'COFFEE = DANGER', { lt: c.lt - 1.5, size: 30, tail: 40 })}</g>`;
      const k = ease.inOut(seg(c.lt, 0.3, 2.5));
      return cam(w, { x: lerp(1150, 1720, k), y: lerp(540, 500, k), z: lerp(1.0, 1.75, k), t: c.t });
    }, hud: c => hud(c, { clock: '08:15' }) },
  /* ---------- HOUR 5: the shops ---------- */
  chapter(5, 'The shops', '10:13'),
  { from: 'L18', sfx: [[0.3, 'crowd', 0.5], [0.8, 'chime', 0.4]],
    draw: c => {
      let w = setShop({ t: c.t, empty: 0.25 + c.p * 0.4 });
      const r = rng(3);
      for (let i = 0; i < 16; i++) { const x = r() * 1920, sp = 60 + r() * 60, y = ((c.t * sp + r() * 1200) % 1300) - 150, rot = Math.sin(c.t * 2 + i) * 40;
        w += `<g transform="translate(${x + Math.sin(c.t + i) * 30},${y}) rotate(${rot})"><rect x="-40" y="-20" width="80" height="40" rx="4" fill="#9ED8A0" stroke="${PAL.ink}" stroke-width="3"/>${T(0, 10, '$', 26, PAL.ink)}</g>`; }
      w += place(560, 1000, 1.35, extra(EXTRAS[2], { expression: 'happy', pose: 'pointing', look: [0.7, -0.3], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(1400, 1000, 1.4, HALE({ expression: 'smug', pose: 'wave', look: [-0.6, 0], t: c.t, marker: { state: 'calm', t: c.t } }));
      w += place(960, 1040, 1.75, YOU({ expression: 'smug', pose: 'shrug', look: [0, 0], blink: blinkAt(c.t), t: c.t, marker: { state: 'calm', color: PAL.coral, label: '$0', labelColor: PAL.coral, t: c.t } }));
      return cam(w, { x: lerp(860, 1060, c.p), y: 540, z: 1.05, t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '10:13', hour: 'HOUR 05', sub: 'THE SHOPS' }) },
  /* ---------- HOUR 7: the call ---------- */
  chapter(7, 'The call', '12:13'),
  { from: 'L19', sfx: [[0.6, 'tick', 0.6], [1.6, 'ring', 0.8]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.75, lit: 0.4 });
      w += place(960, 1080, 2.1, YOU({ expression: 'sad', pose: 'phone', look: [-0.3, 0.2], blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'alert', icon: 'bang', label: '9%', t: c.t } }));
      w += `<g transform="translate(${960 + 72 * 2.1},${1080 - 300 * 2.1}) rotate(18)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="${PAL.teal}" opacity="0.8"/></g>`;
      return cam(w, { x: 960, y: 480, z: push(c, 1.15, 1.4), t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '12:13', hour: 'HOUR 07', sub: 'THE CALL' }) },
  { from: 'L20', to: 'L21', sfx: [[0.3, 'pop', 0.5]],
    draw: c => {
      const q = c.at('L21') + 1.4;
      return cardFact({ lt: c.lt, lines: c.lt < q ? ['THE MOST COMMON REGRET', 'OF THE DYING'] : ['THE MOST COMMON REGRET OF THE DYING'], lineSize: c.lt < q ? 56 : 36, bigY: c.lt < q ? 420 : 380,
        big: c.lt < q ? '' : '“I WISH I’D HAD THE COURAGE.”', bigSize: 96, bigColor: PAL.cream, source: 'Bronnie Ware, The Top Five Regrets of the Dying' });
    }, hud: c => hud(c, { clock: '12:20', hour: 'HOUR 07', sub: 'THE CALL' }), captionY: 1050 },
  { from: 'L22', cutSfx: false, sfx: [[0.2, 'heartbeat', 0.5]],
    draw: c => {
      let w = setStreet({ t: c.t, crack: 1, dawn: 0.8, lit: 0.4 });
      w += place(960, 1080, 2.1, YOU({ expression: c.lt > 1.0 ? 'happy' : 'sad', pose: 'phone', look: [0, 0.1], blink: blinkAt(c.t + 1), t: c.t, rimLightColor: RIM, marker: { state: 'calm', icon: 'heart', color: PAL.coral, t: c.t } }));
      w += `<g transform="translate(${960 + 72 * 2.1},${1080 - 300 * 2.1}) rotate(18)"><rect x="-26" y="-50" width="52" height="100" rx="10" fill="${PAL.ink}"/><rect x="-20" y="-42" width="40" height="80" rx="5" fill="${PAL.teal}" opacity="0.8"/></g>`;
      return cam(w, { x: 990, y: 420, z: push(c, 1.6, 1.85), t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '12:31', hour: 'HOUR 07', sub: 'THE CALL' }), trans: c => dip(c.lt, c.d, 0.4, 0.01) },
  /* ---------- HOUR 9: the roof ---------- */
  chapter(9, 'The roof', '14:13'),
  { from: 'L23', to: 'L24', sfx: [[0.2, 'crowd', 0.4], [2.0, 'riser', 0.6]],
    draw: c => {
      const pull = ease.inOut(seg(c.lt, 0.3, c.at('L24') + 1.5));
      let w = setRooftop({ t: c.t, crack: 1 });
      const up = [0, -0.95];
      w += place(330, 900, 1.25, extra(EXTRAS[0], { expression: 'neutral', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(600, 905, 1.3, HALE({ expression: 'neutral', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1300, 905, 1.2, PIP({ expression: 'happy', pose: 'idle', look: up, bounce: 0, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1560, 900, 1.25, extra(EXTRAS[1], { expression: 'neutral', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(1790, 905, 1.2, extra(EXTRAS[2], { expression: 'sad', pose: 'idle', look: up, t: c.t, rimLightColor: RIM, marker: { state: 'calm', t: c.t } }));
      w += place(960, 920, 1.5, YOU({ expression: 'neutral', pose: 'idle', look: up, blink: blinkAt(c.t), t: c.t, rimLightColor: RIM, marker: { state: 'calm', color: PAL.coral, label: 'YOU', labelColor: PAL.coral, t: c.t } }));
      return cam(w, { x: 960, y: lerp(520, 470, pull), z: lerp(2.0, 0.92, pull), t: c.t }) + `<rect width="1920" height="1080" fill="url(#vig)"/>`;
    }, hud: c => hud(c, { clock: '14:13', hour: 'HOUR 09', sub: 'THE ROOF' }) },
  /* ---------- sign-off ---------- */
  { from: 'L25', to: 'L26', sfx: [[0.2, 'chime', 0.5]],
    draw: c => {
      const fl = c.at('L25') + Math.max(0.8, c.line('L25').end - 1.6), q = c.at('L26');
      let w = setStudio({ storm: lerp(0.9, 0.35, seg(c.lt, fl, fl + 1.5)), t: c.t, screen: 'sunny' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fl ? 'happy' : 'neutral', pose: 'idle', look: c.lt > q ? [0, 0] : [-0.3, 0], blink: blinkAt(c.t), t: c.t, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'happy', angle: lerp(180, 82, ease.out(seg(c.lt, fl, fl + 1))), flutter: 0.15, t: c.t }));
      return cam(w, { x: lerp(1000, 1250, ease.inOut(seg(c.lt, q - 0.3, q + 0.8))), y: lerp(540, 470, ease.inOut(seg(c.lt, q - 0.3, q + 0.8))), z: lerp(1.0, 1.7, ease.inOut(seg(c.lt, q - 0.3, q + 0.8))), t: c.t })
        + strip({ lt: c.lt, label: 'STATUS:', from: 'ENDING', to: 'STILL HERE', flipAt: fl, fromColor: PAL.coral, toColor: PAL.mustard, days: ['crack', 'blank', 'blank', 'blank', 'q'], daysTo: ['sun', 'sun', 'cloud', 'sun', 'sun'], storm: lerp(1, 0.3, seg(c.lt, fl, fl + 1)) });
    }, hud: c => hudBug(NO, 0.5) + hudLive('15:12', c.t, 0.5), captionY: 850, get sfx() { return []; } },
  { from: 'L27', pad: 3.2, sfx: [[0.3, 'tick', 0.8], [1.2, 'flap', 0.8]],
    draw: c => {
      const fz = c.at('L27') + c.line('L27').end * 0.55, tt = c.lt > fz ? fz : c.lt;   // freeze time
      let w = setStudio({ storm: 0.6, t: tt, screen: 'static' });
      w += place(1250, 900, 1.55, VALE({ expression: c.lt > fz ? 'shocked' : 'smug', pose: 'idle', look: [-0.4, 0], t: tt, marker: false }));
      w += place(1830, 790, 1.35, GUST({ expression: 'shocked', angle: -20, flutter: 1, t: tt }));
      const end = c.line('L27').end, k = ease.out(seg(c.lt, end + 0.2, end + 1.0));
      let s = cam(w, { x: 1000, y: 540, z: push(c, 1.0, 1.1), t: tt })
        + strip({ lt: c.lt, tag: 'TOMORROW', label: 'FORECAST:', from: 'STILL HERE', to: 'TIME STOPS', flipAt: 0.6, fromColor: PAL.mustard, toColor: PAL.teal, days: ['sun', 'sun', 'cloud', 'sun', 'sun'], daysTo: ['clock', 'clock', 'clock', 'clock', 'clock'], storm: 0.6 });
      if (c.lt > fz) s += `<rect width="1920" height="1080" fill="${PAL.teal}" opacity="0.12"/>`;
      if (k > 0) s += `<rect width="1920" height="1080" fill="${PAL.deep}" opacity="${0.92 * k}"/><g opacity="${k}">${T(960, 470, 'THE LAST BROADCAST', 70, PAL.cream, { ls: 12 })}${T(960, 560, 'NEXT FORECAST: WHAT IF TIME STOPPED FOR EVERYONE EXCEPT YOU?', 30, PAL.mustard, { ls: 3, weight: 800 })}${T(960, 650, 'SUBSCRIBE · STAY TUNED', 26, PAL.coral, { ls: 8, weight: 800 })}</g>`;
      return s;
    }, hud: c => hudBug(NO, 0.6) + hudLive('15:13', c.t, 0.6), captionY: 850 },
];
