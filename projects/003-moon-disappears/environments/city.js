/* =====================================================================
   ENV.city — Lagos-flavoured downtown street (NEW, Checkpoint 5 style-frame set)
   ONE drawing, every light state. All colour comes from a single light state LS:
     LS.light 0 (no sunlight) → 1 (full noon) · LS.lamps 0..1 (street lamps / windows / signs on)
     LS.gold 0..1 (warm returning-sun tint) · LS.sun {x,y,r,vis} · LS.stars (sky star visibility override)
   so the blackout and the return are a crossfade of numbers, not new artwork.
   Generic, respectful: no real brands, no logos, no real institutions. Palette = PAL + light tints.
   Layers (metres): sky 90 · far 55 (towers + overpass) · mid 16 (street, the ground) · near 10 (bus, stall) · fg 4.5
   ===================================================================== */
const CITY = {
  /* light-state colour: day colour ↔ night colour, optionally pushed toward a warm returning-sun gold */
  c(day, night, L) { let col = lerpColor(night, day, clamp(L.light ?? 1)); if (L.gold) col = lerpColor(col, '#FFE2B0', 0.22 * L.gold * clamp(L.light ?? 1)); return col; },
  L(o) { return { light: 1, lamps: 0, gold: 0, ...(o.ls || {}) }; },
  VP: [960, 610],                              // vanishing point = eye line
};

/* window grid on a rectangle; lit windows appear as light falls (offices keep their lights on at noon) */
function cityWindows(x, y, w, h, L, seed, o = {}) {
  const r = rng(seed); let s = ''; const cw = o.cw ?? 22, ch = o.ch ?? 26, gx = o.gx ?? 12, gy = o.gy ?? 16;
  const nx = Math.max(1, Math.floor((w - gx) / (cw + gx))), ny = Math.max(1, Math.floor((h - gy) / (ch + gy)));
  const ox = x + (w - nx * (cw + gx) + gx) / 2;
  const glass = CITY.c('#8EC5DA', '#141236', L), frame = CITY.c('#5C7FA0', '#0E0C2B', L);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const wx = ox + i * (cw + gx), wy = y + gy + j * (ch + gy), lit = r() < (o.lit ?? 0.55), on = lit ? clamp(L.lamps * 1.2 - r() * 0.2) : 0;
    s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${cw}" height="${ch}" fill="${on > 0.05 ? lerpColor(glass, r() < 0.3 ? '#FFE7B0' : '#FFC94A', on) : glass}"/>`;
    if (L.light > 0.3 && r() < 0.35) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${cw * 0.35}" height="${ch}" fill="#FFFFFF" opacity="${(0.25 * L.light).toFixed(2)}"/>`;   // sky reflection
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${frame}" opacity="0.0"/>` + s;
}

/* a street lamp (pole + head + pool when lit). x,y = foot; s = scale */
function cityLamp(x, y, s, L, side = 1) {
  const pole = CITY.c('#3A3577', '#0E0C2B', L), on = clamp(L.lamps);
  let o = `<path d="M${x} ${y} V${y - 300 * s} q0 ${-30 * s} ${side * 30 * s} ${-30 * s} H${x + side * 70 * s}" stroke="${PAL.ink}" stroke-width="${12 * s}" fill="none" stroke-linecap="round"/>
  <path d="M${x} ${y} V${y - 300 * s} q0 ${-30 * s} ${side * 30 * s} ${-30 * s} H${x + side * 70 * s}" stroke="${pole}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>
  <path d="M${x + side * 50 * s} ${y - 330 * s} h${side * 44 * s} l${-side * 6 * s} ${12 * s} h${-side * 32 * s}Z" fill="${on > 0.05 ? lerpColor('#6B6790', '#FFF1C4', on) : CITY.c('#8C88B0', '#2A2770', L)}" stroke="${PAL.ink}" stroke-width="${3 * s}"/>`;
  if (on > 0.02) o += `<circle cx="${x + side * 72 * s}" cy="${y - 318 * s}" r="${60 * s}" fill="url(#bokehG)" opacity="${on}"/>` +
    `<path d="M${x + side * 56 * s} ${y - 318 * s} L${x + side * 88 * s} ${y - 318 * s} L${x + side * 170 * s} ${y + 10 * s} L${x - side * 30 * s} ${y + 10 * s}Z" fill="#FFD98A" opacity="${(0.10 * on).toFixed(3)}"/>` +
    lightPool(x + side * 72 * s, y + 4 * s, 170 * s, 40 * s, '#FFC96B', 0.55 * on);
  return o;
}

