/* =====================================================================================================================
   PERFORMANCE KIT (character-performance pass, 18 Nov 2026) — builds acting on top of the approved rigs; no redesigns.
   Everything here only drives parameters the rigs already have (expression, blink, look, nod, pose objects, squash/lean),
   so the cast keeps its exact drawings, proportions and palette.
     PF_blink(t, seed)          natural blinking (~every 2.5–5 s, 0.14 s), deterministic per character
     PF_k(keys, t, d)           eased keyframes for numbers / arrays / pose objects  [[t, value], …]
     PF(spec, t, seed)          → props {expression, blink, look, nod, pose, squash, lean, energy} from a small acting spec:
                                  expr [[t,'neutral'],[t,'shocked']] (blink across each change) · look [[t,[x,y]]] (quick
                                  saccades, d 0.16) · pose [[t, poseObj|name]] (+ set) · nod number | keys · take t0 (+ amt)
                                  · lean keys · lids keys (0 open → 1 shut, for tiredness / dozing) · energy
     PF_arm(rig, side, hand, elbowOut, type, ang)    one arm reaching to a point in BODY coordinates (feet = 0,0)
     PF_pose(rig, {L, R, head, legs})                build a pose object from arm specs (null = the rig's idle arm)
     Ready poses (per rig): PF_mouthCover · PF_handsToFace · PF_handOnChest · PF_hugSelf · PF_chin · PF_shade (shade eyes)
                            · PF_reachOpen (palm out) · PF_armAround (arm to a neighbour's shoulder) · PF_holdHands
   Body landmarks (feet at 0,0): head centre y — YOU −268 · VALE −358 · HALE −232 · PIP −186; shoulders from P_SH.
   ===================================================================================================================== */
const PF_HEAD = { YOU: -268, VALE: -358, HALE: -232, PIP: -186 };
const PF_SETS = () => ({ YOU: YOU_POSES, VALE: VALE_POSES, HALE: HALE_POSES, PIP: PIP_POSES });
const PF_ez = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function PF_blink(t, seed = 0) { const r = rng(Math.floor(seed * 97) + 5); let tt = r() * 2.2;
  while (tt < t + 0.2) { const d = t - tt; if (d >= 0 && d < 0.14) return Math.sin(d / 0.14 * Math.PI); tt += 2.5 + r() * 2.5; }
  return 0; }
function PF_k(keys, t, d = 0.3) { if (!keys || !keys.length) return undefined; let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [tk, v] = keys[i]; if (t < tk) break; cur = poseMix(keys[i - 1][1], v, PF_ez((t - tk) / d)); if (t - tk < d) return cur; cur = v; }
  return cur; }
function PF(spec, t, seed = 0) {
  const o = {}; let blink = spec.noBlink ? 0 : PF_blink(t, seed);
  if (spec.expr) { const e = emotion(spec.expr, t); o.expression = e.expression; blink = Math.max(blink, e.blink); } else if (spec.expression) o.expression = spec.expression;
  if (spec.lids) blink = Math.max(blink, PF_k(spec.lids, t, spec.lidsD ?? 0.5));
  o.blink = blink;
  if (spec.look) o.look = PF_k(spec.look, t, spec.lookD ?? 0.16);
  if (spec.pose) { const S = spec.set || {}; const R = spec.pose.map(([tk, v]) => [tk, typeof v === 'string' ? S[v] : v]); o.pose = PF_k(R, t, spec.poseD ?? 0.45); }
  if (spec.nod != null) o.nod = typeof spec.nod === 'number' ? nod(t, spec.nod) : PF_k(spec.nod, t, 0.3);
  if (spec.headTilt) o.nod = (o.nod || 0) + PF_k(spec.headTilt, t, spec.headD ?? 0.5);
  if (spec.take != null) o.squash = take(t, spec.take, spec.takeAmt ?? 1);
  if (spec.lean) o.lean = PF_k(spec.lean, t, spec.leanD ?? 0.6);
  if (spec.energy != null) o.energy = spec.energy;
  return o; }
/* arm to a target point (body coords); elbow pushed outward by `out` (px) for a natural bend */
function PF_arm(rig, side, hand, out = 26, type = 'open', ang = 0) { const [sx, sy] = P_SH[rig], S = [side * sx, sy];
  const mx = (S[0] + hand[0]) / 2, my = (S[1] + hand[1]) / 2, dx = hand[0] - S[0], dy = hand[1] - S[1], n = Math.hypot(dx, dy) || 1;
  const px = -dy / n, py = dx / n, sgn = side * (px >= 0 ? 1 : -1);
  return [S, [mx + px * out * sgn, my + py * out * sgn], hand, type, ang]; }
function PF_pose(rig, { L = null, R = null, head = null, legs = null } = {}) { const idle = PF_SETS()[rig].idle;
  return { head: head || idle.head, L: L || idle.L, R: R || idle.R, legs: legs || idle.legs }; }
