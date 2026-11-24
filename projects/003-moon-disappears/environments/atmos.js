/* =====================================================================================================================
   ATMOS — environmental art upgrade (review v4, 18 Nov 2026). Shared by ENV.city (sky, far), ENV.park and ENV.skyline.
   Same light-state contract as ENV.city (L.light 0 night → 1 noon, L.lamps, L.gold, L.sun), so the blackout, the night and
   the return keep working; only the artwork is richer:
     ATM_sky(L, t, sid)        sky overlays: zenith depth, sun-side brightening, horizon haze band (atmospheric perspective)
     ATM_clouds(L, t, o)       volumetric cumulus (sphere-shaded lobes, flat shaded bases, warm sun rims) in 3 depth bands +
                               high cirrus; each band drifts at its own speed; distant clouds fade into the haze
     ATM_sun(x, y, r, vis, t)  soft sun: white core, corona, wide atmospheric bloom (no hard graphic disc)
     ATM_sunWrap(L, sun, t)    light that spills OVER building edges in front of the sun (drawn on the far layer)
     ATM_tower(…)              one skyscraper of a given design, with lit face + shaded side face, material, windows, roof kit
     ATM_skyline(L, t, o)      the downtown skyline in three depth bands (far silhouettes · mid towers · near landmarks)
   ===================================================================================================================== */
const ATM = {
  hz: L => CITY.c('#E4EEF4', '#1B1845', L),                       // horizon haze colour
  mixHaze: (col, L, k) => lerpColor(col, ATM.hz(L), clamp(k) * clamp(L.light ?? 1)),
  sid: L => `a${Math.round((L.light ?? 1) * 100)}g${Math.round((L.gold || 0) * 100)}`,
};
/* ---------------- sky ---------------- */
function ATM_sky(L, t, sid) { const lt = clamp(L.light ?? 1); if (lt < 0.02) return '';
  const warm = L.gold ? '#FFE9C4' : '#FFF6E6', hz = ATM.hz(L);
  let s = `<defs><linearGradient id="atmZ${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E5C9E" stop-opacity="${(0.32 * lt).toFixed(3)}"/><stop offset="0.45" stop-color="#1E5C9E" stop-opacity="0"/></linearGradient>
    <linearGradient id="atmH${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hz}" stop-opacity="0"/><stop offset="0.55" stop-color="${hz}" stop-opacity="${(0.55 * lt).toFixed(3)}"/><stop offset="1" stop-color="${warm}" stop-opacity="${(0.75 * lt).toFixed(3)}"/></linearGradient></defs>`;
  s += `<rect x="-900" y="-700" width="3720" height="1300" fill="url(#atmZ${sid})"/><rect x="-900" y="300" width="3720" height="420" fill="url(#atmH${sid})"/>`;
  return s; }
/* ---------------- clouds ---------------- */
function ATM_cloudDefs(L, sid) { const lt = clamp(L.light ?? 1), g = L.gold || 0;
  const hi = lerpColor(CITY.c('#FFFFFF', '#3A3770', L), '#FFF1D6', 0.5 * g), mid = lerpColor(CITY.c('#EEF2F8', '#2A2858', L), '#FFE3BE', 0.4 * g), sh = lerpColor(CITY.c('#AEB9D2', '#1A1846', L), '#C9A6A8', 0.35 * g), base = CITY.c('#97A3C2', '#141236', L);
  return `<defs><radialGradient id="clL${sid}" cx="0.36" cy="0.3" r="0.78"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${mid}"/><stop offset="1" stop-color="${sh}"/></radialGradient>
    <linearGradient id="clB${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sh}" stop-opacity="0"/><stop offset="0.55" stop-color="${sh}" stop-opacity="0.9"/><stop offset="1" stop-color="${base}"/></linearGradient>
    <linearGradient id="clC${sid}" x1="0" x2="1"><stop offset="0" stop-color="${hi}" stop-opacity="0"/><stop offset="0.5" stop-color="${hi}" stop-opacity="1"/><stop offset="1" stop-color="${hi}" stop-opacity="0"/></linearGradient></defs>`; }