/* yellow city minibus (generic local minibus, black stripes), side view, facing left. x,y = ground centre */
function cityBus(x, y, s, L, flip = false) {
  const body = CITY.c(PAL.mustard, '#6B5A1A', L), glass = CITY.c('#9FD3E6', '#1B1845', L), on = clamp(L.lamps);
  const shell = 'M-200 -36 C -206 -90, -200 -150, -176 -196 C -168 -210, -150 -218, -130 -218 L 176 -218 C 194 -218, 204 -206, 204 -186 L 206 -36 Z';
  let b = `<ellipse cx="0" cy="6" rx="215" ry="16" fill="#000" opacity="0.3"/>
  <path d="M-120 -218 h260 v-14 h-260Z" fill="${CITY.c('#5A5878', '#15133A', L)}" stroke="${PAL.ink}" stroke-width="4"/>
  <path d="${shell}" fill="${body}" stroke="${PAL.ink}" stroke-width="6" stroke-linejoin="round"/>
  <rect x="-202" y="-104" width="408" height="12" fill="${PAL.ink}" opacity="0.9"/><rect x="-204" y="-76" width="410" height="8" fill="${PAL.ink}" opacity="0.9"/>
  <path d="M-188 -120 C -190 -150, -184 -176, -168 -196 L -128 -196 L -128 -120 Z" fill="${glass}" stroke="${PAL.ink}" stroke-width="4" stroke-linejoin="round"/>
  ${[-110, -30, 50, 126].map(wx => `<rect x="${wx}" y="-196" width="66" height="70" rx="8" fill="${glass}" stroke="${PAL.ink}" stroke-width="4"/>`).join('')}
  <path d="M-30 -196 v158" stroke="${PAL.ink}" stroke-width="4"/>
  ${cel(shell, 0, 16, 0.18)}
  ${[-128, 128].map(wx => `<circle cx="${wx}" cy="-30" r="34" fill="${PAL.ink}"/><circle cx="${wx}" cy="-30" r="14" fill="${CITY.c('#9A96B8', '#3A3577', L)}"/>`).join('')}
  <rect x="-210" y="-62" width="18" height="16" rx="4" fill="${on > 0.05 ? '#FFF1C4' : CITY.c('#FFF6D8', '#3A3577', L)}" stroke="${PAL.ink}" stroke-width="3"/>`;
  if (on > 0.05) b += `<path d="M-210 -54 L-560 -110 L-560 20 Z" fill="#FFE7B0" opacity="${0.12 * on}"/><circle cx="-202" cy="-54" r="40" fill="url(#bokehG)" opacity="${on}"/>`;
  return g(b, `translate(${x},${y}) scale(${flip ? -s : s},${s})`);
}

/* market stall with umbrella (generic) */
function cityStall(x, y, s, L) {
  const um = CITY.c(PAL.coral, '#5A1E2A', L), um2 = CITY.c(PAL.cream, '#2A2650', L), table = CITY.c('#7A4A2C', '#2A1A14', L), on = clamp(L.lamps);
  let o = `<ellipse cx="0" cy="4" rx="170" ry="16" fill="#000" opacity="0.28"/>
  <path d="M0 0 V-250" stroke="${PAL.ink}" stroke-width="8"/>
  <path d="M-190 -230 Q0 -330 190 -230 Z" fill="${um}" stroke="${PAL.ink}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M-190 -230 Q-95 -300 -60 -292 L-40 -232 Z M60 -292 Q95 -300 190 -230 L40 -232Z" fill="${um2}" opacity="0.9"/>
  <path d="M-150 -110 h300 v20 h-300Z" fill="${table}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-140 -90 v90 M140 -90 v90" stroke="${PAL.ink}" stroke-width="8"/>
  ${[[-110, PAL.coral], [-70, PAL.mustard], [-30, '#5E9447'], [10, PAL.mustard], [50, PAL.coral], [90, '#5E9447']].map(([fx, c]) => `<circle cx="${fx}" cy="-124" r="17" fill="${CITY.c(c, '#2A2650', L)}" stroke="${PAL.ink}" stroke-width="3"/>`).join('')}`;
  if (on > 0.05) o += `<circle cx="0" cy="-205" r="10" fill="#FFF1C4" opacity="${on}"/>` + lightPool(0, -120, 200, 120, '#FFC96B', 0.45 * on);
  return g(o, `translate(${x},${y}) scale(${s})`);
}