const PF_hy = rig => PF_HEAD[rig];
/* ready-made emotional poses (all in each rig's own proportions) */
const PF_mouthCover = rig => { const h = PF_hy(rig); return PF_pose(rig, { R: PF_arm(rig, 1, [10, h + 40], 30, 'open', -150), head: [0, 4, -4] }); };          // shock: hand over mouth
const PF_handsToFace = rig => { const h = PF_hy(rig); return PF_pose(rig, { L: PF_arm(rig, -1, [-44, h + 30], 28, 'open', 120), R: PF_arm(rig, 1, [44, h + 30], 28, 'open', -120), head: [0, 4, 0] }); };   // disbelief
const PF_handOnChest = rig => { const [sx, sy] = P_SH[rig]; return PF_pose(rig, { R: PF_arm(rig, 1, [-6, sy + 40], 26, 'open', -170) }); };                  // relief / moved
const PF_hugSelf = rig => { const [sx, sy] = P_SH[rig]; return PF_pose(rig, { L: PF_arm(rig, -1, [sx * 0.7, sy + 50], 24, 'clutch', 0), R: PF_arm(rig, 1, [-sx * 0.7, sy + 62], 24, 'clutch', 180) }); };   // cold / afraid
const PF_chin = rig => { const h = PF_hy(rig); return PF_pose(rig, { R: PF_arm(rig, 1, [14, h + 62], 34, 'fist', -100), head: [0, 2, 6] }); };                  // thinking
const PF_shade = rig => { const h = PF_hy(rig); return PF_pose(rig, { R: PF_arm(rig, 1, [6, h - 72], 44, 'open', -175), head: [0, -6, 0] }); };              // shading eyes, looking up
const PF_reachOpen = (rig, side = 1, k = 1) => { const [sx, sy] = P_SH[rig]; return PF_pose(rig, { [side > 0 ? 'R' : 'L']: PF_arm(rig, side, [side * (sx + 90 * k), sy + 10], -16, 'open', side > 0 ? -10 : 190) }); };   // palm out
const PF_armAround = (rig, side, dx, dy = 0) => { const [sx, sy] = P_SH[rig]; return PF_pose(rig, { [side > 0 ? 'R' : 'L']: PF_arm(rig, side, [dx, sy + dy], -30, 'open', side > 0 ? 20 : 160) }); };   // hand on a neighbour's shoulder (dx in body px)
const PF_holdHand = (rig, side, dx, dy) => { const [sx, sy] = P_SH[rig]; return PF_arm(rig, side, [dx, dy], 20, 'fist', 0); };
/* small helpers for acting beats */
const PF_shiver = (t, amt = 1) => Math.sin(t * 38) * 0.6 * amt + Math.sin(t * 23) * 0.4 * amt;   // degrees of lean jitter (cold)
const PF_breath = (t, k = 1) => Math.sin(t * 1.4) * 1.2 * k;                                        // a visible deep breath (lean)

/* ---------------- PRESENTER SPEECH (review v4): Vale's mouth follows the director's VO on her on-camera lines only ----------------
   PF_talkAt(c, ids)  → [open 0..1, wide 0..1] for the line playing now (from PF_VIS, measured from the real recording), or null
   PF_vale(c, props, ids) castView('VALE', …) with the speech mouth applied for that one drawing (no other character is affected)
   Speech shapes keep Vale's design: a soft dark mouth whose height follows the jaw opening, width follows wide/round vowels,
   upper teeth and tongue appear only on open vowels; when the voice pauses the mouth closes into her expression's own shape. */
var PF_TALK = null;
const PF_mouth0 = window.mouth;
window.mouth = function (type, cx, cy, s = 1) {
  const T = PF_TALK; if (!T || T[0] < 0.07) return PF_mouth0(type, cx, cy, s);
  const [o, w] = T, smile = /smile|joy|smirk/.test(type) ? 1 : 0, rx = (9 + 7 * w - 3 * o * (1 - w)) * s, ry = (2.5 + 12 * o) * s, cyy = cy + ry * 0.35;
  let m = `<path d="M${cx - rx} ${cyy - ry * 0.25} Q${cx} ${cyy - ry * (0.9 + 0.3 * smile)} ${cx + rx} ${cyy - ry * 0.25} Q${cx + rx * 0.9} ${cyy + ry} ${cx} ${cyy + ry} Q${cx - rx * 0.9} ${cyy + ry} ${cx - rx} ${cyy - ry * 0.25}Z" fill="${K}"/>`;
  if (o > 0.28) m += `<path d="M${cx - rx * 0.7} ${cyy - ry * 0.55} Q${cx} ${cyy - ry * 0.75} ${cx + rx * 0.7} ${cyy - ry * 0.55} L${cx + rx * 0.6} ${cyy - ry * 0.25} Q${cx} ${cyy - ry * 0.35} ${cx - rx * 0.6} ${cyy - ry * 0.25}Z" fill="#FFFDF6"/>`;
  if (o > 0.45) m += `<ellipse cx="${cx}" cy="${cyy + ry * 0.62}" rx="${rx * 0.5}" ry="${ry * 0.28}" fill="${PAL.coral}"/>`;
  return m; };
function PF_talkAt(c, ids) { if (typeof PF_VIS === 'undefined') return null;
  for (const id of ids) { const V = PF_VIS[id]; if (!V) continue; const u = c.t - P_abs(c, id); if (u < 0) continue; const k = Math.floor(u * 30) + 1;   // one frame of anticipation
    if (k < V.o.length) { const a = +V.o[k] / 9, b = +V.o[Math.min(V.o.length - 1, k + 1)] / 9, f = u * 30 - Math.floor(u * 30); return [a + (b - a) * f, +V.w[k] / 9]; } }
  return null; }
function PF_vale(c, props, ids) { PF_TALK = PF_talkAt(c, ids); try { return castView('VALE', props); } finally { PF_TALK = null; } }