/* one cumulus: a cauliflower of shaded spheres on a flat, shadowed base. x,y = base centre; w = width */
/* [step 6] organic edge: a closed path around (cx,cy) with radii rx/ry, uneven lumps (k = lumpiness), slight tilt — no perfect circles */
function ATM_blob(cx, cy, rx, ry, seed, n = 9, k = 0.22, rot = 0) { const r = rng(seed), pts = [], c = Math.cos(rot), sn = Math.sin(rot);
  for (let i = 0; i < n; i++) { const a = (i + (r() - 0.5) * 0.5) / n * Math.PI * 2, m = 1 + (r() - 0.5) * 2 * k; const px = Math.cos(a) * rx * m, py = Math.sin(a) * ry * m; pts.push([cx + px * c - py * sn, cy + px * sn + py * c]); }
  let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], ox = (p[0] - cx) * (0.10 + r() * 0.14), oy = (p[1] - cy) * (0.10 + r() * 0.14);
    d += ` Q${(p[0] + ox).toFixed(1)} ${(p[1] + oy).toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }
  return d + 'Z'; }
/* one cumulus (step 6 refinement): x,y = base centre; w = width. Each cloud gets its own formation — 'heap' (classic, asymmetric
   peak), 'tower' (tall billow), 'bank' (long, low, flat-topped), 'broken' (a few separate clumps), 'wisp' (thin, ragged) — built
   from lumpy ellipses of very unequal sizes (a few large masses, many small edge billows), on an uneven shaded base. Same
   gradients and light direction as v4, so colour balance is unchanged. o.tall (legacy) biases toward heap/tower; o.shape forces one. */
function ATM_cumulus(x, y, w, seed, sid, o = {}) { const r = rng(seed * 7 + 3), tall = o.tall ?? (0.45 + r() * 0.5);
  const kinds = tall > 0.75 ? ['tower', 'heap', 'heap', 'tower', 'broken'] : tall < 0.35 ? ['bank', 'bank', 'wisp', 'heap', 'broken'] : ['heap', 'bank', 'broken', 'heap', 'tower', 'wisp'];
  const kind = o.shape || kinds[Math.floor(r() * kinds.length)], lobes = [], bases = [];
  const peak = (r() - 0.5) * 0.5;                                                     // where the highest billow sits (asymmetry)
  const mass = (cx, cy, rr, fl = 1) => lobes.push([cx, cy, rr * (0.9 + r() * 0.35), rr * fl * (0.72 + r() * 0.3), (r() - 0.5) * 0.5]);
  if (kind === 'broken') {                                                            // 2–4 separate small clumps along one base
    const m = 2 + Math.floor(r() * 3); for (let j = 0; j < m; j++) { const cx = x + ((j + 0.5) / m - 0.5) * w * 0.95 + (r() - 0.5) * w * 0.08, sz = w * (0.07 + r() * 0.09); bases.push([cx, sz]);
      const nb = 2 + Math.floor(r() * 3); for (let i = 0; i < nb; i++) mass(cx + (r() - 0.5) * sz * 1.6, y - sz * (0.4 + r() * 0.9), sz * (0.6 + r() * 0.6)); }
  } else if (kind === 'wisp') {                                                       // thin, ragged, stretched
    const nb = 5 + Math.floor(r() * 4); for (let i = 0; i < nb; i++) { const u = (r() - 0.5); mass(x + u * w * 0.9, y - w * (0.03 + r() * 0.06), w * (0.06 + r() * 0.07) * (1 - Math.abs(u)), 0.45); }
  } else {
    const H = kind === 'tower' ? 0.55 + tall * 0.35 : kind === 'bank' ? 0.12 + r() * 0.08 : 0.28 + tall * 0.22;   // height / width
    const span = kind === 'bank' ? 1.0 : 0.9;
    const nB = 4 + Math.floor(r() * 4);                                               // base row: uneven sizes, ragged spacing
    for (let i = 0; i < nB; i++) { const u = ((i + 0.5) / nB - 0.5) + (r() - 0.5) * 0.12, prof = Math.max(0.15, 1 - Math.abs(u - peak * 0.4) * 1.7); mass(x + u * w * span, y - w * 0.05, w * (0.05 + 0.08 * prof + r() * 0.05), kind === 'bank' ? 0.7 : 1); }
    const nT = kind === 'bank' ? 3 + Math.floor(r() * 3) : 3 + Math.floor(r() * 4);   // main masses toward the peak (power-law sizes)
    for (let i = 0; i < nT; i++) { const u = peak * 0.5 + (r() - 0.5) * (kind === 'bank' ? 0.85 : 0.55), q = Math.pow(r(), 1.8), rr = w * (0.07 + 0.15 * q) * (kind === 'tower' ? 0.85 : 1);
      mass(x + u * w, y - w * Math.min(H, 0.42) * (0.35 + r() * 0.5) * (1 - Math.abs(u - peak * 0.5) * 0.9), rr, kind === 'bank' ? 0.6 : 1); }
    if (kind === 'tower') { let xx = x + peak * w * 0.35, rr = w * 0.2, yy = y - w * 0.14;   // a broad billowing tower that narrows as it climbs
      while (yy > y - w * Math.min(H, 0.7) * 0.9 && rr > w * 0.08) { mass(xx, yy, rr); mass(xx - rr * (0.6 + r() * 0.4), yy + rr * 0.35, rr * (0.6 + r() * 0.3)); mass(xx + rr * (0.6 + r() * 0.4), yy + rr * 0.3, rr * (0.55 + r() * 0.35));
        yy -= rr * (0.62 + r() * 0.18); rr *= 0.84; xx += (r() - 0.5) * w * 0.07; } }
    const nE = 3 + Math.floor(r() * 5);                                               // small edge billows breaking the outline
    for (let i = 0; i < nE; i++) { const L0 = lobes[Math.floor(r() * lobes.length)], a = -Math.PI * (0.1 + r() * 0.8); mass(L0[0] + Math.cos(a) * L0[2] * 0.95, L0[1] + Math.sin(a) * L0[3] * 0.9, L0[2] * (0.22 + r() * 0.25)); }
  }
  lobes.sort((p, q) => p[1] - q[1]);                                                  // top first (lobes[0] = the highest billow, used for rims)
  const ext = lobes.reduce((m, l) => [Math.min(m[0], l[0] - l[2]), Math.max(m[1], l[0] + l[2])], [1e9, -1e9]);
  const cid = `cc${seed}${sid}`;
  let s = `<defs><clipPath id="${cid}"><rect x="${x - w}" y="${y - w * 2}" width="${w * 2}" height="${w * 2 + 2}"/></clipPath></defs><g clip-path="url(#${cid})">`;
  lobes.forEach(([cx, cy, rx, ry, rot], i) => s += `<path d="${ATM_blob(cx, cy, rx, ry, seed * 13 + i, 8, 0.12, rot)}" fill="url(#clL${sid})"/>`);
  if (kind === 'broken') bases.forEach(([bx, sz], k) => s += `<path d="${ATM_blob(bx, y - w * 0.035, sz * 1.15, w * 0.028, seed * 19 + k, 8, 0.15, 0)}" fill="url(#clB${sid})"/>`);   // each clump on its own little base (no slab across the gaps)
  else if (kind !== 'wisp') { const bw = (ext[1] - ext[0]) * 0.5, bx = (ext[0] + ext[1]) / 2;   // uneven, slightly tilted shaded base
    s += `<path d="${ATM_blob(bx, y - w * 0.04, bw * (0.8 + r() * 0.06), w * (0.035 + r() * 0.025), seed * 17 + 5, 10, 0.18, (r() - 0.5) * 0.04)}" fill="url(#clB${sid})"/>`; }
  s += `</g>`;
  if (o.rim) { const [cx, cy, rx, ry] = lobes[0]; s += `<ellipse cx="${(cx - rx * 0.15).toFixed(1)}" cy="${(cy - ry * 0.2).toFixed(1)}" rx="${(rx * 0.8).toFixed(1)}" ry="${(ry * 0.78).toFixed(1)}" fill="#FFF8EC" opacity="${(0.3 * o.rim).toFixed(2)}"/>`; }
  return s; }
/* the cloudscape: far (small, flat, hazy, slow) · mid · near (large, high, faster) + cirrus. o.y0 shifts all bands vertically */
function ATM_clouds(L, t, o = {}) { const sid = ATM.sid(L), lt = clamp(L.light ?? 1), dy = o.y0 ?? 0, seed = o.seed ?? 77, cover = o.cover ?? 1;
  const vis = 0.35 + 0.65 * lt; let s = ATM_cloudDefs(L, sid);
  // cirrus: thin high streaks
  { const r = rng(seed + 3); for (let i = 0; i < 6; i++) { const x = ((r() * 3600 + t * 3) % 3800) - 900, y = -60 + r() * 160 + dy, w = 400 + r() * 500;
    s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${w.toFixed(0)}" ry="${(6 + r() * 8).toFixed(0)}" fill="url(#clC${sid})" opacity="${(0.32 * vis).toFixed(2)}" transform="rotate(${(-4 + r() * 3).toFixed(1)},${x.toFixed(0)},${y.toFixed(0)})"/>`; } }
  // far band: near the horizon, small, flattened, hazed
  { const r = rng(seed + 11); let g = ''; const fc = [r() * 3700, r() * 3700, r() * 3700]; for (let i = 0; i < Math.round(10 * cover); i++) { const x = (((i < 7 ? fc[i % 3] + (r() - 0.5) * 700 : r() * 3700) + t * 2.5) % 3900 + 3900) % 3900 - 950, y = 462 + r() * 85 + dy, w = 70 + Math.pow(r(), 1.5) * 260;
      g += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(1,0.62) translate(${(-x).toFixed(0)},${(-y).toFixed(0)})">` + ATM_cumulus(x, y, w, seed * 31 + i, sid, { tall: 0.3 }) + `</g>`; }
    s += `<g opacity="${(0.55 * vis).toFixed(2)}">${g}</g>`; }
  // mid band
  { const r = rng(seed + 23); let g = ''; const cl = [r() * 3600, r() * 3600]; for (let i = 0; i < Math.round(5 * cover); i++) { const x = (((i < 3 ? cl[i % 2] + (r() - 0.3) * 520 : r() * 3600) + t * 5) % 3800 + 3800) % 3800 - 900, y = 285 + r() * 160 + dy, w = 130 + Math.pow(r(), 1.4) * 330;
      g += ATM_cumulus(x, y, w, seed * 57 + i, sid, { rim: L.sun ? 0.6 : 0.3 }); }
    s += `<g opacity="${(0.82 * vis).toFixed(2)}">${g}</g>`; }
  // near band: large towering cumulus, high in frame
  { const r = rng(seed + 41); let g = ''; for (let i = 0; i < Math.round(3 * cover); i++) { const x = ((r() * 3600 + t * 8) % 3900) - 950, y = 100 + r() * 140 + dy, w = 230 + Math.pow(r(), 1.2) * 380;
      g += ATM_cumulus(x, y, w, seed * 91 + i, sid, { tall: 0.6 + r() * 0.4, rim: L.sun ? 0.8 : 0.4 }); }
    s += `<g opacity="${(0.9 * vis).toFixed(2)}">${g}</g>`; }
  return s; }
