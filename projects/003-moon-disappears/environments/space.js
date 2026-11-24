/* =====================================================================
   ENV.space — deep-space solar-system stage (NEW, Checkpoint 5 style-frame set)
   One set for: the Sun shining · the Sun gone (Earth still lit by light in transit) · Earth dark · the Sun back ·
   the long final pull-out. Continuity: the Sun is always screen-LEFT, Earth moves left → right.
   Scale is not literal (labelled on screen when it matters). Driven by opts:
     sun: {x,y,r,vis}  ·  earth: {x,y,r,lit 0..1 (sunlight reaching Earth), lights 0..1 (city lights)}
     moon: {x,y,r,lit} · orbit: 0..1 (faint orbit line opacity)
   Layers (metres): deep 300 (Milky Way + stars) · sun 140 · bodies 60 (Earth, Moon, orbit line) · dust 12 (near motes)
   ===================================================================== */

/* Earth disc lit from direction `dir` (unit vector pointing to the Sun), with terminator, city lights and atmosphere */
function spaceEarth(x, y, r, o = {}) {
  const t = o.t ?? 0, lit = clamp(o.lit ?? 1), lights = clamp(o.lights ?? 1), dir = o.dir || [-1, 0], id = 'se' + Math.round(x + y * 3 + r);
  const ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
  let s = `<defs><clipPath id="${id}c"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
    <radialGradient id="${id}a" cx="0.5" cy="0.5" r="0.5"><stop offset="0.8" stop-color="#5FD8FF" stop-opacity="0"/><stop offset="0.9" stop-color="#7FE4FF" stop-opacity="0.75"/><stop offset="1" stop-color="#5FD8FF" stop-opacity="0"/></radialGradient></defs>`;
  if (lit > 0.02) s += `<circle cx="${x}" cy="${y}" r="${r * 1.12}" fill="url(#${id}a)" opacity="${lit}"/>`;          // atmosphere halo (lit side)
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${lerpColor('#0A0C22', '#2271B0', lit)}"/>`;
  s += `<g clip-path="url(#${id}c)"><g transform="translate(${-((t * 6) % (r * 4))},0)">` +
    [0, 1, 2].map(k => worldMap(x - r * 1.7 + k * r * 4, y - r * 0.9, r * 4, r * 2, lerpColor('#101426', '#5E9447', lit), null)).join('') + `</g>`;
  { const rr = rng(8); for (let i = 0; i < 14; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r * 0.9;
    s += `<ellipse cx="${(x + Math.cos(a) * d).toFixed(1)}" cy="${(y + Math.sin(a) * d).toFixed(1)}" rx="${(r * (0.12 + rr() * 0.25)).toFixed(1)}" ry="${(r * (0.03 + rr() * 0.04)).toFixed(1)}" fill="#FFFFFF" opacity="${((0.25 + rr() * 0.35) * (0.2 + 0.8 * lit)).toFixed(2)}"/>`; } }
  // night side: everything away from the Sun; full disc when no sunlight reaches Earth
  const k = 0.35;   // terminator curvature (quarter-ish phase)
  const night = `M${x} ${y - r} A${r} ${r} 0 0 1 ${x} ${y + r} A${r * k} ${r} 0 0 0 ${x} ${y - r}Z`;
  s += `<g transform="rotate(${ang + 180},${x},${y})"><path d="${night}" fill="#05061A" opacity="${(0.82 * lit).toFixed(2)}"/></g>`;
  if (lit < 1) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#05061A" opacity="${(0.82 * (1 - lit)).toFixed(2)}"/>`;
  // city lights (visible wherever it is dark)
  { const rr = rng(12); for (let i = 0; i < 90; i++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * r * 0.93, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      const side = ((px - x) * dir[0] + (py - y) * dir[1]) / r, dark = lit < 1 ? Math.max(1 - lit, clamp(-side * 3 + 0.2)) : clamp(-side * 3 + 0.2);
      if (dark < 0.05 || rr() < 0.25) continue;
      s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * (0.008 + rr() * 0.014)).toFixed(2)}" fill="#FFD27A" opacity="${(dark * lights * (0.55 + rr() * 0.45)).toFixed(2)}"/>`; } }
  s += `</g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#sphereShade)" opacity="${0.6 + 0.4 * lit}"/>`;
  s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${PAL.ink}" stroke-width="${Math.max(2, r * 0.05)}" opacity="0.7"/>`;
  return s;
}

