/* =====================================================================
   ENV.earthorb — Earth from orbit (ADAPTED from the series earthSpace + ENV.space parts)
   States (opts): lit 0..1 (sunlight reaching Earth) · dir [x,y] (toward the Sun; screen-left by continuity)
   lights 0..1 (city lights) · limb 0..1 (glowing atmospheric limb on the sunlit side)
   lit 1 = day side + night side; lit 0 = whole planet in night with city lights;
   the RETURN = lit ramps 0 → 1 with the terminator fixed: only the Sun-facing hemisphere lights up.
   Layers (m): deep 300 (reuses ENV.space.deep) · earth 40 · dust 10
   ===================================================================== */
function orbitEarth(x, y, r, o = {}) {
  const t = o.t ?? 0, lit = clamp(o.lit ?? 1), dir = o.dir || [-1, -0.15], lights = o.lights ?? 1, id = 'oe' + Math.round(r);
  const n = Math.hypot(dir[0], dir[1]), dx = dir[0] / n, dy = dir[1] / n, ang = Math.atan2(dy, dx) * 180 / Math.PI;
  let s = `<defs><clipPath id="${id}c"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
    <radialGradient id="${id}h" cx="0.5" cy="0.5" r="0.5"><stop offset="0.9" stop-color="#5FD8FF" stop-opacity="0"/><stop offset="0.955" stop-color="#9FEFFF" stop-opacity="0.9"/><stop offset="1" stop-color="#5FD8FF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}t" x1="${0.5 + dx * 0.5}" y1="${0.5 + dy * 0.5}" x2="${0.5 - dx * 0.5}" y2="${0.5 - dy * 0.5}">
      <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="0.47" stop-color="#000" stop-opacity="0"/><stop offset="0.53" stop-color="#03040F" stop-opacity="0.9"/><stop offset="1" stop-color="#03040F" stop-opacity="0.94"/></linearGradient></defs>`;
  // glowing limb on the sunlit side (only when sunlight reaches Earth)
  if (lit > 0.02) s += `<g opacity="${lit.toFixed(2)}"><circle cx="${x}" cy="${y}" r="${r * 1.06}" fill="url(#${id}h)"/></g>`;
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${lerpColor('#070A1E', '#1F6AA8', lit)}"/>`;
  s += `<g clip-path="url(#${id}c)"><g transform="translate(${-((t * 4) % (r * 4))},0)">` +
    [0, 1, 2].map(k => worldMap(x - r * 1.8 + k * r * 4, y - r * 0.95, r * 4, r * 2, lerpColor('#0D1124', '#5E9447', lit), null)).join('') + `</g>`;
  { const rr = rng(4); for (let i = 0; i < 40; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r * 0.95;
    s += `<ellipse cx="${(x + Math.cos(a) * d).toFixed(0)}" cy="${(y + Math.sin(a) * d).toFixed(0)}" rx="${(r * (0.06 + rr() * 0.16)).toFixed(0)}" ry="${(r * (0.015 + rr() * 0.025)).toFixed(0)}" fill="#FFFFFF" opacity="${((0.2 + rr() * 0.35) * (0.15 + 0.85 * lit)).toFixed(2)}"/>`; } }
  // night: fixed terminator (sharp, Sun-facing half lit) blended by lit; full darkness when no sunlight arrives
  s += `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="url(#${id}t)" opacity="${lit.toFixed(3)}"/>`;
  if (lit < 1) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#03040F" opacity="${(0.9 * (1 - lit)).toFixed(3)}"/>`;
  // city lights wherever it is night — Batch 2 (bible §9, Scene 3): ON LAND ONLY, clustered on the continents' city regions
  // (engine LAND_PTS, map space), scrolled exactly like the map so they turn with the planet; never over the oceans.
  { const rr = rng(12), off = (t * 4) % (r * 4), sx = r * 4 / 1000, sy = r * 2 / 500;
    for (let k = 0; k < 3; k++) LAND_PTS.forEach(([mx, my], j) => { for (let n = 0; n < 7; n++) {
      const qx = mx + (rr() - 0.5) * 46, qy = my + (rr() - 0.5) * 30, px = x - r * 1.8 + k * r * 4 + qx * sx - off, py = y - r * 0.95 + qy * sy;
      if (Math.hypot(px - x, py - y) > r * 0.96) continue;
      const side = ((px - x) * dx + (py - y) * dy) / r, nightK = lit < 1 ? Math.max(1 - lit, clamp(-side * 6)) : clamp(-side * 6);
      if (nightK < 0.05) continue; const big = n === 0;
      s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(big ? 2.8 : 1.4).toFixed(1)}" fill="#FFD27A" opacity="${(nightK * lights * (0.5 + rr() * 0.5)).toFixed(2)}"/>`; } }); }
  s += `</g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#sphereShade)" opacity="0.55"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${PAL.ink}" stroke-width="6" opacity="0.6"/>`;
  // subtle night-side rim (Batch 2, bible §9): keeps the globe's shape readable when the planet is dark
  s += `<circle cx="${x}" cy="${y}" r="${r * 1.004}" fill="none" stroke="#6B7FC0" stroke-width="${Math.max(2, r * 0.008)}" opacity="${(0.35 * (1 - lit * 0.7)).toFixed(3)}"/>`;
  return s;
}
ENV.earthorb = {
  depths: { deep: 300, earth: 40, dust: 10 }, ground: 'earth',
  layers: {
    deep: o => envLayer('space', 'deep', o),
    earth: o => orbitEarth(o.x ?? 1080, o.y ?? 560, o.r ?? 420, o),
    dust: o => bokeh(o.t ?? 0, 5, 71, { op: 0.15, max: 20 }),
  },
};