/* ---------------- sun ---------------- */
function ATM_sun(x, y, r, vis = 1, t = 0, gold = 0) { if (vis <= 0.01) return ''; const p = 1 + Math.sin(t * 1.3) * 0.01, id = 'atmS' + Math.round(x) + '_' + Math.round(y);
  return `<defs><radialGradient id="${id}B"><stop offset="0" stop-color="#FFF9EA" stop-opacity="0.6"/><stop offset="0.18" stop-color="#FFF3CF" stop-opacity="0.3"/><stop offset="0.5" stop-color="#FFE7B0" stop-opacity="0.08"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}C"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.62" stop-color="#FFFDF4"/><stop offset="0.86" stop-color="${lerpColor('#FFF4CC', '#FFE09A', gold)}"/><stop offset="1" stop-color="#FFF4CC" stop-opacity="0"/></radialGradient></defs>
    <g opacity="${vis.toFixed(3)}"><circle cx="${x}" cy="${y}" r="${(r * 11 * p).toFixed(1)}" fill="url(#${id}B)"/><circle cx="${x}" cy="${y}" r="${(r * 2.2).toFixed(1)}" fill="url(#${id}B)" opacity="0.9"/>
    <circle cx="${x}" cy="${y}" r="${(r * 1.12).toFixed(1)}" fill="url(#${id}C)"/></g>`; }