/* Moon: grey disc, lit half facing the Sun (lit 0 = black disc that only hides stars) */
function spaceMoon(x, y, r, o = {}) {
  const lit = clamp(o.lit ?? 1), dir = o.dir || [-1, 0], ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${lerpColor('#07061A', '#CFC8BA', lit)}" stroke="${PAL.ink}" stroke-width="${Math.max(1.5, r * 0.08)}"/>
    <circle cx="${x + r * 0.3}" cy="${y - r * 0.25}" r="${r * 0.22}" fill="${lerpColor('#07061A', '#A9A294', lit)}"/>
    <g transform="rotate(${ang + 180},${x},${y})"><path d="M${x} ${y - r} A${r} ${r} 0 0 1 ${x} ${y + r} A${r * 0.3} ${r} 0 0 0 ${x} ${y - r}Z" fill="#05061A" opacity="${(0.85 * lit).toFixed(2)}"/></g>`;
}

ENV.space = {
  depths: { deep: 300, sun: 140, bodies: 60, dust: 12 }, ground: 'bodies',
  layers: {
    deep: o => { const t = o.t ?? 0;
      let s = `<rect x="-900" y="-700" width="3720" height="2480" fill="#03020B"/>`;
      // Milky Way: a soft diagonal band of glow + dense dust stars
      s += `<defs><radialGradient id="spMW1"><stop offset="0" stop-color="#9C8CFF" stop-opacity="0.26"/><stop offset="1" stop-color="#9C8CFF" stop-opacity="0"/></radialGradient><radialGradient id="spMW2"><stop offset="0" stop-color="#FFE2D0" stop-opacity="0.22"/><stop offset="1" stop-color="#FFE2D0" stop-opacity="0"/></radialGradient></defs>`;
      s += `<g transform="rotate(-18,960,540)"><ellipse cx="960" cy="560" rx="2200" ry="230" fill="url(#spMW1)"/><ellipse cx="1100" cy="545" rx="1600" ry="110" fill="url(#spMW2)"/>
        <ellipse cx="700" cy="590" rx="900" ry="60" fill="#1A1238" opacity="0.5" filter="url(#blur14)"/></g>`;
      s += `<ellipse cx="300" cy="200" rx="700" ry="380" fill="url(#nebA)" opacity="0.6"/><ellipse cx="1650" cy="880" rx="760" ry="380" fill="url(#nebB)" opacity="0.5"/><ellipse cx="1500" cy="160" rx="520" ry="260" fill="url(#nebC)" opacity="0.6"/>`;
      { const r = rng(91); for (let i = 0; i < 1400; i++) { const u = r() * 3720 - 900, v = (r() - 0.5) * 2 * Math.pow(r(), 1.6) * 520, a = -18 * Math.PI / 180;
          const x = 960 + (u - 960) * Math.cos(a) - v * Math.sin(a), y = 560 + (u - 960) * Math.sin(a) + v * Math.cos(a);
          s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.4 + r() * 1.1).toFixed(1)}" fill="#FFF6E8" opacity="${(0.2 + r() * 0.5).toFixed(2)}"/>`; } }
      return s + starfield(t, 1, 1.6, 3600, 2200).replace('<ellipse', '<ellipse opacity="0"'); },

    sun: o => { const S = o.sun; if (!S || (S.vis ?? 1) <= 0.01) return '';
      const { x = 180, y = 470, r = 150, vis = 1 } = S, t = o.t ?? 0, pulse = 1 + Math.sin(t * 1.3) * 0.015;
      return `<defs><radialGradient id="spSunG"><stop offset="0" stop-color="#FFF8E6" stop-opacity="1"/><stop offset="0.12" stop-color="#FFE9A8" stop-opacity="0.9"/><stop offset="0.3" stop-color="#FFB347" stop-opacity="0.35"/><stop offset="0.6" stop-color="#FF7A3C" stop-opacity="0.10"/><stop offset="1" stop-color="#FF5A4F" stop-opacity="0"/></radialGradient>
        <radialGradient id="spSunCore"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#FFF3C4"/><stop offset="1" stop-color="#FFD27A"/></radialGradient></defs>
        <g opacity="${vis.toFixed(3)}"><circle cx="${x}" cy="${y}" r="${r * 8 * pulse}" fill="url(#spSunG)"/>
        <circle cx="${x}" cy="${y}" r="${r}" fill="url(#spSunCore)"/><circle cx="${x}" cy="${y}" r="${r * 1.04}" fill="none" stroke="#FFE9A8" stroke-width="${r * 0.08}" opacity="0.6"/></g>` +
        flareStreak(x, y, 2400, 0.35 * vis); },

    bodies: o => { const t = o.t ?? 0, E = { x: 1260, y: 560, r: 70, lit: 1, lights: 1, ...(o.earth || {}) }, M = { x: E.x + 150, y: E.y - 70, r: 18, lit: E.lit, ...(o.moon || {}) };
      const S = o.sun || { x: 180, y: 470 }, dir = (p) => { const dx = S.x - p.x, dy = S.y - p.y, n = Math.hypot(dx, dy) || 1; return [dx / n, dy / n]; };
      let s = '';
      if ((o.orbit ?? 0.5) > 0.01) { const R = Math.hypot(E.x - S.x, E.y - S.y);
        s += `<circle cx="${S.x}" cy="${S.y}" r="${R}" fill="none" stroke="#9FEAFF" stroke-width="2.5" stroke-dasharray="2 10" stroke-linecap="round" opacity="${(0.35 * (o.orbit ?? 0.5)).toFixed(2)}"/>`; }
      s += spaceEarth(E.x, E.y, E.r, { t, lit: E.lit, lights: E.lights, dir: dir(E) }) + spaceMoon(M.x, M.y, M.r, { lit: M.lit, dir: dir(M) });
      return s; },

    dust: o => bokeh(o.t ?? 0, 6, 63, { op: 0.18, max: 22 }),
  },
};
