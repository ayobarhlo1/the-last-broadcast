/* =====================================================================
   PRODUCTION KIT (Batches 1–4) — shared helpers for every scene after the approved opening.
   All names are prefixed P_ so nothing collides with the locked opening's own layers.js (all asset files and a scene's
   layers.js load into one page). Visual language = the approved opening (HUD pills, coral dot, Inter Display weights).
   ===================================================================== */
const P_e3 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const P_pop = (x, s = 1.7) => { x = Math.max(0, Math.min(1, x)); const c3 = s + 1; return 1 + c3 * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const P_abs = (c, ref) => c.t - c.lt + c.at(ref);                // absolute film time of a line reference
const P_FLIP = c => P_abs(c, 'L001') + 0.9;                     // the opening's clock flip (12:00:00) — same as S01

/* the opening's countdown pill, identical drawing (labelled "SUNLIGHT ENDS IN" since L014) — continues in real time */
function P_countdown(c, o = {}) {
  const tf = P_FLIP(c), u = c.t - tf; if (u < 0) return '';
  const left = Math.max(0, 500 - u), mm = Math.floor(left / 60), ss = Math.floor(left % 60), txt = `0${mm}:${String(ss).padStart(2, '0')}`;
  const tickPulse = 1 + 0.06 * Math.max(0, 1 - (u % 1) * 6), k = tickPulse, x = o.x ?? 1730, y = o.y ?? 150, w = 420;
  return `<g transform="translate(${x},${y}) scale(${k * 1.3})"><rect x="${-w + 75}" y="-26" width="${w}" height="52" rx="26" fill="${PAL.ink}" opacity="0.9"/>
    <circle cx="${-w + 101}" cy="0" r="8" fill="${PAL.coral}" opacity="${(0.55 + 0.45 * Math.max(0, 1 - (u % 1) * 3)).toFixed(2)}"/>` +
    T(-w + 118, 9, 'SUNLIGHT ENDS IN', 22, PAL.cream, { anchor: 'start', weight: 900, ls: 3 }) + T(58, 11, txt, 30, PAL.coral, { anchor: 'end', weight: 900, mono: true }) + `</g>`;
}
/* story clock pill: HH:MM:SS + label (e.g. WITHOUT SUNLIGHT), same family as the countdown; `secs` = story seconds */
function P_clockPill(secs, label = 'WITHOUT SUNLIGHT', o = {}) {
  secs = Math.max(0, secs); const H = Math.floor(secs / 3600), M = Math.floor(secs / 60) % 60, S = Math.floor(secs % 60);
  const txt = `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}:${String(S).padStart(2, '0')}`, x = o.x ?? 1730, y = o.y ?? 150, w = o.w ?? 470, col = o.col ?? PAL.cream;
  return `<g transform="translate(${x},${y}) scale(1.3)" opacity="${o.op ?? 1}"><rect x="${-w + 75}" y="-26" width="${w}" height="52" rx="26" fill="${PAL.ink}" opacity="0.9"/>
    <circle cx="${-w + 101}" cy="0" r="8" fill="${o.dot ?? PAL.coral}" opacity="${(0.6 + 0.4 * Math.max(0, 1 - (secs % 1) * 3)).toFixed(2)}"/>` +
    T(-w + 118, 9, label, 20, PAL.cream, { anchor: 'start', weight: 900, ls: 3 }) + T(58, 11, txt, 28, col, { anchor: 'end', weight: 900, mono: true }) + `</g>`;
}
/* chapter title as a lower-third (R/R4: no separate chapter cards) — in at t0, out after dur */
function P_lowerThird(c, n, title, t0 = 0.3, dur = 3.2) {
  const u = c.lt - t0, a = P_e3(u / 0.45) * (1 - P_e3((u - dur) / 0.5)); if (a <= 0.01) return '';
  const x = 120 - 40 * (1 - P_e3(u / 0.45));
  return `<g transform="translate(${x},${880})" opacity="${a.toFixed(3)}"><rect x="0" y="-62" width="${60 + title.length * 26}" height="104" rx="18" fill="${PAL.ink}" opacity="0.88"/>
    <rect x="0" y="-62" width="10" height="104" rx="5" fill="${PAL.mustard}"/>` + T(34, -22, `CHAPTER ${n}`, 20, PAL.mustard, { anchor: 'start', weight: 900, ls: 5 }) +
    T(34, 24, title, 40, PAL.cream, { anchor: 'start', weight: 900, ls: 1 }) + `</g>`;
}
/* Vale's forecast strip under the studio screen (split-flap): word flips from `from` to `to` at tFlip (shot-local) */
function P_strip(c, from, to, tFlip = 99) {
  const u = c.lt - tFlip, k = u < 0 ? 0 : P_e3(u / 0.5), word = k < 0.5 ? from : to, sq = Math.abs(Math.cos(Math.PI * k));
  let s = `<rect x="300" y="722" width="1080" height="66" rx="12" fill="${PAL.ink}"/>` + T(330, 765, '100% CHANCE OF:', 22, PAL.cream, { anchor: 'start', weight: 800, ls: 3, op: 0.75 });
  s += `<g transform="translate(980,755) scale(1,${Math.max(0.05, sq).toFixed(3)})"><rect x="-150" y="-26" width="300" height="52" rx="6" fill="${word === 'DARKNESS' ? '#2A2650' : PAL.mustard}"/>` +
    T(0, 12, word, 32, word === 'DARKNESS' ? PAL.cream : PAL.ink, { weight: 900, ls: 4 }) + `</g>`;
  return s;
}
/* solar telescope feed on a screen: the disc goes dark CENTRE-FIRST (light-travel across the solar radius), u 0→1 = 0 → dark */
function P_solarFeed(cx, cy, r, u, t) {
  const g = Math.max(0, 1 - u), rim = Math.max(0, Math.min(1, (1 - u) * 1.8));
  let s = `<rect x="${cx - r * 2.2}" y="${cy - r * 1.5}" width="${r * 4.4}" height="${r * 3}" fill="#05040F"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 1.6}" fill="url(#bokehG)" opacity="${(0.8 * g).toFixed(3)}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFD27A" opacity="${rim.toFixed(3)}"/>`;
  if (u > 0) s += `<circle cx="${cx}" cy="${cy}" r="${(r * Math.min(1, u * 1.15)).toFixed(1)}" fill="#05040F"/>`;   // darkness spreads from the centre outward
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.2; s += `<circle cx="${(cx + Math.cos(a) * r * 0.55).toFixed(1)}" cy="${(cy + Math.sin(a * 1.3) * r * 0.5).toFixed(1)}" r="${r * 0.05}" fill="#C98A3A" opacity="${(0.5 * g).toFixed(2)}"/>`; }
  return s + `<rect x="${cx - r * 2.2}" y="${cy - r * 1.5}" width="${r * 4.4}" height="${r * 3}" fill="none" stroke="${PAL.ink}" stroke-width="6"/>` + T(cx - r * 2.1, cy - r * 1.5 + 30, 'LIVE · SOLAR TELESCOPE', 20, PAL.cream, { anchor: 'start', weight: 800, ls: 3, op: 0.8 });
}
/* per-frame character light (p 1 = sunlit, 0 = night: dim blue-violet, faces readable) — same curve as the approved tests */
function P_lightOn(p, svg, id) { const r = 0.5 + 0.58 * p, g = 0.55 + 0.47 * p, b = 0.8 + 0.12 * p;
  return `<defs><filter id="pl${id}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope="${r.toFixed(3)}" intercept="${(0.02 * p).toFixed(3)}"/><feFuncG type="linear" slope="${g.toFixed(3)}"/><feFuncB type="linear" slope="${b.toFixed(3)}"/></feComponentTransfer></filter></defs><g filter="url(#pl${id})">${svg}</g>`; }