/* palm tree (simple, inked) */
function cityPalm(x, y, s, L, seed = 1) {
  const tr = CITY.c('#7A5A3A', '#1A1238', L), lf = CITY.c('#3F8A4A', '#0F1E2A', L), r = rng(seed);
  let o = `<path d="M0 0 C 10 -120, -10 -260, 20 -380" stroke="${PAL.ink}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M0 0 C 10 -120, -10 -260, 20 -380" stroke="${tr}" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 7; i++) { const a = -160 + i * 50 + r() * 14, rad = a * Math.PI / 180, len = 150 + r() * 40, ex = 20 + Math.cos(rad) * len, ey = -380 + Math.sin(rad) * len * 0.6 + 50;
    o += `<path d="M20 -380 Q ${20 + Math.cos(rad) * len * 0.5} ${-420 + Math.sin(rad) * 40} ${ex} ${ey} Q ${20 + Math.cos(rad) * len * 0.45} ${-392 + Math.sin(rad) * 30} 20 -372Z" fill="${lf}" stroke="${PAL.ink}" stroke-width="4" stroke-linejoin="round"/>`; }
  return g(o, `translate(${x},${y}) scale(${s})`);
}


/* ---------- street geometry for MOVING things (v4, motion-physics pass) ----------
   The street is one-point perspective toward CITY.VP. Anything that moves along the street must move ALONG that perspective:
   a distance d (metres from the camera, along the street) maps to the drawing's depth parameter k by 1-k = D0/(D0+d), so
   screen position AND scale follow the road; nothing moving along the street ever slides sideways. */
const STREET_D0 = 6;
const streetK = d => 1 - STREET_D0 / (STREET_D0 + Math.max(0, d));
function cityRoadPos(lane, d) {   // lane −1 = left lane (oncoming, toward camera), +1 = right lane (outgoing, away) — right-hand traffic
  const [vx, vy] = CITY.VP, k = streetK(d), sc = (1 - k) * 0.95 + 0.05;
  return { k, sc, x: vx + lane * 120 * sc * 1.6, y: lerp(1180, vy, k) + 40 * (1 - k) };
}
function cityPave(side, d) {      // centre line of the left (−1) / right (+1) pavement at distance d
  const k = streetK(d), yb = 1180 + (614 - 1180) * k, xb = -700 + (890 + 700) * k, sK = (1600 - yb) / 990, xk = -900 + 1820 * sK, x = (xb + xk) / 2;
  return { k, x: side < 0 ? x : 1920 - x, y: yb, s: Math.max(0.05, 0.95 * (yb - 614) / 566) };
}
const CITY_ROAD = STREET.recedingRoad({ vp: [960, 610], vpHalf: 40, baseY: 1780, baseHalf: 1860 });   // = the road trapezoid drawn in `mid`
function cityLaneCar(lane, q, o = {}) {   // v4.3: car at depth parameter q (0 = camera, 1 = horizon), lane-centred, road scale STREET.CAR_K, tyre contact on the road
  const y = 1180 + (610 - 1180) * q + 40 * (1 - q), sc = ((1 - q) * 0.95 + 0.05) * (o.carScale ?? STREET.CAR_K);
  return { x: CITY_ROAD.laneX(lane, y), y, sc };
}
/* v5 storefront (director, 2026-11-17, after the opening was approved): sized to the characters. At facade depth k a standing
   adult extra is ADULT_H·(1−k) px (VALE-body 1.10 × YOU 398 units × character_scale 1.15 × STREET.EXTRA_K 1.35 × 0.95 street
   scale), so: ground floor 1.35 adults (awning on top), door 1.15 adults, shop window beside it, then 2–4 upper floors of
   0.5 adult each (stylised — the cast are caricatures). Same palette, line weights, awnings and window style as v4.6. */
const CITY_ADULT_H = 504 * 0.95 * (typeof STREET !== 'undefined' ? STREET.EXTRA_K : 1.35);
function cityFacadeV5(dir, a, b, hgt, col, bi, L, vx, vy, r) { let out = '';
  const P = k => [dir < 0 ? lerp(-700, vx - 70, k) : lerp(2620, vx + 70, k), lerp(1, 0.05, k)], base = k => lerp(1180, vy + 4, k), A = k => CITY_ADULT_H * (1 - k);
  const [xa, sa] = P(a), [xb, sb] = P(b), ya = base(a), yb = base(b), G = 1.35, F = 0.5, n = 2 + (bi % 3 === 1 ? 1 : 0) + (hgt >= 360 ? 1 : 0);
  const H = k => A(k) * (G + n * F), ha = H(a), hb = H(b);
  const at = (u, hu) => [lerp(xa, xb, u), lerp(ya, yb, u) - hu * lerp(A(a), A(b), u)];   // point on the facade: u along, hu = height in adults
  const quad = (u0, u1, h0, h1) => [at(u0, h0), at(u1, h0), at(u1, h1), at(u0, h1)].map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  const fc = CITY.c(col, '#1E1B4A', L), sh = CITY.c(shadeColor(col, 0.78), '#141236', L), ink = PAL.ink, sw = k => Math.max(1, k * sa);
  out += `<path d="M${xa} ${ya} L${xb} ${yb} L${xb} ${yb - hb} L${xa} ${ya - ha}Z" fill="${fc}" stroke="${ink}" stroke-width="${sw(5)}" stroke-linejoin="round"/>`;
  out += `<path d="M${xa} ${ya - ha} L${xb} ${yb - hb} L${xb} ${yb - hb + 18 * sb} L${xa} ${ya - ha + 18 * sa}Z" fill="${sh}"/>`;   // roof cornice
  const glass = CITY.c('#7FB2CC', '#141236', L);
  for (let f = 0; f < n; f++) for (let c = 0; c < 4; c++) {   // upper floors
    const h0 = G + f * F + F * 0.28, h1 = G + f * F + F * 0.78, lit = r() < 0.55 && L.lamps > 0.05, on = lit ? L.lamps : 0;
    out += `<path d="M${quad((c + 0.25) / 4, (c + 0.7) / 4, h0, h1)}Z" fill="${on ? lerpColor(glass, '#FFC94A', on) : glass}" stroke="${ink}" stroke-width="${sw(2.5)}"/>`; }
  // ground floor: door (1.15 adults) + wide shop window + awning above
  const du = 0.12 + 0.42 * (bi % 2), dw = Math.min(0.16, 0.05 / Math.max(0.05, b - a)), wu0 = bi % 2 ? 0.1 : du + dw + 0.06, wu1 = bi % 2 ? du - 0.06 : 0.9;
  out += `<path d="M${quad(du, du + dw, 0, 1.15)}Z" fill="${CITY.c('#2A2650', '#0B0A22', L)}" stroke="${ink}" stroke-width="${sw(3)}"/>`;
  out += `<path d="M${quad(du + dw * 0.78, du + dw * 0.86, 0.5, 0.58)}Z" fill="${CITY.c(PAL.mustard, '#3A3010', L)}"/>`;   // door handle
  if (wu1 - wu0 > 0.08) out += `<path d="M${quad(wu0, wu1, 0.32, 1.05)}Z" fill="${glass}" stroke="${ink}" stroke-width="${sw(3)}"/>`;
  const aw = CITY.c([PAL.coral, PAL.teal, PAL.mustard, PAL.coral, PAL.teal, PAL.mustard, PAL.coral][bi], '#2A2650', L);
  const [p0, p1] = [at(0, G * 0.98), at(1, G * 0.98)], drop = k => 0.16 * A(k);
  out += `<path d="M${p0[0]} ${p0[1]} L${p1[0]} ${p1[1]} L${p1[0] + dir * -6 * sb} ${p1[1] + drop(b)} L${p0[0] + dir * -40 * sa} ${p0[1] + drop(a)}Z" fill="${aw}" stroke="${ink}" stroke-width="${sw(4)}"/>`;
  const under = `M${p0[0]} ${p0[1] + drop(a)} L${p1[0]} ${p1[1] + drop(b)} L${xb} ${yb} L${xa} ${ya}Z`;
  if (L.light > 0.3) out += `<path d="${under}" fill="#000" opacity="${(0.16 * L.light).toFixed(2)}"/>`;      // noon shadow under the awning
  if (L.lamps > 0.05) out += `<path d="${under}" fill="#FFC96B" opacity="${(0.22 * L.lamps).toFixed(2)}"/>`;   // lit shop interiors
  return out; }
function cityFacadeFoot(side, k, u = 0.5) {   // a point on the facade foot line (for figures standing at a shopfront)
  const [vx, vy] = CITY.VP, x = side < 0 ? lerp(-700, vx - 70, k) : lerp(2620, vx + 70, k);
  return { x, y: lerp(1180, vy + 4, k), s: 0.95 * (1 - k) * (typeof STREET !== 'undefined' ? STREET.EXTRA_K : 1.35) };
}
function cityRoadCar(x, y, sc, col, L, rear, lt = null) {   // front/rear view car for the receding street (symmetric body; rear = tail lights)
  const w = 150 * sc, h = 70 * sc;
  let glow = '';   // Batch 1 (B1): night lights — lt = {head 0..1, tail 0..1, brake 0..1}; only drawn when given, so daytime shots are unchanged
  if (lt) { const ly = y - h * 0.36, lx = [x - w * 0.39, x + w * 0.39];
    if (!rear && lt.head > 0.01) lx.forEach(px => glow += `<ellipse cx="${px}" cy="${ly}" rx="${w * 0.2}" ry="${h * 0.16}" fill="#FFF6D8" opacity="${(0.85 * lt.head).toFixed(3)}"/><circle cx="${px}" cy="${ly}" r="${w * 0.42}" fill="url(#bokehG)" opacity="${(0.55 * lt.head).toFixed(3)}"/>`) ;
    const red = rear ? Math.max(lt.tail * 0.55, lt.brake) : 0;
    if (red > 0.01) lx.forEach(px => glow += `<ellipse cx="${px}" cy="${ly}" rx="${w * 0.17}" ry="${h * 0.13}" fill="#FF3B30" opacity="${(0.9 * red).toFixed(3)}"/><circle cx="${px}" cy="${ly}" r="${w * 0.32}" fill="#FF3B30" opacity="${(0.22 * red).toFixed(3)}"/>`); }
  return glow ? cityRoadCarBody(x, y, sc, col, L, rear) + glow : cityRoadCarBody(x, y, sc, col, L, rear);
}
function cityRoadCarBody(x, y, sc, col, L, rear) {
  const w = 150 * sc, h = 70 * sc;
  return `<g><ellipse cx="${x}" cy="${y + 4 * sc}" rx="${w * 0.6}" ry="${8 * sc}" fill="#000" opacity="0.3"/><path d="M${x - w / 2} ${y} v${-h * 0.55} q0 ${-h * 0.2} ${w * 0.15} ${-h * 0.25} l${w * 0.1} ${-h * 0.25} h${w * 0.5} l${w * 0.1} ${h * 0.25} q${w * 0.15} ${h * 0.05} ${w * 0.15} ${h * 0.25} v${h * 0.55}Z" fill="${CITY.c(col, '#2A2650', L)}" stroke="${PAL.ink}" stroke-width="${Math.max(1.5, 5 * sc)}" stroke-linejoin="round"/>
    <path d="M${x - w * 0.3} ${y - h * 0.8} h${w * 0.6} l${-w * 0.06} ${h * 0.22} h${-w * 0.48}Z" fill="${CITY.c('#9FD3E6', '#1B1845', L)}"/>
    <rect x="${x - w * 0.46}" y="${y - h * 0.42}" width="${w * 0.14}" height="${h * 0.12}" rx="${2 * sc}" fill="${rear ? '#C8332B' : '#FFF6D8'}"/><rect x="${x + w * 0.32}" y="${y - h * 0.42}" width="${w * 0.14}" height="${h * 0.12}" rx="${2 * sc}" fill="${rear ? '#C8332B' : '#FFF6D8'}"/>
    <rect x="${x - w * 0.42}" y="${y - h * 0.06}" width="${w * 0.12}" height="${h * 0.14}" fill="${PAL.ink}"/><rect x="${x + w * 0.30}" y="${y - h * 0.06}" width="${w * 0.12}" height="${h * 0.14}" fill="${PAL.ink}"/></g>`;
}

ENV.city = {
  depths: { sky: 90, far: 55, mid: 16, rays: 12, near: 10, fg: 4.5 }, ground: 'mid',
  layers: {
    /* sky: the house skyLit, driven by the same light state */
    sky: o => { const L = CITY.L(o), t = o.t ?? 0;
      /* [v4 environment pass] flat ellipse clouds replaced by ATM_clouds (volumetric, layered, drifting) — see environments/atmos.js */
      // TRUE crossfade between the two end states (never through a dusk/dawn palette: the return is sudden, not a sunrise)
      const skyAt = lt => skyLit({ t, light: lt, warmth: 0.1 + 0.3 * L.gold, stars: lt < 0.5 ? (L.stars ?? 0.18) : 0, moon: L.moon, clouds: false, horizon: L.gold > 0 && lt > 0.5, id: 'x' + lt + 'g' + Math.round((L.gold || 0) * 100) });
      const sid = `s${Math.round(L.light * 1000)}g${Math.round((L.gold || 0) * 100)}`;   // unique gradient id per light state (several states can share one SVG)
      let out = (L.light <= 0.001 || L.light >= 0.999 || L.lightMix === false) ? skyLit({ t, light: L.light, warmth: 0.1 + 0.3 * L.gold, stars: L.stars ?? clamp(0.35 - L.light) * 0.5, moon: L.moon, clouds: false, horizon: L.gold > 0, id: sid })
        : skyAt(0) + `<g opacity="${L.light.toFixed(3)}">${skyAt(1)}</g>`;
      out += ATM_sky(L, t, sid);
      const cloudsLayer = (L.light > 0.02 && o.clouds !== false) ? ATM_clouds(L, t, { cover: o.cloudCover ?? 1, seed: o.cloudSeed ?? 77 }) : '';
      if (L.sun) {
        const { x: sx = 1400, y: sy = 140, r: sr = 70 } = L.sun, vis = (L.sun.vis ?? 1) * clamp(L.light * 1.5);
        if (L.gold > 0.05 && vis > 0.05) {   // returning sun: warm shafts fanning down across the street + flare
          out += `<defs><linearGradient id="cityRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7B8" stop-opacity="0.55"/><stop offset="1" stop-color="#FFE7B8" stop-opacity="0"/></linearGradient></defs>`;
          [[-0.95, 140], [-0.62, 90], [-0.35, 160], [-0.12, 70], [0.15, 120], [0.42, 90]].forEach(([a, w], i) => { const len = 1700, ex = sx + Math.sin(a) * len, ey = sy + Math.cos(a) * len, nx = Math.cos(a) * w, ny = -Math.sin(a) * w, k = 0.7 + 0.3 * Math.sin(t * 0.7 + i);
            out += `<path d="M${sx} ${sy} L${ex - nx} ${ey - ny} L${ex + nx} ${ey + ny}Z" fill="url(#cityRay)" opacity="${(0.55 * k * L.gold * vis).toFixed(2)}" transform="rotate(0)"/>`; });
          out += sunburst(sx, sy, t, 22, 0.16 * L.gold * vis, '#FFE0A0');
        }
        out += ATM_sun(sx, sy, sr, vis, t, L.gold || 0);
        if (L.gold > 0.05) out += flareStreak(sx, sy, 1400, 0.55 * L.gold * vis);
      }
      return out + cloudsLayer; },

    /* far: business-district skyline in two hazy rows + an elevated expressway with traffic */
    far: o => { const L = CITY.L(o); let s = '';
      s += ATM_skyline(L, o.t ?? 0, { base: 600 });   /* [v4 environment pass] designed towers in depth bands — environments/atmos.js */
      s += ATM_roofscape(L, o.t ?? 0, { base: 690, seed: 11 });   /* [v5b] a lived-in roofscape below the expressway: low or close shots no longer see bare tower bodies (a washed, mirrored second skyline) */
      // elevated expressway
      const deck = CITY.c('#D9D2C2', '#1E1B4A', L), deckSh = CITY.c('#9A9488', '#100E2A', L);
      for (let px = -860; px < 2820; px += 220) s += `<rect x="${px}" y="560" width="26" height="80" fill="${deckSh}"/>`;
      s += `<rect x="-900" y="536" width="3720" height="30" fill="${deck}" stroke="${PAL.ink}" stroke-width="3"/><rect x="-900" y="560" width="3720" height="8" fill="${deckSh}"/>`;
      for (let i = 0; i < 14; i++) { const cx = ((i * 270 + (o.t ?? 0) * (i % 2 ? 60 : -60)) % 3720 + 3720) % 3720 - 900, col = [PAL.mustard, PAL.coral, PAL.cream, PAL.teal][i % 4];
        s += `<rect x="${cx.toFixed(0)}" y="518" width="${i % 3 ? 34 : 60}" height="18" rx="5" fill="${CITY.c(col, '#2A2650', L)}"/>` + (L.lamps > 0.05 ? `<circle cx="${(cx + (i % 2 ? 34 : 0)).toFixed(0)}" cy="528" r="4" fill="${i % 2 ? '#FFF1C4' : '#FF5A4F'}" opacity="${L.lamps}"/>` : ''); }
      return s + ATM_sunWrap(L, L.sun || o.sun, o.t ?? 0); },

    /* mid: the street in one-point perspective (ground layer) */
    mid: o => { const L = CITY.L(o), [vx, vy] = CITY.VP, r = rng(7); let s = '';
      const road = CITY.c('#5A5878', '#15133A', L), walk = CITY.c('#C9B79A', '#25224F', L), kerb = CITY.c('#E8DCC4', '#2E2A60', L);
      // road + pavements (wide trapezoids to the vanishing point)
      s += `<path d="M-900 1780 L${vx - 40} ${vy} L${vx + 40} ${vy} L2820 1780Z" fill="${road}"/>`;
      s += `<path d="M-900 1180 L${vx - 60} ${vy} L${vx - 40} ${vy} L-900 1780Z" fill="${walk}"/><path d="M2820 1180 L${vx + 60} ${vy} L${vx + 40} ${vy} L2820 1780Z" fill="${walk}"/>`;
      s += `<path d="M-900 1600 L${vx - 40} ${vy}" stroke="${kerb}" stroke-width="10"/><path d="M2820 1600 L${vx + 40} ${vy}" stroke="${kerb}" stroke-width="10"/>`;
      for (let i = 0; i < 9; i++) { const k0 = Math.pow(i / 9, 2.2), k1 = Math.pow((i + 0.45) / 9, 2.2), y0 = vy + (1780 - vy) * k0, y1 = vy + (1780 - vy) * k1;
        s += `<path d="M${vx - 2 - 18 * k0} ${y0} L${vx + 2 + 18 * k0} ${y0} L${vx + 2 + 18 * k1} ${y1} L${vx - 2 - 18 * k1} ${y1}Z" fill="${CITY.c('#F3E9D2', '#3A3577', L)}" opacity="0.8"/>`; }
      // buildings receding on both sides: facade quads between two depths
      const side = (dir) => { let out = '';
        const blocks = [[0.0, 0.16, 330, PAL.cream], [0.16, 0.34, 380, '#E9B48A'], [0.34, 0.5, 300, '#9FC7C2'], [0.5, 0.64, 360, '#E8D08A'], [0.64, 0.76, 300, '#C9A9D6'], [0.76, 0.86, 340, '#E9B48A'], [0.86, 0.93, 280, PAL.cream]];
        blocks.forEach(([a, b, hgt, col], bi) => { if (o.facade !== 'v4.6') { out += cityFacadeV5(dir, a, b, hgt, col, bi, L, vx, vy, r); return; }   // v5 default; 'v4.6' = the approved opening, pinned
          const P = k => { const kk = 1 - Math.pow(1 - k, 1.0); const x = dir < 0 ? lerp(-700, vx - 70, kk) : lerp(2620, vx + 70, kk), sc = lerp(1, 0.05, kk); return [x, sc]; };
          const [xa, sa] = P(a), [xb, sb] = P(b), base = k => lerp(1180, vy + 4, k), TALL = o.facadeScale ?? 1.3, ha = hgt * sa * 2.4 * TALL, hb = hgt * sb * 2.4 * TALL;   // v4.5: storefronts 30 % taller (director) — they tower above the street characters
          const ya = base(a), yb = base(b), fc = CITY.c(col, '#1E1B4A', L), sh = CITY.c(shadeColor(col, 0.78), '#141236', L);
          out += `<path d="M${xa} ${ya} L${xb} ${yb} L${xb} ${yb - hb} L${xa} ${ya - ha}Z" fill="${fc}" stroke="${PAL.ink}" stroke-width="${Math.max(1.5, 5 * sa)}" stroke-linejoin="round"/>`;
          out += `<path d="M${xa} ${ya - ha} L${xb} ${yb - hb} L${xb} ${yb - hb + 18 * sb} L${xa} ${ya - ha + 18 * sa}Z" fill="${sh}"/>`;           // roof cornice
          if (L.light > 0.05) { const fid = `fcg${dir < 0 ? 'l' : 'r'}${bi}${Math.round(L.light * 100)}`, lt = L.light;   // [v4 environment pass] facade light: lit top, contact shadow at the base; the right-hand side of the street sits in light shade
            out += `<defs><linearGradient id="${fid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E4" stop-opacity="${(0.16 * lt).toFixed(3)}"/><stop offset="0.55" stop-color="#FFF6E4" stop-opacity="0"/><stop offset="1" stop-color="#1A1238" stop-opacity="${(0.22 * lt).toFixed(3)}"/></linearGradient></defs>` +
              `<path d="M${xa} ${ya} L${xb} ${yb} L${xb} ${yb - hb} L${xa} ${ya - ha}Z" fill="url(#${fid})"/>` + (dir > 0 ? `<path d="M${xa} ${ya} L${xb} ${yb} L${xb} ${yb - hb} L${xa} ${ya - ha}Z" fill="#2A2050" opacity="${(0.09 * lt).toFixed(3)}"/>` : ''); }
          // floors: windows as small quads interpolated along the facade
          const floors = Math.max(2, Math.round(hgt / 90)) + (TALL > 1.15 ? 1 : 0), cols = 4;   // v4.5: one extra floor of windows
          for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
            const u0 = (c + 0.25) / cols, u1 = (c + 0.7) / cols, v0 = (f + 0.3) / floors, v1 = (f + 0.75) / floors;
            const pt = (u, v) => { const x = lerp(xa, xb, u), yb_ = lerp(ya, yb, u), h_ = lerp(ha, hb, u); return [x, yb_ - h_ * (1 - v) * 0.86 - h_ * 0.02]; };
            if (f === floors - 1 && c === 1 + (bi % 2)) {   // v4.5: a tall ground-floor door in place of one shop window (ground to just under the awning)
              const d = [pt(u0, v0 - 0.04), pt(u1, v0 - 0.04)], g0 = [lerp(xa, xb, u0), lerp(ya, yb, u0)], g1 = [lerp(xa, xb, u1), lerp(ya, yb, u1)];
              out += `<path d="M${d[0].map(n => n.toFixed(1)).join(' ')} L${d[1].map(n => n.toFixed(1)).join(' ')} L${g1.map(n => n.toFixed(1)).join(' ')} L${g0.map(n => n.toFixed(1)).join(' ')}Z" fill="${CITY.c('#2A2650', '#0B0A22', L)}" stroke="${PAL.ink}" stroke-width="${Math.max(1, 3 * sa)}"/>`; continue; }
            const q = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)], lit = r() < 0.55 && L.lamps > 0.05, on = lit ? L.lamps : 0;
            out += `<path d="M${q.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}Z" fill="${on ? lerpColor(CITY.c('#7FB2CC', '#141236', L), '#FFC94A', on) : CITY.c('#7FB2CC', '#141236', L)}" stroke="${PAL.ink}" stroke-width="${Math.max(1, 2.5 * sa)}"/>`;
            if (L.light > 0.3 && !on) { const tq = [q[0], q[1], [q[1][0], q[1][1] + (q[2][1] - q[1][1]) * 0.22], [q[0][0], q[0][1] + (q[3][1] - q[0][1]) * 0.22]], gq = [q[0], [lerp(q[0][0], q[1][0], 0.28), lerp(q[0][1], q[1][1], 0.28)], [lerp(q[3][0], q[2][0], 0.28), lerp(q[3][1], q[2][1], 0.28)], q[3]];   // [v4] lintel shadow + glass glint
              out += `<path d="M${tq.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}Z" fill="#1A2A48" opacity="${(0.3 * L.light).toFixed(2)}"/><path d="M${gq.map(p => p.map(n => n.toFixed(1)).join(' ')).join(' L')}Z" fill="#FFFFFF" opacity="${(0.22 * L.light).toFixed(2)}"/>`; }
          }
          // ground-floor shop: awning + sign + shutter (signs are generic words)
          const aw = CITY.c([PAL.coral, PAL.teal, PAL.mustard, PAL.coral, PAL.teal, PAL.mustard, PAL.coral][bi], '#2A2650', L);
          const ay = k => lerp(ya, yb, k) - lerp(ha, hb, k) * 0.24;
          out += `<path d="M${xa} ${ay(0)} L${xb} ${ay(1)} L${xb + dir * -6 * sb} ${ay(1) + 30 * sb} L${xa + dir * -40 * sa} ${ay(0) + 46 * sa}Z" fill="${aw}" stroke="${PAL.ink}" stroke-width="${Math.max(1.5, 4 * sa)}"/>`;
          if (L.light > 0.3) out += `<path d="M${xa} ${ay(0) + 46 * sa} L${xb} ${ay(1) + 30 * sb} L${xb} ${yb} L${xa} ${ya}Z" fill="#000" opacity="${(0.18 * L.light).toFixed(2)}"/>`;   // noon shadow under the awning
          if (L.lamps > 0.05) out += `<path d="M${xa} ${ay(0) + 46 * sa} L${xb} ${ay(1) + 30 * sb} L${xb} ${yb} L${xa} ${ya}Z" fill="#FFC96B" opacity="${(0.22 * L.lamps).toFixed(2)}"/>`;   // lit shop interiors
        });
        return out; };
      s += side(-1) + side(1);
      // traffic receding on the road (headlights / tail-lights at night)
      if (!o.liveTraffic) [[0.32, -1, PAL.coral], [0.55, 1, PAL.cream], [0.72, -1, PAL.teal], [0.84, 1, PAL.mustard]].forEach(([k, lane0, col]) => { const lane = STREET.recedingLane(lane0 > 0 ? 'outgoing' : 'oncoming', o.drive || STREET.driveFor(o.city));   // static (style frames); animated version: layer roadTraffic
        const { x, y, sc } = cityLaneCar(lane, k), w = 150 * sc, h = 70 * sc;   // v4.3: road scale + lane centre (STREET kit), as the live traffic
        s += `<g><ellipse cx="${x}" cy="${y + 4 * sc}" rx="${w * 0.6}" ry="${8 * sc}" fill="#000" opacity="0.3"/><path d="M${x - w / 2} ${y} v${-h * 0.55} q0 ${-h * 0.2} ${w * 0.15} ${-h * 0.25} l${w * 0.1} ${-h * 0.25} h${w * 0.5} l${w * 0.1} ${h * 0.25} q${w * 0.15} ${h * 0.05} ${w * 0.15} ${h * 0.25} v${h * 0.55}Z" fill="${CITY.c(col, '#2A2650', L)}" stroke="${PAL.ink}" stroke-width="${Math.max(1.5, 5 * sc)}" stroke-linejoin="round"/>
          <path d="M${x - w * 0.3} ${y - h * 0.8} h${w * 0.6} l${-w * 0.06} ${h * 0.22} h${-w * 0.48}Z" fill="${CITY.c('#9FD3E6', '#1B1845', L)}"/></g>` +
          (L.lamps > 0.05 ? `<circle cx="${x - w * 0.4}" cy="${y - h * 0.35}" r="${7 * sc + 2}" fill="${lane0 > 0 ? '#FF3B30' : '#FFF1C4'}" opacity="${L.lamps}"/><circle cx="${x + w * 0.4}" cy="${y - h * 0.35}" r="${7 * sc + 2}" fill="${lane0 > 0 ? '#FF3B30' : '#FFF1C4'}" opacity="${L.lamps}"/><circle cx="${x}" cy="${y - h * 0.35}" r="${40 * sc + 10}" fill="url(#bokehG)" opacity="${0.6 * L.lamps}"/>` : ''); });
      // overhead power lines
      for (const k of [0.0, 1.0]) s += `<path d="M-900 ${180 + k * 60} Q ${vx} ${330 + k * 40} 2820 ${170 + k * 70}" stroke="${PAL.ink}" stroke-width="3" fill="none" opacity="0.8"/>`;
      // palms + lamps receding (both sides)
      [[-40, 1.0], [430, 0.55], [700, 0.3]].forEach(([x, sc], i) => { s += cityPalm(x, lerp(1180, vy, 1 - sc) + 0, sc, L, 3 + i) + cityPalm(1920 - x, lerp(1180, vy, 1 - sc), sc, L, 9 + i); });
      [[180, 0.85], [560, 0.45], [780, 0.24]].forEach(([x, sc], i) => { const y = lerp(1180, vy, 1 - sc);
        const Li = j => { if (o.lampT == null) return L; const u = o.lampT - (3.5 + 0.33 * (i * 2 + j)), on = u < 0 ? 0 : u < 0.5 ? (Math.sin(u * 61) > -0.2 ? 1 : 0.3) * clamp(u / 0.15) : 1; return { ...L, lamps: on }; };   // Batch 1: each lamp strikes on at TB + 3.5…5.0 s with a short flicker
        s += cityLamp(x, y, sc * 1.25, Li(0), 1) + cityLamp(1920 - x, y, sc * 1.25, Li(1), -1); });
      // noon top light / blackout: shade the whole street a touch
      return s; },

    /* roadTraffic (v4): cars that actually DRIVE along the street — oncoming in the left lane, outgoing in the right lane,
       constant real speed (m/s), so they grow/shrink and converge on the vanishing point correctly. Uses absolute time,
       so traffic is continuous across cuts. */
    roadTraffic: o => { const L = CITY.L(o), t = o.t ?? 0; let s = '';
      const cars = [[1, 73.7, 9.5, PAL.cream], [1, 2.7, 9.5, PAL.mustard], [1, 21.7, 9.5, PAL.teal],   // v4.2: re-phased so no outgoing car rises from below frame across YOU during the S01 crane/track (abs 2.35–6.75 s)
                     [-1, 65, 8.5, PAL.coral], [-1, 85, 8.5, PAL.teal], [-1, 15, 8.5, '#9AA3B8']   /* v4.4: oncoming lane re-phased so no car passes behind the captions in the S01 crane/track (abs 2.35–6.75 s) */];
      /* v4.2: cars drawn to road scale (×2.4 — about 40 % of a lane wide, was 15 %), centred in their own lane (lane centre =
         half the road half-width at that depth, from the road trapezoid in `mid`), and they leave/enter past the bottom of
         frame (d down to −2.5 m) and fade near the horizon, instead of popping on/off. Same speeds, absolute time. */
      const span = 90, D_MIN = -2.5, CAR_K = o.carScale ?? STREET.CAR_K, [vx, vy] = CITY.VP;
      const DRV = o.drive || STREET.driveFor(o.city);   // v1.2: traffic convention (RHT Lagos/New York · LHT London); default RHT = the approved opening
      /* Batch 1 (B1) — blackout braking (cinematography bible §6; batch1-assets §E). o.brake = {tb, a, react[], head[]} in the same clock
         as o.t. Each car: constant speed until tb + react_i, then a smooth stop at a (3.0 m/s²): D = v·t_r + v·τ − ½aτ², capped at v·t_r + v²/2a.
         Lights: brake from tb + react_i; headlights / tail-lights from tb + head_i (after the transition). Absent → unchanged. */
      const B = o.brake, travel = (i, v) => { if (!B || t <= B.tb + B.react[i]) return v * t;
        const tr = B.tb + B.react[i], tau = Math.min(t - tr, v / B.a); return v * tr + v * tau - 0.5 * B.a * tau * tau; };
      const lights = i => { if (!B) return null; const on = x => clamp((t - x) / 0.25);
        return { head: on(B.tb + B.head[i]), tail: on(B.tb + B.head[i]), brake: on(B.tb + B.react[i]) * 0.95 }; };
      const list = cars.map(([lane, d0, v, col], i) => { const away = lane > 0, D = travel(i, v); let d = away ? d0 + D : d0 - D; d = (((d - D_MIN) % span) + span) % span + D_MIN;
        return { lane: STREET.recedingLane(away ? 'outgoing' : 'oncoming', DRV), away, d, col, lt: lights(i) }; });
      list.sort((a, b) => b.d - a.d).forEach(({ lane, away, d, col, lt }) => { if (d < D_MIN + 0.1 || d > 86) return;
        const { x, y, sc } = cityLaneCar(lane, 1 - (STREET_D0 / (STREET_D0 + d)), { carScale: CAR_K }), fade = Math.min(1, (86 - d) / 14, o.dMin != null ? (d - o.dMin) / 5 : 1); if (fade <= 0) return;   // dMin: keep near traffic out of a shot (fades, no pop)
        s += `<g opacity="${fade.toFixed(3)}">` + cityRoadCar(x, y, sc, col, L, away, lt) + `</g>`; });
      return s; },
    /* rays: the returning sun's light shafts IN FRONT of the street (only when gold > 0) — a light state, not new artwork */
    rays: o => { const L = CITY.L(o); if (!L.sun || !(L.gold > 0.05)) return '';
      const { x: sx = 1450, y: sy = 160 } = L.sun, t = o.t ?? 0; let s = `<defs><linearGradient id="cityRay2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0C8" stop-opacity="0.5"/><stop offset="0.6" stop-color="#FFE0A0" stop-opacity="0.18"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></linearGradient></defs>`;
      [[-0.55, 110], [-0.32, 70], [-0.12, 130], [0.08, 60], [0.3, 100]].forEach(([a, w], i) => { const len = 1900, ex = sx + Math.sin(a) * len - 500, ey = sy + Math.cos(a) * len, k = 0.75 + 0.25 * Math.sin(t * 0.6 + i * 1.3);
        s += `<path d="M${sx - 20} ${sy} L${sx + 20} ${sy} L${ex + w * 2.2} ${ey} L${ex - w * 2.2} ${ey}Z" fill="url(#cityRay2)" opacity="${(0.58 * k * L.gold).toFixed(2)}"/>`; });
      return s + `<circle cx="${sx}" cy="${sy}" r="620" fill="url(#bokehG)" opacity="${0.7 * L.gold}"/><circle cx="${sx}" cy="${sy}" r="240" fill="#FFF4D6" opacity="${0.25 * L.gold}"/>` + flareStreak(sx, sy, 2200, 0.5 * L.gold); },

    /* near: parked bus (left) + market stall (right) */
    near: o => { const L = CITY.L(o); return cityBus(o.busX ?? 120, 1010, 1.05, L) + cityStall(o.stallX ?? 1780, 1010, 1.0, L); },

    /* fg: dark kerb corner — frames the shot and gives depth (blurred by the compositor's depth of field) */
    fg: o => { const L = CITY.L(o), d = CITY.c('#232052', '#05040F', L);
      let s = `<path d="M-900 1200 L-260 1120 C -80 1100, 60 1130, 160 1220 L160 1780 L-900 1780Z" fill="${d}"/>`;
      return s + bokeh(o.t ?? 0, 8, 17, { op: 0.25 + 0.35 * clamp(L.lamps) }); },
  },
};
