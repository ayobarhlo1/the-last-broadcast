/* =====================================================================
   ENV.park — Lagos city park (Batch 1 · B3). Adapted from the episode-01 setPark (lawn, pond, tree, bench) and
   rebuilt as depth layers driven by the SAME light state as ENV.city (opts.ls: light, lamps, stars, gold, sun),
   so noon, blackout night and the return read as one world. The city towers + expressway stand beyond the trees.
   Layers (m): sky 90 · far 55 (city.far) · treeline 30 · lawn 16 (ground) · near 9 (big tree, bench, lamps) · wall 5 (low
   foreground wall + planters: extras "sitting" are staged directly behind it, legs hidden — no seated rig needed).
   Options: sun {x,y,r} (noon disc, drawn while light > 0), picnic (bool), pondT (ripples).
   ===================================================================== */
const PARK = {
  c: (day, night, L) => CITY.c(day, night, L),
};
function parkTree(x, y, k, L, t, seed = 1) {
  const sw = Math.sin(t * 0.9 + seed) * 2.2, trunk = PARK.c('#6B4A2A', '#1A1230', L), cols = ['#2E8B57', '#38A169', '#48BB78'].map(c => PARK.c(c, '#141236', L));
  return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0 C 10 -120, -10 -200, 20 -300" stroke="${PAL.ink}" stroke-width="44" fill="none" stroke-linecap="round"/>` +
    `<path d="M0 0 C 10 -120, -10 -200, 20 -300" stroke="${trunk}" stroke-width="30" fill="none" stroke-linecap="round"/>` +
    `<g transform="rotate(${sw.toFixed(2)},20,-300)"><circle cx="-70" cy="-350" r="120" fill="${cols[0]}" stroke="${PAL.ink}" stroke-width="6"/>` +
    `<circle cx="90" cy="-380" r="130" fill="${cols[1]}" stroke="${PAL.ink}" stroke-width="6"/><circle cx="10" cy="-470" r="120" fill="${cols[2]}" stroke="${PAL.ink}" stroke-width="6"/></g></g>`;
}
function parkBlanket(x, y, w, col, L) {
  return `<g transform="translate(${x},${y})"><path d="M${-w / 2} 0 L${w / 2 - 30} -6 L${w / 2} 22 L${-w / 2 + 24} 28Z" fill="${PARK.c(col, '#1E1B4A', L)}" stroke="${PAL.ink}" stroke-width="4"/>` +
    `<path d="M${-w / 4} 2 L${-w / 4 + 10} 25 M${w / 4} -3 L${w / 4 + 10} 24" stroke="${PARK.c('#F3E9D2', '#2A2650', L)}" stroke-width="5" opacity="0.7"/>` +
    `<rect x="${w / 6}" y="-22" width="44" height="26" rx="6" fill="${PARK.c('#C9A06A', '#2A2240', L)}" stroke="${PAL.ink}" stroke-width="4"/></g>`;   // hamper
}
ENV.park = {
  depths: { sky: 90, far: 55, treeline: 30, lawn: 16, near: 9, wall: 5 }, ground: 'lawn',
  layers: {
    sky: o => envLayer('city', 'sky', o.sun ? { ...o, ls: { ...(o.ls || {}), sun: { r: 80, ...o.sun } } } : o),   /* [v4] the sun is drawn by the city sky (soft ATM sun, behind the clouds) */
    far: o => envLayer('city', 'far', o),
    treeline: o => ATM_treeline(CITY.L(o), o.t ?? 0),   /* [v4] varied hazed canopies (environments/atmos.js) */
    lawn: o => { const L = CITY.L(o), t = o.t ?? 0, g = PARK.c('#4FA06E', '#13234A', L), g2 = PARK.c('#3C8A6A', '#101C3E', L), path = PARK.c('#D9C9A6', '#26224A', L);
      let s = ATM_lawn(L, t, o);   /* [v4] stripes, shadows, stone-edged path, beds, shrubs, stone-rimmed pond */
      if (o.picnic !== false) s += parkBlanket(560, 840, 260, PAL.coral, L) + parkBlanket(1250, 900, 240, PAL.teal, L) + parkBlanket(1820, 860, 220, PAL.mustard, L);
      // lamp posts along the path (lit at night)
      [[880, 700, 0.55], [1110, 700, 0.55], [700, 860, 0.8]].forEach(([x, y, k], i) => s += cityLamp(x, y, k, L, i % 2 ? -1 : 1) + (L.lamps > 0.05 ? lightPool(x, y + 6, 160 * k, 40 * k, '#FFC96B', 0.4 * L.lamps) : ''));
      return s; },
    near: o => { const L = CITY.L(o), t = o.t ?? 0;
      return ATM_tree(150, 1010, 1.15, L, t, 1, 'broad') + ATM_tree(2060, 975, 1.0, L, t, 2, 'round') +   /* [v4] mature layered trees */
        `<g transform="translate(1180,1020)"><rect x="-150" y="-60" width="300" height="20" rx="6" fill="${PARK.c('#8A5A3A', '#22183A', L)}" stroke="${PAL.ink}" stroke-width="5"/><rect x="-150" y="-110" width="300" height="20" rx="6" fill="${PARK.c('#8A5A3A', '#22183A', L)}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-130 -40 v44 M130 -40 v44" stroke="${PAL.ink}" stroke-width="8"/></g>`; },
    wall: o => { const L = CITY.L(o), w = PARK.c('#C9B79A', '#1C1940', L), top = PARK.c('#E8DCC4', '#26224F', L), pl = PARK.c('#2E8B57', '#101A36', L);
      let s = `<rect x="-900" y="${o.wallY ?? 990}" width="3800" height="700" fill="${w}" stroke="${PAL.ink}" stroke-width="5"/><rect x="-900" y="${(o.wallY ?? 990) - 16}" width="3800" height="26" fill="${top}" stroke="${PAL.ink}" stroke-width="5"/>`;
      for (let x = -800; x < 2900; x += 520) s += `<ellipse cx="${x}" cy="${(o.wallY ?? 990) - 20}" rx="90" ry="34" fill="${pl}" stroke="${PAL.ink}" stroke-width="4"/>`;
      return s; },
  },
};