/* foreground pavement + kerb (figures near camera never stand on the asphalt) */
function P_pave(top, L = null, X0 = -2600, X1 = 7400) { const f = (d, n) => L ? CITY.c(d, n, L) : d;
  let s = `<path d="M${X0} ${top + 20} H${X1} V${top + 700} H${X0}Z" fill="${f('#C9B79A', '#25224F')}"/><rect x="${X0}" y="${top}" width="${X1 - X0}" height="22" fill="${f('#E8DCC4', '#2E2A60')}" stroke="${PAL.ink}" stroke-width="4"/><rect x="${X0}" y="${top + 20}" width="${X1 - X0}" height="8" fill="${f('#B5A386', '#201D48')}"/>`;
  for (let x = X0; x < X1; x += 190) s += `<path d="M${x} ${top} v22" stroke="${PAL.ink}" stroke-width="2.5" opacity="0.5"/><path d="M${x + 60} ${top + 28} l-70 660" stroke="${f('#B5A386', '#201D48')}" stroke-width="3"/>`;
  return s; }
/* extras of ANY body with custom pose objects (person() passes object poses only to YOU-body extras) */
function P_extra(i, props) { const [rig, style] = PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length];
  return ({ YOU, VALE, HALE, PIP })[rig]({ seed: i * 1.7, marker: false, ...props, style: { ...style, ...(props.style || {}) } }); }
