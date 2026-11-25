/* =====================================================================
   No. 03 — NEW CAST (director-approved 2026-11-25: "introduce new characters where needed")
   Built ONLY from the house rigs (VALE / HALE / YOU / PIP): same ink, cel, eyes, mouths, hands, proportions.
   Each new character = a rig + palette-only costume colours + a drawn accessory (headwear, apron, vest, beard)
   injected INSIDE the rig's own head / body groups so it follows every tilt, nod, breath and sway.

   ROSA     street-food vendor (40s)      VALE rig · teal top · cream apron · mustard headscarf
   DAUGHTER Rosa's daughter (the teal-hoodie kid, Pip's house design, unnamed)
   TOMAS    old fisherman (60s)           HALE rig · indigo sweater · mustard knit cap · grey stubble
   MAYA     turtle-patrol volunteer (20s) YOU rig (no beanie) · coral-free · teal vest over cream hoodie · bun
   IDRIS    elder (70s)                   HALE rig · cream long shirt · white cap · grey beard
   GRANDMA  Rosa's mother (70s)           VALE rig · indigo cardigan · grey bun · reading glasses
   Hand props: hold(svg) placed at the pose's right wrist (inside the body group).
   ===================================================================== */

/* find the head group (the <g> that directly encloses the head ellipse path) and append acc inside it, on top */
function _injectHead(svg, headD, acc) {
  const at = svg.indexOf(`d="${headD}"`); if (at < 0 || !acc) return svg;
  const re = /<g\b[^>]*>|<\/g>/g; const stack = []; let m, head = -1;
  while ((m = re.exec(svg))) {
    if (m.index > at && head < 0) head = stack[stack.length - 1];
    if (m[0][1] === '/') { const open = stack.pop(); if (open === head && head >= 0) return svg.slice(0, m.index) + acc + svg.slice(m.index); }
    else stack.push(m.index);
  }
  return svg;
}
/* append acc inside the rig's alive() group (after the front arm): for props held in hand and body accessories on top */
function _injectBody(svg, acc) {
  if (!acc) return svg;
  const scaled = svg.startsWith('<g transform="scale(');
  let i = svg.length; for (let n = 0; n < (scaled ? 2 : 1); n++) i = svg.lastIndexOf('</g>', i - 1);
  return svg.slice(0, i) + acc + svg.slice(i);
}
/* append acc inside the alive group BEFORE the head+front arm can't be targeted, so body overlays (apron, vest) are
   drawn right after the torso by injecting before the head group instead */
function _injectBeforeHead(svg, headD, acc) {
  const at = svg.indexOf(`d="${headD}"`); if (at < 0 || !acc) return svg;
  const re = /<g\b[^>]*>|<\/g>/g; const stack = []; let m;
  while ((m = re.exec(svg))) { if (m.index > at) return svg.slice(0, stack[stack.length - 1]) + acc + svg.slice(stack[stack.length - 1]); if (m[0][1] === '/') stack.pop(); else stack.push(m.index); }
  return svg;
}
const _HD = { VALE: () => ellipseD(0, 0, 50, 54), HALE: () => ellipseD(0, 0, 56, 54), YOU: () => ellipseD(0, 0, 60, 57), PIP: () => ellipseD(0, 0, 54, 52) };
const _wrist = (P, side = 'R') => (P && P[side] ? P[side][2] : [60, -140]);

/* --- arm swing for walking: returns a pose object (VALE / HALE / YOU rigs) from a base pose + phase --- */
function walkArms(base, phase, amt = 1) {
  const P = JSON.parse(JSON.stringify(base)), s = Math.sin(phase) * amt;
  const sw = (A, k) => { if (!A || A[3] === 'pocket' || A[5] === 'back') return; A[1] = [A[1][0] + 14 * k, A[1][1]]; A[2] = [A[2][0] + 30 * k, A[2][1] - Math.abs(k) * 8]; };
  sw(P.L, s); sw(P.R, -s); return P;
}

