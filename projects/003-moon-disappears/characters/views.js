/* =====================================================================
   STANDARD CHARACTER ANGLES — three-quarter ('tq') and side views for YOU, VALE, HALE, PIP
   Approved by the director (Checkpoint 5): YOU 2026-11-16; VALE/HALE/PIP method approved, "proceed with the standard
   additional angles" 2026-11-16. Built ONLY from each character's own house-rig parts (eyes, brows, mouths, hands,
   limbs, cel, palette, line weight) — exact facial identity, clothing and proportions; no redesign.
   Front view = the house rig itself. Facing left = mirror with place(..., flip=true).
   Usage in scenes:  castView('VALE', { view: 'tq', expression: 'happy', t: c.t })   (view: 'front' | 'tq' | 'side')
   Character scale (×1.15) is applied like castkit. Episode asset; candidate for engine/2d after the episode.
   ===================================================================== */
function YOU_VIEW(p = {}) {
  const S = { ...YOU_STYLE, ...(p.style || {}) }, F = FACE[p.expression || 'neutral'], view = p.view || 'tq';
  const t = p.t || 0, br = Math.sin(t * 2) * 2, look = p.look || [0.6, 0], blink = p.blink || 0;
  const eo = { ...F.eye, lid: Math.max(F.eye.lid || 0, blink), skin: S.skin, look };
  const shoe = (x, s = 1) => `<g transform="translate(${x},0) scale(${s},1)"><path d="M-30 0 C -34 -14, -24 -24, -10 -24 L6 -24 C 26 -22, 40 -10, 38 0 Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-30 -5 H38" stroke="${K}" stroke-width="4"/><path d="M-30 0 H38 v-5 H-30Z" fill="${PAL.coral}"/></g>`;
  const arm = (A, far) => { const [sh, el, wr, ht, ho] = A, ang = angleOf(el, wr) + (ho || 0), col = far ? shadeColor(S.hoodie, 0.86) : S.hoodie;
    return limb(sh, el, wr, col, 34) + `<circle cx="${wr[0]}" cy="${wr[1]}" r="16" fill="${col}" stroke="${K}" stroke-width="5"/>` +
      hand(ht, wr[0] + Math.cos(ang * Math.PI / 180) * 10, wr[1] + Math.sin(ang * Math.PI / 180) * 10, ang, far ? shadeColor(S.skin, 0.88) : S.skin, 1.1); };
  let body = '', h = '';
  if (view === 'tq') {
    // legs: far leg (screen-left) slightly darker; both feet point toward +x
    body += limb([-14, -96], [-18, -55], [-20, -14], shadeColor(S.jeans, 0.85), 30) + limb([22, -96], [24, -55], [26, -14], S.jeans, 30);
    body += shoe(-20, 0.9) + shoe(28);
    body += arm([[-42, -190], [-60, -142], [-40, -110], 'rest', 0], true);              // far arm, partly hidden by the torso
    const torso = `M-44 ${-200 + br} C -62 -190, -66 -150, -62 -112 L -58 -84 L 70 -84 C 74 -100, 78 -130, 74 -160 C 70 -190, 56 ${-206 + br}, 30 ${-212 + br} C 0 ${-216 + br}, -30 ${-210 + br}, -44 ${-200 + br}Z`;
    body += `<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -18, -4, 0.22);
    body += `<path d="M-58 -100 H70 L70 -84 H-58Z" fill="${PAL.shade}" opacity="0.14"/><path d="M-60 -100 H72" stroke="${K}" stroke-width="4"/>`;
    body += `<path d="M-16 -150 C -14 -116, 54 -116, 58 -150 Z" fill="none" stroke="${K}" stroke-width="4"/>`;           // pouch, turned
    body += `<path d="M10 -196 v32 M28 -196 v28" stroke="${K}" stroke-width="4" stroke-linecap="round"/><circle cx="10" cy="-162" r="4" fill="${K}"/><circle cx="28" cy="-166" r="4" fill="${K}"/>`;
    body += `<path d="M-52 -208 C -54 -238, 44 -238, 40 -206 C 20 -196, -34 -196, -52 -208Z" fill="${shadeColor(S.hoodie, 0.9)}" stroke="${K}" stroke-width="5"/>`;
    // head — features slide toward the facing side, far eye foreshortened, one ear at the back
    const headD = ellipseD(4, 0, 58, 57);
    h += `<circle cx="-50" cy="6" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>` + cel(headD, -18, -6, 0.22);
    h += castShadow(`M-56 -28 C -16 -10, 24 -10, 64 -28 L64 -60 L-56 -60Z`, 0.28, headD) + castShadow(`M-30 40 C -10 66, 30 66, 50 40 L50 80 L-30 80Z`, 0.3);
    h += `<path d="M-20 -30 C -10 -38, 6 -38, 14 -32" stroke="${S.hair}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    h += eye(-2, 2, { ...eo, rx: 12.5, ry: 20 }) + eye(36, 2, eo);
    h += `<path d="M${54 + look[0] * 2} 12 q10 8 -2 14" stroke="${K}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.7"/>`;
    h += mouth(F.mouth, 30, 38, 0.92);
    h += g(`<path d="M-62 -22 C -70 -100, 66 -108, 62 -30 Z" fill="${S.beanie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-66 -40 C -20 -56, 30 -56, 66 -44 L 66 -18 C 30 -30, -20 -30, -66 -14 Z" fill="${shadeColor(S.beanie, 0.88)}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-30 -46 v24 M-8 -49 v26 M14 -50 v26 M36 -48 v26 M56 -45 v24" stroke="${K}" stroke-width="2.5" opacity="0.35"/>
      <circle cx="-4" cy="-96" r="14" fill="${S.beanie}" stroke="${K}" stroke-width="5"/>`, `translate(6,-22) rotate(-6,0,-40)`);
    h += brow(-2, -26, -1, { ...F.brow, len: 28, w: 11 }) + brow(36, -26, 1, { ...F.brow, len: 36, w: 11 });
    body += g(h, `translate(${6},-268)`);
    body += arm([[50, -190], [66, -140], [56, -104], 'rest', 0]);                              // near arm
  } else { // side (profile facing +x)
    body += limb([-6, -96], [-4, -55], [-12, -14], shadeColor(S.jeans, 0.85), 30) + shoe(-6, 0.92);
    body += limb([6, -96], [10, -55], [10, -14], S.jeans, 30) + shoe(14);
    const torso = `M-40 ${-198 + br} C -54 -180, -56 -140, -52 -112 L -50 -84 L 52 -84 C 58 -100, 62 -130, 56 -160 C 50 -186, 30 ${-208 + br}, 4 ${-210 + br} C -16 ${-210 + br}, -32 ${-206 + br}, -40 ${-198 + br}Z`;
    body += `<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -16, -4, 0.22);
    body += `<path d="M-50 -100 H52 L54 -84 H-50Z" fill="${PAL.shade}" opacity="0.14"/><path d="M-52 -100 H54" stroke="${K}" stroke-width="4"/>`;
    body += `<path d="M30 -150 C 46 -140, 50 -120, 46 -110" stroke="${K}" stroke-width="4" fill="none"/>`;                    // pouch edge
    body += `<path d="M34 -198 v30" stroke="${K}" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="-166" r="4" fill="${K}"/>`;
    body += `<path d="M-56 -200 C -64 -236, 10 -244, 18 -210 C 0 -196, -40 -192, -56 -200Z" fill="${shadeColor(S.hoodie, 0.9)}" stroke="${K}" stroke-width="5"/>`; // hood
    const headD = `M0 -57 C 32 -57, 58 -34, 58 -4 C 70 0, 76 14, 66 22 C 62 26, 58 26, 56 26 C 56 42, 44 56, 10 57 C -32 57, -58 32, -58 0 C -58 -32, -32 -57, 0 -57Z`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(headD, -18, -6, 0.22);
    h += castShadow(`M-60 -30 C -20 -12, 30 -12, 70 -30 L70 -60 L-60 -60Z`, 0.28, headD) + castShadow(`M-20 44 C 0 66, 30 62, 46 44 L46 80 L-20 80Z`, 0.3);
    h += `<ellipse cx="-24" cy="8" rx="11" ry="16" fill="${shadeColor(S.skin, 0.93)}" stroke="${K}" stroke-width="5"/><path d="M-20 0 C -30 2, -30 14, -20 16" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; // ear (C-shape, behind the jaw line)
    h += `<path d="M24 -30 C 32 -38, 46 -36, 52 -28" stroke="${S.hair}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    h += eye(38, 2, { ...eo, rx: 11, ry: 20, look: [Math.max(0.5, look[0]), look[1]] });
    h += mouth(F.mouth, 44, 38, 0.72);
    h += g(`<path d="M-62 -18 C -72 -100, 60 -112, 64 -28 Z" fill="${S.beanie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-68 -36 C -20 -54, 30 -56, 68 -44 L 68 -18 C 30 -30, -20 -28, -68 -10 Z" fill="${shadeColor(S.beanie, 0.88)}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M-44 -40 v24 M-20 -46 v26 M4 -48 v26 M28 -48 v26 M52 -46 v24" stroke="${K}" stroke-width="2.5" opacity="0.35"/>
      <circle cx="-22" cy="-94" r="14" fill="${S.beanie}" stroke="${K}" stroke-width="5"/>`, `translate(0,-22) rotate(-10,0,-40)`);
    h += brow(38, -26, 1, { ...F.brow, len: 26, w: 11 });
    body += g(h, `translate(4,-268)`);
    body += arm([[4, -190], [10, -140], [20, -102], 'rest', 10]);
  }
  let out = alive(withRim(body, p.rimLightColor, p.rimSide || 1), p, F);
  out = `<ellipse cx="0" cy="4" rx="84" ry="13" fill="#000" opacity="0.28"/>` + out;
  if (p.marker !== false) out += g(marker({ t, ...(p.marker || {}) }), `translate(${view === 'tq' ? 6 : 4},-418)`);
  const k = (typeof window !== 'undefined' && +window.CHAR_SCALE) || 1;
  return k === 1 ? out : `<g transform="scale(${k})">${out}</g>`;
}

/* ===================================================================================================================
   VALE · HALE · PIP — three-quarter ('tq') and side views, same approved method as YOU_VIEW:
   features slide toward the facing side (+x), far eye/lens foreshortened, one ear (if visible) at the back,
   side = head path with a nose bump + one eye. Every shape, colour and proportion is copied from the house rig.
   =================================================================================================================== */
const _scale = out => { const k = (typeof window !== 'undefined' && +window.CHAR_SCALE) || 1; return k === 1 ? out : `<g transform="scale(${k})">${out}</g>`; };
const _eo = (F, S, p, extra = {}) => ({ ...F.eye, lid: Math.max(F.eye.lid || 0, p.blink || 0), skin: S.skin, look: p.look || [0.6, 0], ...extra });

function VALE_VIEW(p = {}) {
  const S = { ...VALE_STYLE, ...(p.style || {}) }, F = FACE[p.expression || 'neutral'], view = p.view || 'tq', t = p.t || 0, br = Math.sin(t * 2) * 2;
  const shoe = (x, s = 1) => `<g transform="translate(${x},0) scale(${s},1)"><path d="M-14 0 L-14 -18 L8 -18 L40 -2 L40 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>`;
  const arm = (A, far) => { const [sh, el, wr, ht, ho] = A, ang = angleOf(el, wr) + (ho || 0), col = far ? shadeColor(S.blazer, 0.84) : S.blazer;
    return limb(sh, el, wr, col, 26) + hand(ht, wr[0] + Math.cos(ang * Math.PI / 180) * 8, wr[1] + Math.sin(ang * Math.PI / 180) * 8, ang, far ? shadeColor(S.skin, 0.88) : S.skin, 1.0); };
  let b = '', h = '';
  if (view === 'tq') {
    b += limb([-12, -150], [-16, -80], [-14, -14], shadeColor(S.trousers, 0.85), 28) + limb([22, -150], [26, -80], [28, -14], S.trousers, 28) + shoe(-14, 0.9) + shoe(28);
    b += arm([[-46, -262], [-62, -200], [-44, -150], 'rest', 0], true);
    const torso = `M-56 ${-268 + br} L-48 ${-280 + br} L62 ${-280 + br} L72 ${-268 + br} L62 -220 C 54 -196, 50 -178, 56 -140 L 60 -128 L -48 -128 L -44 -140 C -38 -178, -42 -196, -48 -220 Z`;
    b += `<path d="${torso}" fill="${S.blazer}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -16, -4, 0.22);
    b += `<path d="M-4 -280 L12 -214 L28 -280Z" fill="${S.shirt}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
    b += `<path d="M-4 -280 L-16 -246 L0 -238 L12 -214 M28 -280 L44 -246 L26 -238 L12 -214" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
    b += castShadow(`M-6 -280 L30 -280 L20 -262 L2 -262Z`, 0.3);
    b += `<path d="M12 -214 V-130" stroke="${K}" stroke-width="4"/><circle cx="20" cy="-176" r="4.5" fill="${K}"/><circle cx="20" cy="-152" r="4.5" fill="${K}"/><path d="M-30 -168 h18" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
    b += `<path d="M-14 -244 q-6 -8 -2 -16" stroke="${K}" stroke-width="3" fill="none"/><circle cx="-12" cy="-238" r="10" fill="${PAL.mustard}" stroke="${K}" stroke-width="4"/>`;
    b += `<path d="M-1 -312 L-1 -280 L19 -280 L19 -312Z" fill="${S.skin}" stroke="${K}" stroke-width="5"/>` + castShadow(`M-1 -296 L19 -288 L19 -280 L-1 -280Z`, 0.3);
    const headD = ellipseD(4, 0, 48, 54);
    h += `<path d="M-64 -12 C -66 -62, -32 -78, -2 -78 C 30 -78, 58 -62, 56 -12 L 58 40 L 40 36 L 40 0 L -40 0 L -40 40 L -68 48 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>` + cel(headD, -14, -6, 0.24) + castShadow(`M-46 -30 L54 -46 L54 -60 L-46 -60Z`, 0.3, headD);
    const eo = _eo(F, S, p, { rx: 14, ry: 18 });
    h += eye(-2, 4, { ...eo, rx: 11 }) + eye(32, 4, eo);
    h += `<path d="M-12 -6 l-6 -5 M46 -6 l8 -6" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
    h += mouth(F.mouth, 22, 32, 0.85);
    h += `<path d="M-48 -10 C -52 -60, -12 -74, 14 -72 C 46 -70, 62 -56, 58 -24 L 36 -40 L 18 -26 L -12 -40 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    h += brow(-2, -22, -1, { ...F.brow, len: 22, w: 9, curve: (F.brow.curve ?? -6) - 4 }) + brow(32, -22, 1, { ...F.brow, len: 28, w: 9, curve: (F.brow.curve ?? -6) - 4 });
    b += g(h, `translate(6,-358)`) + arm([[60, -262], [76, -196], [66, -142], 'rest', 0]);
  } else {
    b += limb([-6, -150], [-4, -80], [-12, -14], shadeColor(S.trousers, 0.85), 28) + shoe(-12, 0.92) + limb([6, -150], [10, -80], [12, -14], S.trousers, 28) + shoe(14);
    const torso = `M-40 ${-266 + br} L-34 ${-280 + br} L30 ${-280 + br} L42 ${-268 + br} C 46 -240, 40 -214, 34 -196 C 30 -176, 34 -150, 40 -128 L -40 -128 C -36 -150, -34 -176, -36 -196 C -40 -220, -42 -244, -40 ${-266 + br}Z`;
    b += `<path d="${torso}" fill="${S.blazer}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -14, -4, 0.22);
    b += `<path d="M24 -280 L36 -246 L22 -232 L30 -196" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M28 -280 L40 -262 L36 -246Z" fill="${S.shirt}" stroke="${K}" stroke-width="3"/>`;
    b += `<circle cx="34" cy="-176" r="4.5" fill="${K}"/><circle cx="34" cy="-152" r="4.5" fill="${K}"/><path d="M28 -244 q-4 -8 0 -14" stroke="${K}" stroke-width="3" fill="none"/><circle cx="30" cy="-238" r="9" fill="${PAL.mustard}" stroke="${K}" stroke-width="4"/>`;
    b += `<path d="M-4 -312 L-4 -280 L16 -280 L16 -312Z" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
    const headD = `M0 -54 C 30 -54, 50 -32, 50 -6 C 60 -2, 62 8, 52 14 C 52 36, 40 54, 8 54 C -30 54, -50 30, -50 0 C -50 -30, -28 -54, 0 -54Z`;
    h += `<path d="M-70 -14 C -72 -64, -30 -80, 0 -80 C 30 -80, 52 -66, 52 -40 L 20 -40 L 20 10 L -10 10 L -10 44 L -70 50 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(headD, -14, -6, 0.24);
    h += eye(30, 4, _eo(F, S, p, { rx: 10, ry: 18, look: [0.7, (p.look || [0, 0])[1]] }));
    h += `<path d="M22 -8 l-8 -6" stroke="${K}" stroke-width="4" stroke-linecap="round"/>` + mouth(F.mouth, 40, 32, 0.62);
    h += `<path d="M-20 -60 C 0 -76, 40 -72, 54 -48 C 56 -36, 52 -26, 48 -20 L 30 -36 L 10 -30 L -12 -44 Z" fill="${S.hair}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    h += brow(30, -22, 1, { ...F.brow, len: 22, w: 9, curve: (F.brow.curve ?? -6) - 4 });
    b += g(h, `translate(6,-358)`) + arm([[0, -262], [8, -196], [18, -140], 'rest', 10]);
  }
  let out = alive(withRim(b, p.rimLightColor, p.rimSide || 1), p, F);
  return _scale(`<ellipse cx="0" cy="4" rx="74" ry="12" fill="#000" opacity="0.28"/>` + out);
}

function HALE_VIEW(p = {}) {
  const S = { ...HALE_STYLE, ...(p.style || {}) }, F = FACE[p.expression || 'neutral'], view = p.view || 'tq', t = p.t || 0, br = Math.sin(t * 1.6) * 2;
  const shoe = (x, s = 1) => `<g transform="translate(${x},0) scale(${s},1)"><path d="M-18 0 C -22 -12, -14 -20, 0 -20 L16 -18 C 34 -14, 38 -6, 36 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M0 -16 h12" stroke="${K}" stroke-width="3"/></g>`;
  const armF = mkArm(S.cardigan, S.skin, 28, 1.0, S.cardigan), armB = mkArm(shadeColor(S.cardigan, 0.84), shadeColor(S.skin, 0.88), 28, 1.0, shadeColor(S.cardigan, 0.84));
  const bb = { ...F.brow, w: 13, color: S.grey, curve: (F.brow.curve ?? -6) - 2 };
  let b = '', h = '';
  const lens = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="25" fill="#BFE8F0" opacity="0.22"/><path d="M${x - rx * 0.64} ${y - 14} q${rx * 0.24} -8 ${rx * 0.56} -10" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="25" fill="none" stroke="${K}" stroke-width="6"/>`;
  const eo = _eo(F, S, p, { size: (F.eye.size || 1) * 1.02, rx: 15, ry: 18 });
  if (view === 'tq') {
    b += limb([-12, -96], [-8, -52], [-16, -12], shadeColor(S.trousers, 0.85), 26) + limb([22, -96], [28, -50], [30, -12], S.trousers, 26) + shoe(-16, 0.9) + shoe(30);
    b += armB([[-46, -190], [-66, -146], [-40, -118], 'hip', 160]);
    const torso = `M-58 -96 C -66 -130, -80 -172, -72 ${-204 + br} C -62 ${-240 + br}, -24 ${-252 + br}, 10 ${-240 + br} C 44 ${-232 + br}, 62 -214, 64 -188 C 66 -156, 64 -122, 62 -96 Z`;
    b += `<path d="${torso}" fill="${S.cardigan}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -18, -6, 0.22) + castShadow(`M-72 -210 C -52 -246, -12 -252, 18 -238 L 18 -200 L-72 -180Z`, 0.18, torso);
    b += `<path d="M6 -228 L 28 -170 L 48 -226" fill="${S.shirt}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M28 -170 V-98" stroke="${K}" stroke-width="4"/>`;
    [-150, -128, -106].forEach(y => b += `<circle cx="20" cy="${y}" r="5" fill="${PAL.cream}" stroke="${K}" stroke-width="3"/>`);
    b += `<path d="M-36 -128 h22 v18 h-22Z M 38 -128 h22 v18 h-22Z" fill="${shadeColor(S.cardigan, 0.9)}" stroke="${K}" stroke-width="3.5"/><path d="M-58 -104 H62" stroke="${K}" stroke-width="3.5" opacity="0.5"/>`;
    const headD = ellipseD(4, 0, 54, 54);
    h += `<circle cx="-48" cy="6" r="12" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
    h += `<path d="M-50 -16 C -64 -8, -62 14, -52 22" stroke="${K}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-50 -16 C -64 -8, -62 14, -52 22" stroke="${S.grey}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>` + cel(headD, -16, -6, 0.2);
    h += `<path d="M-22 -40 C -10 -50, 8 -52, 20 -48" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.55"/>`;
    h += `<path d="M58 -16 C 64 -8, 64 10, 58 20" stroke="${K}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M58 -16 C 64 -8, 64 10, 58 20" stroke="${S.grey}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
    h += eye(-8, 0, { ...eo, rx: 12 }) + eye(34, 0, eo) + lens(-8, 0, 20) + lens(34, 0, 25);
    h += `<path d="M12 -4 q-2 -6 -2 0" stroke="${K}" stroke-width="5" fill="none"/><path d="M-28 -2 L-36 2" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
    h += `<path d="M20 18 q-8 2 -6 12 q8 6 16 0 q2 -8 -10 -12Z" fill="${shadeColor(S.skin, 0.92)}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
    h += mouth(F.mouth, 20, 50, 0.8);
    h += `<path d="M-14 34 C -6 24, 8 26, 16 32 C 24 26, 38 24, 46 34 C 40 44, 26 42, 16 38 C 6 42, -6 44, -14 34Z" fill="${S.grey}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>`;
    h += brow(-8, -36, -1, { ...bb, len: 28 }) + brow(34, -36, 1, { ...bb, len: 36 });
    b += g(h, `translate(20,-226)`) + armF([[58, -184], [72, -140], [66, -98], 'rest', 0]);
  } else {
    b += limb([-8, -96], [0, -52], [-10, -12], shadeColor(S.trousers, 0.85), 26) + shoe(-10, 0.92) + limb([8, -96], [16, -52], [10, -12], S.trousers, 26) + shoe(14);
    const torso = `M-50 -96 C -58 -130, -74 -176, -66 ${-210 + br} C -58 ${-246 + br}, -20 ${-256 + br}, 8 ${-240 + br} C 30 ${-228 + br}, 44 -204, 42 -178 C 40 -150, 38 -122, 40 -96 Z`;
    b += `<path d="${torso}" fill="${S.cardigan}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -18, -6, 0.22) + castShadow(`M-66 -214 C -48 -250, -10 -256, 14 -238 L 14 -196 L-66 -180Z`, 0.18, torso);
    b += `<path d="M24 -228 L 36 -186 L 40 -228" fill="${S.shirt}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
    [-150, -128, -106].forEach(y => b += `<circle cx="34" cy="${y}" r="5" fill="${PAL.cream}" stroke="${K}" stroke-width="3"/>`);
    b += `<path d="M10 -128 h22 v18 h-22Z" fill="${shadeColor(S.cardigan, 0.9)}" stroke="${K}" stroke-width="3.5"/>`;
    const headD = `M0 -54 C 32 -54, 54 -32, 54 -4 C 54 12, 50 30, 40 42 C 28 54, 12 56, 0 54 C -32 54, -54 30, -54 0 C -54 -30, -30 -54, 0 -54Z`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>` + cel(headD, -16, -6, 0.2);
    h += `<path d="M-22 -40 C -10 -50, 8 -52, 20 -48" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.55"/>`;
    h += `<ellipse cx="-14" cy="8" rx="11" ry="15" fill="${shadeColor(S.skin, 0.93)}" stroke="${K}" stroke-width="5"/><path d="M-10 0 C -20 2, -20 14, -10 16" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    h += `<path d="M-24 -16 C -40 -8, -38 14, -28 22" stroke="${K}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-24 -16 C -40 -8, -38 14, -28 22" stroke="${S.grey}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
    h += `<path d="M-4 -2 L 26 -2" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;                         // temple arm to the ear
    h += eye(40, 0, { ...eo, rx: 10, look: [0.7, (p.look || [0, 0])[1]] }) + lens(42, 0, 13);
    h += `<path d="M54 14 q16 2 14 16 q-6 8 -16 2Z" fill="${shadeColor(S.skin, 0.92)}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
    h += `<path d="M30 36 C 38 28, 52 28, 60 36 C 54 46, 40 46, 30 42Z" fill="${S.grey}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>` + mouth(F.mouth, 42, 50, 0.6);
    h += brow(40, -36, 1, { ...bb, len: 30 });
    b += g(h, `translate(18,-226)`) + armF([[6, -184], [14, -140], [22, -98], 'rest', 0]);
  }
  let out = alive(withRim(b, p.rimLightColor, p.rimSide || 1), p, F);
  return _scale(`<ellipse cx="0" cy="4" rx="80" ry="12" fill="#000" opacity="0.28"/>` + out);
}

function PIP_VIEW(p = {}) {
  const S = { ...PIP_STYLE, ...(p.style || {}) }, F = FACE[p.expression || 'neutral'], view = p.view || 'tq', t = p.t || 0;
  const shoe = (x, s = 1) => `<g transform="translate(${x},0) scale(${s},1)"><path d="M-18 0 C -22 -14, -10 -22, 4 -20 C 24 -18, 30 -8, 28 0Z" fill="${S.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-4 -14 l8 4 m-4 -8 l8 4" stroke="${S.lace}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const armF = mkArm(S.hoodie, S.skin, 22, 0.85, S.hoodie), armB = mkArm(shadeColor(S.hoodie, 0.84), shadeColor(S.skin, 0.88), 22, 0.85, shadeColor(S.hoodie, 0.84));
  const eo = _eo(F, S, p, { size: (F.eye.size || 1) * 1.12, lid: Math.max((F.eye.lid || 0) * 0.7, p.blink || 0), rx: 15, ry: 18 });
  const freck = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${shadeColor(S.skin, 0.7)}"/>`).join('');
  let b = '', h = '';
  if (view === 'tq') {
    b += limb([-8, -62], [-14, -32], [-14, -10], shadeColor(S.pants, 0.85), 22) + limb([18, -62], [24, -32], [26, -10], S.pants, 22) + shoe(-14, 0.9) + shoe(26);
    b += armB([[-28, -124], [-46, -100], [-52, -74], 'rest', 0]);
    const torso = `M-30 -128 C -40 -110, -44 -84, -40 -58 L 50 -58 C 54 -84, 50 -110, 40 -128 C 20 -138, -10 -138, -30 -128Z`;
    b += `<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -14, -4, 0.22);
    b += `<path d="M-6 -86 C -6 -66, 40 -66, 40 -86Z" fill="none" stroke="${K}" stroke-width="4"/><path d="M8 -130 v18 M22 -130 v16" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><path d="M-40 -66 H50" stroke="${K}" stroke-width="3.5" opacity="0.5"/>`;
    const headD = ellipseD(4, 0, 52, 52);
    h += `<circle cx="-48" cy="-48" r="22" fill="${S.hair}" stroke="${K}" stroke-width="5"/><circle cx="34" cy="-60" r="20" fill="${S.hair}" stroke="${K}" stroke-width="5"/>`;
    h += `<circle cx="-46" cy="6" r="10" fill="${S.skin}" stroke="${K}" stroke-width="5"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6"/>` + cel(headD, -14, -6, 0.2);
    h += `<path d="M-48 -10 C -50 -54, 56 -54, 56 -10 C 46 -30, 28 -34, 14 -24 C -2 -36, -32 -30, -48 -10Z" fill="${S.hair}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
    h += castShadow(`M-48 -12 C -32 -28, -4 -32, 14 -20 C 28 -30, 46 -28, 56 -12 L56 -4 C 34 -18, -24 -18, -48 -4Z`, 0.25, headD);
    h += eye(-2, 4, { ...eo, rx: 12 }) + eye(34, 4, eo);
    h += freck([[-14, 24], [-10, 30], [-18, 30], [46, 24], [42, 30], [50, 30]]);
    h += `<ellipse cx="-14" cy="22" rx="8" ry="6" fill="${PAL.coral}" opacity="0.3"/><ellipse cx="48" cy="22" rx="10" ry="6" fill="${PAL.coral}" opacity="0.3"/>`;
    h += mouth(F.mouth, 22, 34, 0.76);
    h += brow(-2, -22, -1, { ...F.brow, len: 20, w: 8 }) + brow(34, -22, 1, { ...F.brow, len: 24, w: 8 });
    b += g(h, `translate(6,-186)`) + armF([[40, -124], [58, -100], [62, -74], 'rest', 0]);
  } else {
    b += limb([-6, -62], [-2, -32], [-12, -10], shadeColor(S.pants, 0.85), 22) + shoe(-12, 0.92) + limb([6, -62], [12, -32], [10, -10], S.pants, 22) + shoe(12);
    const torso = `M-26 -128 C -36 -110, -38 -84, -36 -58 L 38 -58 C 42 -84, 40 -110, 30 -128 C 12 -138, -10 -138, -26 -128Z`;
    b += `<path d="${torso}" fill="${S.hoodie}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(torso, -14, -4, 0.22);
    b += `<path d="M20 -90 C 34 -84, 38 -70, 36 -62" stroke="${K}" stroke-width="4" fill="none"/><path d="M24 -130 v18" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`;
    b += `<path d="M-36 -136 C -42 -160, 12 -168, 18 -138 C 0 -128, -24 -128, -36 -136Z" fill="${shadeColor(S.hoodie, 0.9)}" stroke="${K}" stroke-width="5"/>`;
    const headD = `M0 -52 C 30 -52, 50 -30, 50 -6 C 60 -2, 62 10, 52 16 C 50 36, 36 52, 6 52 C -30 52, -52 30, -52 0 C -52 -30, -30 -52, 0 -52Z`;
    h += `<circle cx="-30" cy="-58" r="22" fill="${S.hair}" stroke="${K}" stroke-width="5"/><circle cx="-6" cy="-66" r="20" fill="${shadeColor(S.hair, 0.85)}" stroke="${K}" stroke-width="5"/>`;
    h += `<path d="${headD}" fill="${S.skin}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>` + cel(headD, -14, -6, 0.2);
    h += `<path d="M-52 -2 C -56 -50, 30 -60, 50 -16 C 34 -30, 10 -30, -6 -22 C -20 -28, -40 -20, -46 4Z" fill="${S.hair}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
    h += `<ellipse cx="-14" cy="8" rx="10" ry="13" fill="${shadeColor(S.skin, 0.93)}" stroke="${K}" stroke-width="5"/><path d="M-10 2 C -18 4, -18 12, -10 14" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    h += eye(32, 4, { ...eo, rx: 11, look: [0.7, (p.look || [0, 0])[1]] });
    h += freck([[20, 26], [26, 32], [16, 32]]) + `<ellipse cx="22" cy="24" rx="9" ry="6" fill="${PAL.coral}" opacity="0.3"/>`;
    h += mouth(F.mouth, 40, 34, 0.6) + brow(32, -22, 1, { ...F.brow, len: 20, w: 8 });
    b += g(h, `translate(4,-186)`) + armF([[2, -124], [8, -100], [16, -76], 'rest', 10]);
  }
  let out = alive(withRim(b, p.rimLightColor, p.rimSide || 1), p, F);
  return _scale(`<ellipse cx="0" cy="4" rx="56" ry="10" fill="#000" opacity="0.28"/>` + out);
}


/* one entry point for every cast member and angle */
function castView(name, p = {}) {
  const v = p.view || 'front';
  if (v === 'front') return ({ YOU, VALE, HALE, PIP, GUST })[name](p);
  const f = ({ YOU: YOU_VIEW, VALE: VALE_VIEW, HALE: HALE_VIEW, PIP: PIP_VIEW })[name];
  if (!f) throw new Error(`castView: no ${v} view for ${name}`);
  return f(p);
}