/* light wrapping over building edges in front of the sun (screen-like soft glow, on the far layer) */
function ATM_sunWrap(L, sun, t) { if (!sun) return ''; const vis = (sun.vis ?? 1) * clamp((L.light ?? 1) * 1.5); if (vis < 0.03) return '';
  const id = 'atmW' + Math.round(sun.x) + '_' + Math.round(sun.y), R = (sun.r ?? 80) * 5.5;
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#FFF8E8" stop-opacity="0.55"/><stop offset="0.35" stop-color="#FFF1D2" stop-opacity="0.2"/><stop offset="1" stop-color="#FFF1D2" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="${sun.x}" cy="${sun.y}" r="${R.toFixed(0)}" fill="url(#${id})" opacity="${vis.toFixed(3)}"/>`; }
/* ---------------- architecture ---------------- */
/* one tower. x = left edge, y0 = base (ground line of this band), w, h; type: glass | stone | deco | cyl | blade | crown | spire | slab
   d = distance 0 (near) … 1 (far) → atmospheric haze; seed for details */
function ATM_tower(x, y0, w, h, type, L, d, seed, t = 0) { const r = rng(seed), lt = clamp(L.light ?? 1), lamps = clamp(L.lamps ?? 0), sid = ATM.sid(L) + 't' + seed;
  const hazeK = 0.06 + 0.32 * d,   /* [v5b] less haze wash: towers keep their colour and contrast */ top = y0 - h, sw = Math.max(6, w * (type === 'cyl' ? 0 : 0.2));
  const mats = { glass: ['#6F9DC9', '#4E7AA6'], stone: ['#CDBEA8', '#9C8E7C'], deco: ['#D9CFBE', '#A89C88'], cyl: ['#8FB3D2', '#5E83A8'], blade: ['#5D86B5', '#3D6190'], crown: ['#B9C4D4', '#8592A6'], spire: ['#7FA6CC', '#56789E'], slab: ['#C2C9D3', '#8E97A5'] };
  const [f0, s0] = mats[type] || mats.slab, face = ATM.mixHaze(CITY.c(f0, '#17143F', L), L, hazeK), side = ATM.mixHaze(CITY.c(s0, '#100E30', L), L, hazeK * 0.85);
  const glassy = type === 'glass' || type === 'blade' || type === 'cyl' || type === 'spire';
  let s = `<defs><linearGradient id="${sid}g" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${lerpColor(face, '#EAF4FA', glassy ? 0.45 * lt : 0.12 * lt)}"/><stop offset="0.55" stop-color="${face}"/><stop offset="1" stop-color="${lerpColor(face, '#2A3550', 0.18 * lt)}"/></linearGradient>
    <linearGradient id="${sid}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ATM.hz(L)}" stop-opacity="0"/><stop offset="1" stop-color="${ATM.hz(L)}" stop-opacity="${(0.3 * lt * (0.4 + d)).toFixed(3)}"/></linearGradient></defs>`;
  // roof kit / crown
  const roof = [];
  if (type === 'deco') { let yy = top, ww = w; for (let k = 0; k < 3; k++) { const nw = ww * 0.72, nx = x + (w - nw) / 2; roof.push(`<rect x="${nx.toFixed(1)}" y="${(yy - h * 0.07).toFixed(1)}" width="${nw.toFixed(1)}" height="${(h * 0.07 + 1).toFixed(1)}" fill="url(#${sid}g)"/><rect x="${(nx + nw * 0.8).toFixed(1)}" y="${(yy - h * 0.07).toFixed(1)}" width="${(nw * 0.2).toFixed(1)}" height="${(h * 0.07 + 1).toFixed(1)}" fill="${side}"/>`); yy -= h * 0.07; ww = nw; }
    roof.push(`<path d="M${x + w / 2} ${yy} v${-h * 0.12}" stroke="${side}" stroke-width="${Math.max(2, w * 0.03)}"/>`); }
  if (type === 'spire') roof.push(`<path d="M${x + w * 0.2} ${top} L${x + w / 2} ${top - h * 0.16} L${x + w * 0.8} ${top}Z" fill="${side}"/><path d="M${x + w / 2} ${top - h * 0.16} v${-h * 0.14}" stroke="${side}" stroke-width="${Math.max(2, w * 0.025)}"/>`);
  if (type === 'blade') roof.push(`<path d="M${x} ${top} L${x + w} ${top - h * 0.14} L${x + w} ${top}Z" fill="url(#${sid}g)"/>`);
  if (type === 'crown') { roof.push(`<rect x="${x + w * 0.08}" y="${top - h * 0.05}" width="${w * 0.84}" height="${h * 0.05 + 1}" fill="${side}"/>`); for (let k = 0; k < 5; k++) roof.push(`<rect x="${(x + w * (0.12 + k * 0.17)).toFixed(1)}" y="${(top - h * 0.12).toFixed(1)}" width="${(w * 0.06).toFixed(1)}" height="${(h * 0.07).toFixed(1)}" fill="${side}"/>`); }
  if (type === 'cyl') roof.push(`<ellipse cx="${x + w / 2}" cy="${top}" rx="${w / 2}" ry="${w * 0.12}" fill="${lerpColor(face, '#FFFFFF', 0.25 * lt)}"/><path d="M${x + w / 2} ${top - w * 0.1} v${-h * 0.1}" stroke="${side}" stroke-width="3"/>`);
  if (type === 'slab' || type === 'stone' || type === 'glass') { const n = 1 + Math.floor(r() * 3); for (let k = 0; k < n; k++) { const bw = w * (0.12 + r() * 0.14), bx = x + w * (0.1 + r() * 0.7), bh = h * (0.02 + r() * 0.03); roof.push(`<rect x="${bx.toFixed(1)}" y="${(top - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${(bh + 1).toFixed(1)}" fill="${side}"/>`); }
    if (r() < 0.4) roof.push(`<path d="M${(x + w * 0.7).toFixed(1)} ${top} v${(-h * 0.1).toFixed(1)}" stroke="${side}" stroke-width="2.5"/>`); }
  s += roof.join('');
  // body: lit face + side face (the sun is upper left: the right flank is in shade)
  if (type === 'cyl') { s += `<defs><linearGradient id="${sid}c" x1="0" x2="1"><stop offset="0" stop-color="${lerpColor(face, '#FFFFFF', 0.3 * lt)}"/><stop offset="0.45" stop-color="${face}"/><stop offset="1" stop-color="${side}"/></linearGradient></defs><rect x="${x}" y="${top}" width="${w}" height="${h + 160}" fill="url(#${sid}c)"/>`; }
  else s += `<rect x="${x}" y="${top}" width="${w - sw}" height="${h + 160}" fill="url(#${sid}g)"/><path d="M${x + w - sw} ${top} L${x + w} ${top + sw * 0.25} L${x + w} ${top + h + 160} L${x + w - sw} ${top + h + 160}Z" fill="${side}"/>`;
  const fw = (type === 'cyl' ? w : w - sw);
  // facade: glass curtain walls (mullions + floor lines + sky reflection streak) or punched windows
  if (glassy) { const mul = ATM.mixHaze(CITY.c('#3F5F85', '#0D0B28', L), L, hazeK * 0.6);
    for (let mx = x + 8; mx < x + fw - 3; mx += Math.max(7, w / 14)) s += `<path d="M${mx.toFixed(1)} ${top + 4} V${y0 + 160}" stroke="${mul}" stroke-width="1.2" opacity="0.5"/>`;
    for (let fy = top + 10; fy < y0; fy += Math.max(9, h / 30)) s += `<path d="M${x} ${fy.toFixed(1)} h${fw}" stroke="${mul}" stroke-width="1" opacity="0.28"/>`;
    if (lt > 0.2) s += `<path d="M${x + fw * 0.15} ${top} L${x + fw * 0.42} ${top} L${x + fw * 0.15} ${top + h * 0.6} L${x} ${top + h * 0.6} L${x} ${top + h * 0.2}Z" fill="#FFFFFF" opacity="${(0.13 * lt).toFixed(3)}"/>`;
    if (lamps > 0.05) { const rr = rng(seed + 9); for (let fy = top + 10; fy < y0; fy += Math.max(9, h / 30)) if (rr() < 0.42) { const a = x + rr() * fw * 0.6; s += `<rect x="${a.toFixed(1)}" y="${(fy + 1).toFixed(1)}" width="${(fw * (0.15 + rr() * 0.35)).toFixed(1)}" height="${Math.max(3, h / 60).toFixed(1)}" fill="#FFC94A" opacity="${(lamps * (0.45 + rr() * 0.5)).toFixed(2)}"/>`; } } }
  else { const win = ATM.mixHaze(CITY.c(type === 'stone' ? '#4E6788' : '#5B7397', '#141236', L), L, hazeK * 0.7), cw = Math.max(3, w / 13), ch = Math.max(4, h / 26), gx = cw * 0.8, gy = ch * 0.7, rr = rng(seed + 17);
    for (let wx = x + gx; wx + cw < x + fw - gx * 0.5; wx += cw + gx) for (let wy = top + gy * 1.5; wy + ch < y0; wy += ch + gy) { const on = lamps > 0.05 && rr() < 0.5 ? lamps * (0.5 + rr() * 0.5) : 0;
      s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${on ? lerpColor(win, rr() < 0.3 ? '#FFE7B0' : '#FFC94A', on) : win}"/>`;
      if (lt > 0.3 && !on && rr() < 0.25) s += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="${(cw * 0.4).toFixed(1)}" height="${ch.toFixed(1)}" fill="#FFFFFF" opacity="${(0.22 * lt).toFixed(2)}"/>`; }
    if (type === 'deco') for (let px = x + fw / 6; px < x + fw; px += fw / 6) s += `<path d="M${px.toFixed(1)} ${top} V${y0 + 160}" stroke="${lerpColor(face, '#FFFFFF', 0.25 * lt)}" stroke-width="${Math.max(1.5, w * 0.018)}" opacity="0.7"/>`; }
  if (lamps > 0.05 && h > 300) s += `<circle cx="${x + w / 2}" cy="${top - (type === 'spire' ? h * 0.3 : 6)}" r="4" fill="#FF3B30" opacity="${(lamps * (0.6 + 0.4 * Math.sin(t * 3 + seed))).toFixed(2)}"/>`;
  // atmospheric haze toward the base
  s += `<rect x="${x}" y="${top + h * 0.35}" width="${w}" height="${h * 0.65 + 160}" fill="url(#${sid}h)"/>`;
  return s; }
/* the downtown skyline in three depth bands (bases at y = base). Heights match the approved compositions (towers ≈ 170–440 px). */
function ATM_skyline(L, t, o = {}) { const base = o.base ?? 600; let s = '';
  // band A: far silhouettes, low contrast
  { const r = rng(57); let x = -900; const col = ATM.mixHaze(CITY.c('#8EAAC4', '#1A1744', L), L, 0.42);
    while (x < 2820) { const w = 60 + r() * 110, h = 90 + r() * 170, ty = r(); let top = '';
      if (ty < 0.15) top = `<path d="M${x} ${base - h} L${x + w / 2} ${base - h - w * 0.5} L${x + w} ${base - h}Z" fill="${col}"/>`;
      else if (ty < 0.3) top = `<path d="M${x + w / 2} ${base - h} v${-h * 0.25}" stroke="${col}" stroke-width="3"/>`;
      s += top + `<rect x="${x.toFixed(0)}" y="${(base - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h + 120}" fill="${col}"/>`;
      if ((L.lamps ?? 0) > 0.05) for (let k = 0; k < 7; k++) s += `<rect x="${(x + 5 + r() * (w - 12)).toFixed(0)}" y="${(base - h + 8 + r() * (h - 16)).toFixed(0)}" width="4" height="5" fill="#FFC94A" opacity="${(L.lamps * (0.35 + r() * 0.5)).toFixed(2)}"/>`;
      x += w + r() * 24; } }
  s += `<rect x="-900" y="${base - 320}" width="3720" height="340" fill="${ATM.hz(L)}" opacity="${(0.16 * clamp(L.light ?? 1) + 0.04).toFixed(2)}"/>`;
  // band B: the downtown cluster — distinct designs (positions/heights keep the approved silhouette rhythm)
  const B = [[-160, 160, 270, 'blade'], [60, 150, 310, 'deco'], [250, 120, 240, 'stone'], [420, 170, 390, 'glass'], [640, 130, 300, 'cyl'], [820, 190, 440, 'spire'], [1060, 150, 350, 'crown'], [1250, 120, 270, 'stone'], [1420, 180, 410, 'blade'], [1640, 140, 300, 'deco'], [1820, 160, 340, 'glass'], [2020, 150, 250, 'slab']];
  B.forEach(([x, w, h, ty], i) => s += ATM_tower(x, base, w, h, ty, L, 0.22 + 0.12 * (i % 3), 400 + i, t));
  s += `<rect x="-900" y="${base - 130}" width="3720" height="150" fill="${ATM.hz(L)}" opacity="${(0.1 * clamp(L.light ?? 1) + 0.03).toFixed(2)}"/>`;
  return s; }

/* ---------------- landscape: trees, foliage, lawn (ENV.park) ---------------- */
function ATM_leafDefs(L, key, d = 0) { const k = 'lf' + key + ATM.sid(L);
  const hi = ATM.mixHaze(CITY.c('#7CC36A', '#1E2A52', L), L, 0.6 * d), mid = ATM.mixHaze(CITY.c('#3E9358', '#152044', L), L, 0.6 * d), sh = ATM.mixHaze(CITY.c('#1F5E46', '#0C1230', L), L, 0.5 * d);
  return [k, `<defs><radialGradient id="${k}" cx="0.35" cy="0.28" r="0.8"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${mid}"/><stop offset="1" stop-color="${sh}"/></radialGradient></defs>`, sh]; }
/* a mature tree: bark-shaded trunk with forks, a canopy of shaded foliage clumps (dark core → sunlit crown), ground shadow.
   x,y = foot; k = scale (≈1 → 520 px tall); kind: 'broad' | 'round' | 'tall' */
function ATM_tree(x, y, k, L, t, seed = 1, kind = 'broad', d = 0) { const r = rng(seed), sw = Math.sin(t * 0.8 + seed) * 1.6, lt = clamp(L.light ?? 1);
  const [lid, ldef, lsh] = ATM_leafDefs(L, seed, d), bark = ATM.mixHaze(CITY.c('#6A4A30', '#1A1230', L), L, 0.5 * d), barkL = ATM.mixHaze(CITY.c('#8C6A48', '#241A3A', L), L, 0.5 * d), ink = d > 0.4 ? lsh : PAL.ink;
  const H = { broad: 470, round: 430, tall: 560 }[kind], CW = { broad: 330, round: 250, tall: 190 }[kind];
  let s = ldef + `<g transform="translate(${x},${y}) scale(${k})">`;
  s += `<ellipse cx="${80}" cy="6" rx="${CW * 1.05}" ry="${CW * 0.16}" fill="#0B1A12" opacity="${(0.22 * lt).toFixed(2)}"/>`;   // shadow on the lawn (sun upper-left → falls right)
  // trunk with two forks
  const tr = `M-26 0 C -18 -90, -22 -170, -10 -${H * 0.48} L 12 -${H * 0.48} C 18 -170, 16 -90, 30 0Z`;
  s += `<path d="${tr}" fill="${bark}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/><path d="M-6 -20 C -2 -100, -6 -170, 0 -${H * 0.46}" stroke="${barkL}" stroke-width="7" fill="none" opacity="0.7"/>`;
  s += `<path d="M0 -${H * 0.42} C -40 -${H * 0.55}, -90 -${H * 0.6}, -120 -${H * 0.7}" stroke="${bark}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M4 -${H * 0.44} C 50 -${H * 0.56}, 100 -${H * 0.62}, 130 -${H * 0.74}" stroke="${bark}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  // canopy (step 6): irregular leafy masses of very unequal size and aspect (a few big crown masses, mid clumps, small edge
  // tufts), scalloped leafy edges, back masses shaded darker, lit front masses, sky gaps with branches showing through.
  const clumps = [], nBig = kind === 'tall' ? 3 : 4, nMid = kind === 'tall' ? 6 : 8, nTuft = kind === 'tall' ? 7 : 10;
  const crownY = -H * 0.72 - (kind === 'tall' ? H * 0.06 : 0), ax = CW * 0.62, ay = CW * (kind === 'tall' ? 0.95 : 0.5), lean = (r() - 0.5) * 0.3;
  const place = (rad, spread) => { const a = r() * Math.PI * 2, q = Math.pow(r(), 0.7) * spread; return [Math.cos(a) * ax * q + lean * CW * (q - 0.3), crownY + Math.sin(a) * ay * q * (Math.sin(a) > 0 ? 0.8 : 1.1), rad]; };
  for (let i = 0; i < nBig; i++) clumps.push([...place(CW * (0.30 + r() * 0.12), 0.45), 0]);
  for (let i = 0; i < nMid; i++) clumps.push([...place(CW * (0.17 + r() * 0.10), 0.85), 1]);
  for (let i = 0; i < nTuft; i++) clumps.push([...place(CW * (0.08 + r() * 0.07), 1.12), 2]);
  clumps.sort((p, q) => p[1] - q[1]);   // upper/back first … lower/front masses overlap
  const shapes = clumps.map(([cx, cy, rad, tier], i) => [cx, cy, ATM_blob(cx, cy, rad * (1 + r() * 0.3), rad * (0.72 + r() * 0.28), seed * 101 + i, tier === 2 ? 7 : 11, tier === 0 ? 0.16 : 0.22, (r() - 0.5) * 0.6), tier, rad]);
  s += `<g transform="rotate(${sw.toFixed(2)},0,-${H * 0.5})">`;
  s += shapes.map(([cx, cy, d]) => `<path d="${d}" fill="${ink}" stroke="${ink}" stroke-width="14" stroke-linejoin="round"/>`).join('');   // one clean silhouette outline
  // branches seen through the canopy gaps (drawn over the dark core, under the lit masses)
  const bx1 = CW * 0.35, bx2 = CW * 0.5; s += `<path d="M-${bx1} -${H * 0.7} C -${bx1 + 20} -${H * 0.75}, -${bx2 - 10} -${H * 0.77}, -${bx2} -${H * 0.76} M${bx1} -${H * 0.73} C ${bx1 + 20} -${H * 0.79}, ${bx2 - 10} -${H * 0.8}, ${bx2} -${H * 0.78} M0 -${H * 0.5} C 6 -${H * 0.66}, -10 -${H * 0.78}, 6 -${H * 0.92}" stroke="${bark}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  s += shapes.map(([cx, cy, d, tier], i) => { const back = cy < crownY - ay * 0.15 && tier !== 2 ? 0 : 1;   // upper-back masses sit in their own shade
      return `<path d="${d}" fill="url(#${lid})"/>` + (i % 3 === 0 || (cx > CW * 0.15 && cy > crownY) ? `<path d="${d}" fill="${lsh}" opacity="${(0.28 * (0.5 + 0.5 * lt)).toFixed(2)}"/>` : ''); }).join('');
  // leaf texture: small light dabs on the sunlit upper-left, dark dabs low right
  const rr2 = rng(seed + 50); for (let i = 0; i < 34; i++) { const [cx, cy, , , rad] = shapes[Math.floor(rr2() * shapes.length)], u = rr2() * 6.28, q = rad * 0.7 * rr2(), px = cx + Math.cos(u) * q, py = cy + Math.sin(u) * q, lit = (px < 0 && py < crownY);
    s += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(rad * 0.14).toFixed(1)}" ry="${(rad * 0.07).toFixed(1)}" fill="${lit ? '#CDEB9A' : lsh}" opacity="${((lit ? 0.45 : 0.35) * (0.4 + 0.6 * lt)).toFixed(2)}" transform="rotate(${(-30 + rr2() * 60).toFixed(0)},${px.toFixed(1)},${py.toFixed(1)})"/>`; }
  s += `</g></g>`;
  return s; }
/* the far treeline: a continuous band of varied canopies (hazed, with soft depth shading) */
function ATM_treeline(L, t, o = {}) { const y = o.y ?? 640, r = rng(o.seed ?? 5); let s = '';
  const [lid, ldef, lsh] = ATM_leafDefs(L, 'tl', 0.55), [lid2, ldef2, lsh2] = ATM_leafDefs(L, 'tl2', 0.35);
  s += ldef + ldef2 + `<rect x="-900" y="${y - 20}" width="3800" height="80" fill="${lsh}"/>`;
  for (let pass = 0; pass < 2; pass++) for (let x = -900 + pass * 70; x < 2900; x += 95 + r() * 70) { const h = (pass ? 120 : 160) + r() * 90, w = 80 + r() * 60, id = pass ? lid2 : lid, yy = y + (pass ? 12 : 0);
    if (r() < 0.12) { s += `<path d="M${x} ${yy} L${x + w * 0.45} ${yy - h * 1.15} L${x + w * 0.9} ${yy}Z" fill="url(#${id})"/>`; continue; }   // a cypress
    for (let k = 0, nk = 2 + Math.floor(r() * 4); k < nk; k++) { const rr = w * (0.3 + r() * 0.45); s += `<path d="${ATM_blob(x + (r() - 0.5) * w, yy - h * (0.35 + r() * 0.45), rr * (1 + r() * 0.3), rr * (0.75 + r() * 0.3), Math.floor(x * 7 + k * 13 + pass * 101), 9, 0.2, (r() - 0.5) * 0.5)}" fill="url(#${id})"/>`; } }
  s += `<rect x="-900" y="${y - 260}" width="3800" height="300" fill="${ATM.hz(L)}" opacity="${(0.12 * clamp(L.light ?? 1)).toFixed(3)}"/>`;
  return s; }
/* the lawn: mown stripes in perspective, tree shadows, a stone-edged path, flower beds and shrubs, the pond with a stone rim */
function ATM_lawn(L, t, o = {}) { const lt = clamp(L.light ?? 1), sid = ATM.sid(L);
  const g0 = CITY.c('#7DBE6A', '#16284E', L), g1 = CITY.c('#4C9E5E', '#13234A', L), g2 = CITY.c('#3C8752', '#0F1C3E', L), path = CITY.c('#DCCBA4', '#28244C', L), pathE = CITY.c('#B9A27A', '#1E1A40', L), stone = CITY.c('#CFC7B8', '#2A2850', L);
  let s = `<defs><linearGradient id="lwn${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ATM.mixHaze(g0, L, 0.35)}"/><stop offset="0.25" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient>
    <linearGradient id="pth${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ATM.mixHaze(path, L, 0.3)}"/><stop offset="1" stop-color="${path}"/></linearGradient></defs>`;
  s += `<path d="M-900 660 C 0 640, 900 650, 2900 640 L2900 1600 L-900 1600Z" fill="url(#lwn${sid})"/>`;
  for (let i = 0; i < 12; i++) { const a = -0.9 + i * 0.17; s += `<path d="M${960 + a * 300} 650 L${960 + a * 3800} 1600 L${960 + (a + 0.085) * 3800} 1600 L${960 + (a + 0.085) * 300} 650Z" fill="#FFFFFF" opacity="${(0.045 * lt).toFixed(3)}"/>`; }   // mowing stripes
  s += `<ellipse cx="560" cy="905" rx="320" ry="40" fill="#0B1A12" opacity="${(0.12 * lt).toFixed(2)}"/><ellipse cx="1700" cy="700" rx="220" ry="20" fill="#0B1A12" opacity="${(0.1 * lt).toFixed(2)}"/>`;   // shadows of trees beyond frame
  // the path (same geometry as before — the cast walk on it), with a stone edge and paving texture
  const P = 'M300 1600 C 560 1000, 820 760, 980 660 L1040 660 C 1000 780, 900 1050, 980 1600Z';
  s += `<path d="${P}" fill="${pathE}" transform="translate(-10,0) scale(1.012,1)"/><path d="${P}" fill="url(#pth${sid})"/>`;
  for (let j = 0; j < 14; j++) { const u = j / 14, yy = 660 + u * u * 940, xl = 980 - 680 * u * u + 80 * u, xr = 1040 - 60 * u * u + 0 * u; s += `<path d="M${(xl + 8).toFixed(0)} ${yy.toFixed(0)} L${(xr - 8).toFixed(0)} ${(yy - 2).toFixed(0)}" stroke="${pathE}" stroke-width="${(1 + u * 3).toFixed(1)}" opacity="0.45"/>`; }
  // flower beds + shrubs (left of the path and around the pond)
  const flower = (x, y, w, cols, seed) => { const r = rng(seed); let f = `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.22}" fill="${CITY.c('#5A3E2C', '#161236', L)}"/>`;
    for (let i = 0; i < w / 5; i++) { const fx = x + (r() - 0.5) * w * 1.7, fy = y + (r() - 0.6) * w * 0.3; f += `<circle cx="${fx.toFixed(0)}" cy="${fy.toFixed(0)}" r="${(3 + r() * 4).toFixed(1)}" fill="${CITY.c(cols[Math.floor(r() * cols.length)], '#2A2858', L)}"/>`; }
    return f; };
  const shrub = (x, y, w, seed) => { const [lid, ldef] = ATM_leafDefs(L, 'sh' + seed, 0.15), r = rng(seed); let f = ldef; for (let i = 0; i < 5; i++) f += `<circle cx="${(x + (r() - 0.5) * w).toFixed(0)}" cy="${(y - w * 0.25 - r() * w * 0.2).toFixed(0)}" r="${(w * (0.25 + r() * 0.12)).toFixed(0)}" fill="url(#${lid})"/>`; return f; };
  s += shrub(780, 700, 90, 3) + shrub(1180, 690, 70, 4) + shrub(1880, 690, 110, 5) + shrub(-120, 720, 140, 6);
  s += flower(420, 760, 120, ['#FF6B6B', '#FFD166', '#F78FB3'], 11) + flower(1250, 740, 70, ['#FFD166', '#FFFFFF'], 12) + flower(1210, 1020, 110, ['#F78FB3', '#C77DFF', '#FFFFFF'], 13);
  // the pond: stone rim, sky reflection, ripples
  const water = CITY.c('#4C8FC4', '#0B1236', L);
  s += `<defs><linearGradient id="pnd${sid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lerpColor(water, '#DCEFF8', 0.45 * lt)}"/><stop offset="1" stop-color="${water}"/></linearGradient></defs>`;
  s += `<ellipse cx="1520" cy="762" rx="312" ry="56" fill="${stone}" stroke="${PAL.ink}" stroke-width="4"/><ellipse cx="1520" cy="760" rx="292" ry="46" fill="url(#pnd${sid})"/>`;
  for (let i = 0; i < 3; i++) { const p = ((o.pondT ?? t) * 0.35 + i / 3) % 1; s += `<ellipse cx="1520" cy="760" rx="${50 + p * 220}" ry="${8 + p * 32}" fill="none" stroke="${CITY.c('#E4F4FB', '#3A4A8A', L)}" stroke-width="2.5" opacity="${(1 - p) * 0.7}"/>`; }
  return s; }

/* rim-lit cumulus (dawn / sunset): a warm copy pushed toward the sun peeks out around the cloud's sun-facing edge */
function ATM_rimCloud(x, y, w, seed, L, toSun = [1, -1], rimCol = '#FFC94A', rim = 1) { const sid = ATM.sid(L) + 'r', r = ATM_cloudDefs(L, sid);
  const n = Math.hypot(toSun[0], toSun[1]) || 1, dx = toSun[0] / n * w * 0.035, dy = toSun[1] / n * w * 0.035;
  const body = ATM_cumulus(x, y, w, seed, sid), glow = body.replace(/fill="url\(#clL[^"]*\)"/g, `fill="${rimCol}"`).replace(/fill="url\(#clB[^"]*\)"/g, 'fill="none"').replace(/clip-path="url\(#cc/g, 'clip-path="url(#cc');
  return r + `<g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)})" opacity="${(0.9 * rim).toFixed(2)}">${glow.replace(/id="cc/g, 'id="ccg').replace(/url\(#cc/g, 'url(#ccg')}</g>` + body; }
