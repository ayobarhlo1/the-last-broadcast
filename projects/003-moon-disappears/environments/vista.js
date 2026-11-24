/* =====================================================================================================================
   VISTA (final mix v5b, 18 Nov 2026): the city seen FROM A ROOFTOP, for the daylight close shots that used the street's far layer
   as their backdrop (S6-12 "The Sun is back.", S7-08 "Every morning.", S7-11 Pip at golden hour). The street's far layer was
   designed to sit behind the street's buildings; seen alone, its lower half (tower bodies under the expressway) read as a washed,
   mirrored second skyline. The vista keeps the approved downtown skyline (ATM_skyline) on the horizon and replaces everything
   below it with a lived-in Lagos roofscape in three receding rows: pastel mid-rise blocks in the street's palette, lit faces and
   shaded sides, window grids, parapets, black and blue water tanks, AC units, satellite dishes, palms between buildings — hazier
   with distance, warmer at golden hour. Same light-state contract as ENV.city (L.light, L.lamps, L.gold).
     ATM_vista(L, t, o)   o.base = skyline base / horizon y (default 600) · o.seed
   ===================================================================================================================== */
function ATM_roofscape(L, t, o = {}) {   // the roofscape alone (also used by ENV.city far, under the expressway)
  const base = o.base ?? 600, lt = clamp(L.light ?? 1), g = L.gold || 0, r = rng(o.seed ?? 31);
  const WALLS = ['#F2C14E', '#F28C6B', '#8FD3C7', '#F6E7C8', '#C9A7E0', '#A7D3F2', '#F4A6A0', '#BFD98A'];
  const warm = c => lerpColor(c, '#FFB45A', 0.32 * g);
  let s = '';
  // the haze where the city meets the skyline (atmospheric perspective, warm at golden hour)
  s += `<defs><linearGradient id="vsH${ATM.sid(L)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ATM.hz(L)}" stop-opacity="0"/><stop offset="0.6" stop-color="${lerpColor(ATM.hz(L), '#FFD9A0', 0.5 * g)}" stop-opacity="${(0.34 * lt).toFixed(2)}"/><stop offset="1" stop-color="${ATM.hz(L)}" stop-opacity="0"/></linearGradient></defs>`;
  const ROWS = [{ y: base - 30, h: [50, 110], w: [70, 130], k: 0.5 }, { y: base + 60, h: [70, 150], w: [110, 190], k: 0.3 }, { y: base + 170, h: [90, 190], w: [160, 260], k: 0.12 }];
  ROWS.forEach((R, ri) => {
    let x = -900 + r() * 80, row = '';
    while (x < 2860) {
      const w = R.w[0] + r() * (R.w[1] - R.w[0]), h = (R.h[0] + r() * (R.h[1] - R.h[0])) * (r() < 0.15 ? 1.9 : r() < 0.35 ? 0.6 : 1), top = R.y - h * 0.35 - r() * h * 0.3, sw = w * (0.12 + 0.06 * ri);
      const wall = ATM.mixHaze(warm(CITY.c(WALLS[Math.floor(r() * WALLS.length)], '#1C1A48', L)), L, R.k), side = shadeColor(wall, 0.78), roofC = ATM.mixHaze(CITY.c('#D8CFC0', '#24224E', L), L, R.k);
      const ink = ri === 2 ? PAL.ink : ATM.mixHaze(CITY.c('#3A3560', '#0E0C2A', L), L, R.k * 0.8), sk = ri === 2 ? 4 : 2;
      row += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${(1500 - top).toFixed(1)}" fill="${wall}" stroke="${ink}" stroke-width="${sk}"/>`;
      row += `<rect x="${(x + w - sw).toFixed(1)}" y="${top.toFixed(1)}" width="${sw.toFixed(1)}" height="${(1500 - top).toFixed(1)}" fill="${side}" opacity="0.9"/>`;   // shaded side (sun upper-left)
      if (g > 0.3 && lt > 0.2) row += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(w - sw).toFixed(1)}" height="${(h * 0.5).toFixed(1)}" fill="#FFB45A" opacity="${(0.14 * g).toFixed(2)}"/>`;   // low sun warming the lit faces
      row += `<rect x="${(x - 3).toFixed(1)}" y="${(top - 8 - ri * 3).toFixed(1)}" width="${(w + 6).toFixed(1)}" height="${(10 + ri * 3).toFixed(1)}" fill="${roofC}" stroke="${ink}" stroke-width="${sk}"/>`;   // parapet
      // windows: a grid on the lit face, darker glass, a sky-reflection glint on some
      const cw = 9 + ri * 5, ch = 12 + ri * 6, gx = 9 + ri * 6, gy = 13 + ri * 8, glass = ATM.mixHaze(CITY.c('#5C7FA8', '#FFC94A', L), L, R.k), glint = ATM.mixHaze('#DDF2FF', L, R.k);
      for (let yy = top + 16 + ri * 4; yy < top + 700; yy += ch + gy) for (let xx = x + gx * 0.8; xx < x + w - sw - cw; xx += cw + gx)
        row += `<rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${cw}" height="${ch}" fill="${(L.lamps ?? 0) > 0.3 && r() < 0.4 ? '#FFC94A' : glass}"/>` + (r() < 0.18 && lt > 0.3 ? `<rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${(cw * 0.35).toFixed(1)}" height="${ch}" fill="${glint}" opacity="0.6"/>` : '');
      // roof clutter: water tanks (black/blue poly tanks), AC units, a dish
      const nT = Math.floor(r() * 3);
      for (let k = 0; k < nT; k++) { const tw = (14 + ri * 9) * (0.8 + r() * 0.5), tx = x + 8 + r() * (w - tw - 16), th = tw * 1.15, tc = ATM.mixHaze(CITY.c(r() < 0.6 ? '#2B2F3A' : '#2F5D8C', '#0E0C26', L), L, R.k);
        row += `<rect x="${tx.toFixed(1)}" y="${(top - 8 - th).toFixed(1)}" width="${tw.toFixed(1)}" height="${th.toFixed(1)}" rx="${(tw * 0.18).toFixed(1)}" fill="${tc}" stroke="${ink}" stroke-width="${sk * 0.6}"/><ellipse cx="${(tx + tw / 2).toFixed(1)}" cy="${(top - 8 - th).toFixed(1)}" rx="${(tw / 2).toFixed(1)}" ry="${(tw * 0.14).toFixed(1)}" fill="${lerpColor(tc, '#FFFFFF', 0.25 * lt)}"/>`; }
      if (r() < 0.5) { const aw = 12 + ri * 8, ax = x + w * (0.15 + r() * 0.6); row += `<rect x="${ax.toFixed(1)}" y="${(top - 8 - aw * 0.7).toFixed(1)}" width="${aw}" height="${(aw * 0.7).toFixed(1)}" fill="${ATM.mixHaze(CITY.c('#C9CDD6', '#2A2850', L), L, R.k)}" stroke="${ink}" stroke-width="${sk * 0.6}"/>`; }
      if (r() < 0.25) { const dr = 8 + ri * 6, dx = x + w * (0.2 + r() * 0.6); row += `<path d="M${(dx - dr).toFixed(1)} ${(top - 8 - dr).toFixed(1)} A${dr} ${dr} 0 0 0 ${(dx + dr).toFixed(1)} ${(top - 8 - dr * 0.4).toFixed(1)}Z" fill="${ATM.mixHaze(CITY.c('#E8E6E0', '#2C2A56', L), L, R.k)}" stroke="${ink}" stroke-width="${sk * 0.6}"/>`; }
      x += w + (r() < 0.3 ? 20 + r() * 50 : 2);
      if (ri > 0 && r() < 0.12) row += `<g opacity="${(1 - R.k * 0.6).toFixed(2)}">${cityPalm(x - 10, R.y + 60 + ri * 20, 0.28 + ri * 0.12, L, Math.floor(x))}</g>`;   // palms between buildings
    }
    s += row;
    if (ri < 2) s += `<rect x="-900" y="${(R.y - 260).toFixed(0)}" width="3720" height="420" fill="url(#vsH${ATM.sid(L)})"/>`;   // haze between the rows
  });
  return s;
}
function ATM_vista(L, t, o = {}) { return ATM_skyline(L, t, { base: o.base ?? 600 }) + ATM_roofscape(L, t, o) + ATM_sunWrap(L, L.sun || o.sun, t); }