const P_rigOf = i => PEOPLE[((i % PEOPLE.length) + PEOPLE.length) % PEOPLE.length][0];
/* custom poses per body (B2). Look-up: head back. Phone raised to film. Typing (two states, alternated in small bursts). */
const P_SH = { YOU: [58, -188], VALE: [60, -262], HALE: [53, -187], PIP: [34, -124] };
function P_legs(rig) { return ({ YOU: YOU_POSES, VALE: VALE_POSES, HALE: HALE_POSES, PIP: PIP_POSES })[rig].idle.legs; }
function P_poseLookUp(rig) { const [sx, sy] = P_SH[rig];
  return { head: [0, -8, 0], L: [[-sx, sy], [-sx - 12, sy * 0.74], [-sx * 0.6, sy * 0.68], 'pocket'], R: [[sx, sy], [sx + 12, sy * 0.74], [sx * 0.6, sy * 0.68], 'fist', 0], legs: P_legs(rig) }; }
function P_posePhoneUp(rig) { const [sx, sy] = P_SH[rig];   // phone held up in front of the face, filming the sky
  return { head: [0, -5, 0], L: [[-sx, sy], [-sx - 10, sy * 0.74], [-sx * 0.55, sy * 0.68], 'rest', 0], R: [[sx, sy], [sx + 30, sy * 1.18], [sx * 0.25, sy * 1.42], 'fist', -160], legs: P_legs(rig) }; }
function P_poseType(rig, dl, dr, head = [0, 7, 0]) { const [sx, sy] = P_SH[rig], wy = sy * 0.53, ey = sy * 0.71;
  return { head, L: [[-sx, sy], [-sx - 26, ey - dl * 0.4], [-30, wy - dl], 'fist', 0], R: [[sx, sy], [sx + 26, ey - dr * 0.4], [30, wy - dr], 'fist', 0], legs: P_legs(rig) }; }
/* the tested typing rhythm (CT8 variant B): ≈ 3 Hz, wrist lift ≤ 5 units, bursts with pauses, glances up between bursts */
const P_nz = (t, s) => (Math.sin(t * 1.7 + s) + Math.sin(t * 2.9 + s * 2.3) * 0.6 + Math.sin(t * 4.3 + s * 3.1) * 0.3) / 1.9;
function P_typing(t, seed) { const b = Math.max(0, Math.min(1, (P_nz(t * 0.55, seed * 7.1) + 0.15) / 0.25)), f = 2 * Math.PI * (2.8 + 0.5 * Math.sin(seed)) * t + seed * 5;
  const glance = Math.max(0, 1 - b) * Math.max(0, P_nz(t * 0.4, seed + 3));
  return { dl: b * 5 * Math.max(0, Math.sin(f)), dr: b * 5 * Math.max(0, Math.sin(f + 2.1 + 0.4 * P_nz(t, seed))), head: [0, 7 - 10 * Math.min(1, glance * 2), 0] }; }
/* phone in hand, filming (a small screen glowing toward the face) */
function P_phoneGlow(x, y, k = 1, a = 1) { return lightPool(x, y, 120 * k, 110 * k, '#BFEFFF', 0.3 * a); }