/* ------------------------------ accessories ------------------------------ */
const ACC = {
  headscarf: (col, rx = 50) => `<path d="M${-rx - 8} -6 C ${-rx - 14} -70, ${rx + 14} -74, ${rx + 8} -8 C ${rx * 0.6} -30, ${-rx * 0.6} -30, ${-rx - 8} -6Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${-rx + 6} -40 C -10 -56, 20 -58, ${rx - 4} -42" stroke="${shadeColor(col, 0.82)}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M${rx - 2} -30 C ${rx + 26} -42, ${rx + 34} -18, ${rx + 18} -8 C ${rx + 30} 4, ${rx + 18} 18, ${rx + 6} 8" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="${rx + 8}" cy="-22" r="9" fill="${shadeColor(col, 0.88)}" stroke="${K}" stroke-width="4"/>`,
  knitCap: (col, rx = 56) => `<path d="M${-rx - 4} -18 C ${-rx - 6} -80, ${rx + 6} -84, ${rx + 4} -20Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${-rx - 8} -30 C -20 -44, 20 -44, ${rx + 8} -32 L ${rx + 8} -10 C 20 -22, -20 -22, ${-rx - 8} -8Z" fill="${shadeColor(col, 0.85)}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-30 -34 v18 M-10 -37 v20 M10 -37 v20 M30 -34 v18" stroke="${K}" stroke-width="2.5" opacity="0.3"/>`,
  kufi: (col, rx = 56) => `<path d="M${-rx + 2} -24 C ${-rx + 2} -70, ${rx - 2} -70, ${rx - 2} -24 C 20 -32, -20 -32, ${-rx + 2} -24Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M${-rx + 10} -40 H${rx - 10}" stroke="${shadeColor(col, 0.85)}" stroke-width="4" stroke-dasharray="6 6"/>`,
  beard: (col) => `<path d="M-44 20 C -46 70, -16 92, 2 92 C 22 92, 48 70, 46 20 C 34 44, 20 50, 2 50 C -16 50, -34 44, -44 20Z" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`,
  stubble: () => `<path d="M-40 26 C -30 58, 34 58, 42 26" stroke="${K}" stroke-width="10" fill="none" opacity="0.12" stroke-linecap="round"/>`,
  greyBun: (col, rx = 50) => `<path d="M${-rx - 4} -4 C ${-rx - 8} -70, ${rx + 8} -72, ${rx + 4} -4 C ${rx * 0.5} -36, ${-rx * 0.5} -36, ${-rx - 4} -4Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><circle cx="4" cy="-66" r="20" fill="${col}" stroke="${K}" stroke-width="5"/>`,
  glasses: () => [[-20, 2], [22, 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#BFE8F0" opacity="0.18"/><circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${K}" stroke-width="4.5"/>`).join('') + `<path d="M-3 0 h8" stroke="${K}" stroke-width="4"/>`,
  mayaBun: (col) => `<path d="M-61 -6 C -68 -74, 68 -78, 61 -6 C 46 -34, 20 -38, 4 -30 C -16 -40, -44 -34, -61 -6Z" fill="${col}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><circle cx="14" cy="-76" r="24" fill="${col}" stroke="${K}" stroke-width="5"/><path d="M-6 -70 q20 -10 40 0" stroke="${PAL.teal}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  /* body overlays, rig-local coordinates (feet at 0,0) */
  apronVale: (col) => `<path d="M-40 -238 C -42 -200, -50 -160, -58 -112 L 58 -112 C 50 -160, 42 -200, 40 -238 C 20 -230, -20 -230, -40 -238Z" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-26 -150 h52 v26 h-52Z" fill="${shadeColor(col, 0.9)}" stroke="${K}" stroke-width="3.5"/><path d="M-44 -196 H44" stroke="${shadeColor(col, 0.75)}" stroke-width="5"/>`,
  vestYou: (col) => `<path d="M-60 -196 C -70 -160, -72 -120, -68 -100 L -22 -100 L -18 -190Z M60 -196 C 70 -160, 72 -120, 68 -100 L 22 -100 L 18 -190Z" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-62 -140 H-22 M22 -140 H62" stroke="${PAL.cream}" stroke-width="7"/><path d="M-62 -140 H-22 M22 -140 H62" stroke="${K}" stroke-width="2" opacity="0.4"/>`,
  shirtLongHale: (col) => `<path d="M-62 -110 C -66 -90, -70 -60, -72 -40 L 70 -40 C 68 -60, 64 -90, 60 -110Z" fill="${col}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-60 -76 H58" stroke="${shadeColor(col, 0.85)}" stroke-width="3"/>`,
};

/* ------------------------------ hand props (drawn at a wrist, local coords) ------------------------------ */
const PROP = {
  phone: (lit = 1) => `<rect x="-14" y="-30" width="28" height="48" rx="6" fill="${K}"/><rect x="-11" y="-26" width="22" height="38" rx="3" fill="${lerpColor('#2A2860', '#BFEFFF', lit)}"/>`,
  torch: (on = 1, col = '#FFF6D8') => `<rect x="-9" y="-46" width="18" height="40" rx="5" fill="${PAL.indigo}" stroke="${K}" stroke-width="4"/><rect x="-12" y="-56" width="24" height="14" rx="3" fill="${PAL.cream}" stroke="${K}" stroke-width="4"/>` + (on > 0 ? `<circle cx="0" cy="-58" r="10" fill="${col}" opacity="${on}"/>` : ''),
  spatula: () => `<path d="M0 0 L36 -70" stroke="${PAL.indigo}" stroke-width="8" stroke-linecap="round"/><path d="M28 -66 l26 -12 l10 20 l-26 12Z" fill="#B9B2A6" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`,
  bucket: (n = 0) => { let s = `<path d="M-30 -10 Q0 -64 30 -10" stroke="${K}" stroke-width="5" fill="none"/><path d="M-36 -8 L-28 58 L28 58 L36 -8Z" fill="${PAL.teal}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="0" cy="-8" rx="36" ry="9" fill="${shadeColor(PAL.teal, 0.7)}" stroke="${K}" stroke-width="4"/>`;
    for (let i = 0; i < n; i++) s += `<ellipse cx="${-18 + i * 12}" cy="${-12 - (i % 2) * 5}" rx="8" ry="6" fill="#3E4A3A" stroke="${K}" stroke-width="2.5"/>`; return s; },
  lamp: (on = 1) => `<rect x="-14" y="-10" width="28" height="44" rx="6" fill="${PAL.cream}" stroke="${K}" stroke-width="4"/><path d="M-10 -10 Q0 -34 10 -10" stroke="${K}" stroke-width="4" fill="none"/>` + (on > 0 ? `<rect x="-9" y="-4" width="18" height="30" rx="4" fill="#FFE7B0" opacity="${on}"/><circle cx="0" cy="12" r="60" fill="url(#bokehG)" opacity="${0.6 * on}"/>` : ''),
  ringLight: (on = 1) => `<circle cx="0" cy="-60" r="44" fill="none" stroke="${K}" stroke-width="16"/><circle cx="0" cy="-60" r="44" fill="none" stroke="${lerpColor('#8C88B0', '#FFFDF6', on)}" stroke-width="9"/><path d="M0 -16 V0" stroke="${K}" stroke-width="5"/>` + (on > 0 ? `<circle cx="0" cy="-60" r="110" fill="url(#bokehG)" opacity="${0.8 * on}"/>` : ''),
  net: () => `<path d="M0 0 C 40 30, 70 60, 60 110 C 20 120, -20 100, -30 60 C -24 30, -12 10, 0 0Z" fill="none" stroke="${PAL.cream}" stroke-width="3"/><path d="M-20 40 L50 50 M-24 70 L58 80 M10 10 L-10 110 M30 20 L20 116" stroke="${PAL.cream}" stroke-width="2" opacity="0.8"/>`,
  hatchling: () => `<ellipse cx="0" cy="0" rx="10" ry="7" fill="#3E4A3A" stroke="${K}" stroke-width="2.5"/><circle cx="11" cy="-2" r="4" fill="#3E4A3A" stroke="${K}" stroke-width="2"/>`,
};

/* ------------------------------ the characters ------------------------------ */
function _build(rig, base, p, o) {
  const fn = { VALE, HALE, YOU, PIP }[rig], poses = { VALE: VALE_POSES, HALE: HALE_POSES, YOU: YOU_POSES, PIP: PIP_POSES }[rig];
  let P = typeof p.pose === 'object' ? p.pose : (poses[p.pose || 'idle'] || poses.idle);
  if (p.walk != null && p.swing !== false) P = walkArms(P, p.walk, p.swingAmt ?? 1);
  let s = fn({ marker: false, ...p, pose: P, style: { ...base, ...(p.style || {}) } });
  const hd = _HD[rig]();
  if (o.body) s = _injectBeforeHead(s, hd, o.body);
  if (o.head) s = _injectHead(s, hd, o.head);
  if (p.hold) { const [wx, wy] = _wrist(P, p.holdSide || 'R'); s = _injectBody(s, `<g transform="translate(${wx},${wy}) rotate(${p.holdRot || 0})">${p.hold}</g>`); }
  return s;
}
function ROSA(p = {}) {
  return _build('VALE', { mic: false, blazer: PAL.teal, shirt: PAL.cream, trousers: PAL.indigo, skin: SKIN.c, hair: '#2A1B14' }, p,
    { head: ACC.headscarf(PAL.mustard), body: ACC.apronVale(PAL.cream) });
}
function SON(p = {}) {   // the recorded narration says "her son": Pip's rig, buns removed, short boy's hair (palette only)
  const hair = '#2A1B14'; let s = _build('PIP', { hoodie: PAL.teal, pants: PAL.indigo, skin: SKIN.c, hair }, p, {
    head: `<path d="M-54 -18 C -60 -62, -20 -78, 6 -74 C 34 -78, 62 -60, 54 -16 C 44 -40, 26 -46, 10 -40 C -8 -48, -36 -42, -54 -18Z" fill="${hair}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-20 -70 l -8 -14 l 18 8 M8 -74 l 2 -16 l 12 14 M30 -70 l 12 -10 l 0 16" fill="${hair}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>` });
  return s.replace(/<circle cx="-46" cy="-52" r="22"[^>]*\/>/g, '').replace(/<circle cx="46" cy="-52" r="22"[^>]*\/>/g, ''); }
const DAUGHTER = SON;
function TOMAS(p = {}) {
  return _build('HALE', { skin: SKIN.b, cardigan: PAL.indigo, shirt: PAL.cream, trousers: '#3A3A4A', shoe: '#5A3A2A', grey: '#E6E1D6' }, p,
    { head: ACC.knitCap(PAL.mustard) + ACC.stubble() });
}
function MAYA(p = {}) {
  return _build('YOU', { hoodie: PAL.cream, jeans: PAL.indigo, skin: SKIN.d, hairStyle: 'short', hair: '#1A110C', shoe: PAL.white }, p,
    { head: ACC.mayaBun('#1A110C'), body: ACC.vestYou(PAL.teal) });
}
function IDRIS(p = {}) {
  return _build('HALE', { skin: SKIN.d, cardigan: PAL.cream, shirt: PAL.white, trousers: PAL.cream, shoe: '#5A3A2A', grey: '#E6E1D6' }, p,
    { head: ACC.kufi(PAL.white) + ACC.beard('#E6E1D6'), body: ACC.shirtLongHale(PAL.cream) });
}
function GRANDMA(p = {}) {
  return _build('VALE', { mic: false, blazer: PAL.indigo, shirt: PAL.cream, trousers: '#3A3A4A', skin: SKIN.b, hair: '#CFC8BA' }, p,
    { head: `<circle cx="4" cy="-64" r="22" fill="#E6E1D6" stroke="${K}" stroke-width="5"/>` + ACC.glasses() });
}
const NEWCAST = { ROSA, SON, TOMAS, MAYA, IDRIS, GRANDMA };