/* ---------------- the street world after the blackout (shared by every later street shot: same clock as S02) ---------------- */
const P_TBa = c => c.t - c.lt + c.w('L022', 4);                  // TB: first frame the light starts to fall (absolute film time)
const P_SHIFT = 4.6;
const P_BRAKE = c => ({ tb: P_TBa(c) + P_SHIFT, a: 3.0, react: [0.8, 1.1, 1.4, 0.9, 1.25, 1.0], head: [3.8, 4.2, 4.6, 4.0, 4.4, 5.0] });
const P_darkP = c => P_e3((c.t - P_TBa(c)) / 2.0);
const P_LSB = c => { const p = P_darkP(c), u = c.t - P_TBa(c); return { light: 1 - p, lamps: clamp((u - 3.5) / 1.5), gold: 0, stars: 0.22 * p }; };
const P_night = (layer, extra = {}) => c => envLayer('city', layer, { t: c.t, ls: P_LSB(c), facade: 'v4.6', liveTraffic: true, lampT: c.t - P_TBa(c), ...extra });
const P_nightCars = c => envLayer('city', 'roadTraffic', { t: c.t + P_SHIFT, ls: P_LSB(c), brake: P_BRAKE(c) });
/* the story clock after Scene 2 (WITHOUT SUNLIGHT): base minutes at a reference line, then real time */
const P_storyClock = (c, ref, baseSecs, label = 'WITHOUT SUNLIGHT') => P_clockPill(baseSecs + (c.t - P_abs(c, ref)), label);

/* ---------------- diagram kit (the opening's SH130 / D_PLANETS language: navy, cream lines, mustard + coral accents) ---------------- */
function P_diagBg(c, title, sub) { let s = `<rect x="-900" y="-700" width="3720" height="2480" fill="#0B0A22"/>` + starfield(c.t, 0.35, 0.6, 2400, 1200);
  if (title) s += T(960, 170, title, 46, PAL.cream, { weight: 900, ls: 3 }); if (sub) s += T(960, 214, sub, 22, PAL.cream, { weight: 700, op: 0.65 }); return s; }
function P_arrow(x1, y1, x2, y2, col = PAL.mustard, w = 6, op = 1) { const a = Math.atan2(y2 - y1, x2 - x1), h = 18 + w;
  return `<g opacity="${op}"><path d="M${x1} ${y1} L${x2 - Math.cos(a) * h * 0.6} ${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M${x2} ${y2} L${x2 - Math.cos(a - 0.45) * h} ${y2 - Math.sin(a - 0.45) * h} L${x2 - Math.cos(a + 0.45) * h} ${y2 - Math.sin(a + 0.45) * h}Z" fill="${col}"/></g>`; }
function P_sunIcon(x, y, r, vis = 1, t = 0) { return vis <= 0.01 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${PAL.cream}" stroke-width="3" stroke-dasharray="6 8" opacity="0.5"/>` : sunDisc(x, y, r, t, { vis }); }
function P_earthIcon(x, y, r, lit = 1, t = 0) { return orbitEarth(x, y, r, { t, lit, lights: 1 - lit * 0.6, dir: [-1, -0.1] }); }
const P_tag = (x, y, txt, col = PAL.cream, size = 22) => T(x, y, txt, size, col, { weight: 900, ls: 3 });
const P_cornerNote = txt => T(960, 1056, txt, 17, PAL.cream, { weight: 800, ls: 3, op: 0.6 });   // below the caption band (captions sit ≈ 955–1015)
/* a cup of tea in hand (the S3-07 gag) */
const P_cup = (x, y, s = 1, steam = 0) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-16 -20 h32 l-4 26 h-24Z" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/><path d="M16 -14 q12 0 8 12 q-4 6 -10 4" stroke="${PAL.ink}" stroke-width="4" fill="none"/>` +
  (steam > 0 ? `<path d="M-4 -26 q6 -10 0 -20 q-6 -10 0 -18" stroke="#FFF" stroke-width="3" fill="none" opacity="${0.5 * steam}"/>` : '') + `</g>`;
