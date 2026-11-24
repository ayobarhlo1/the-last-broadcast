/* =====================================================================
   ENV.farm — rural wide (NEW). ONE set, two dressings: opts.dress 'tropical' | 'winter' (inland, Southern Hemisphere:
   June = winter, clear nights already near freezing → the only place frost / visible breath appear in the film).
   Same light state as the city (opts.ls). A dark site: many stars + Milky Way once eyes adapt (opts.ls.stars).
   Layers (m): sky 90 · hills 50 · fields 18 (ground) · near 9 (fence, crops) · fg 4.5 (grass, frost)
   ===================================================================== */
/* Batch 2: a time-lapse sky — one rotation (15°/h about the celestial pole o.pole) for the stars AND the Milky Way band;
   o.trailH (hours) draws long-exposure trails during a time-lapse, 0 = points. */
function farmSkyTurning(o, L, st) { const t = o.t ?? 0, h = o.starTime, [px, py] = o.pole || [1300, -60], ang = h * 15 * (o.poleDir ?? 1), trail = (o.trailH ?? 0) * 15 * Math.PI / 180;
  let s = skyLit({ t, light: L.light, warmth: 0.1, stars: 0, clouds: false, horizon: false, id: 'farmT' });
  s += `<g transform="rotate(${ang.toFixed(3)},${px},${py})" opacity="${(st * 0.9).toFixed(2)}"><g transform="rotate(-24,960,300)"><ellipse cx="960" cy="300" rx="1700" ry="150" fill="url(#bokehG)" opacity="0.35"/><ellipse cx="960" cy="300" rx="1400" ry="60" fill="#FFE6D2" opacity="0.08"/>` +
    (() => { const r = rng(61); let d = ''; for (let i = 0; i < 600; i++) d += `<circle cx="${(r() * 3800 - 940).toFixed(0)}" cy="${(300 + (r() - 0.5) * 2 * Math.pow(r(), 1.7) * 260).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}" fill="#FFF6E8" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`; return d; })() + `</g></g>`;
  const r = rng(17); for (let i = 0; i < 300; i++) { const rad = 40 + r() * 1700, a0 = r() * 6.28, a = a0 + ang * Math.PI / 180, x = px + rad * Math.cos(a), y = py + rad * Math.sin(a), op = (0.35 + r() * 0.55) * st, w = (1 + r() * 1.6).toFixed(1);
    if (y > 820) continue;
    s += trail > 0.002 ? `<path d="M${(px + rad * Math.cos(a - trail)).toFixed(1)} ${(py + rad * Math.sin(a - trail)).toFixed(1)} A${rad.toFixed(0)} ${rad.toFixed(0)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#FFF6E8" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${w}" fill="#FFF6E8" opacity="${op.toFixed(2)}"/>`; }
  return s; }
ENV.farm = {
  depths: { sky: 90, hills: 50, fields: 18, near: 9, fg: 4.5 }, ground: 'fields',
  layers: {
    sky: o => { const L = CITY.L(o), t = o.t ?? 0, st = L.stars ?? 0;
      if (o.starTime != null) return farmSkyTurning(o, L, st);   // Batch 2 (bible §9, Scene 4): stars AND Milky Way turn together
      let s = skyLit({ t, light: L.light, warmth: 0.1, stars: st, clouds: false, horizon: false, id: 'farm' });
      if (st > 0.3) s += `<g transform="rotate(-24,960,300)" opacity="${(st * 0.9).toFixed(2)}"><ellipse cx="960" cy="300" rx="1500" ry="150" fill="url(#bokehG)" opacity="0.35"/><ellipse cx="960" cy="300" rx="1200" ry="60" fill="#FFE6D2" opacity="0.08"/>` +
        (() => { const r = rng(61); let d = ''; for (let i = 0; i < 600; i++) d += `<circle cx="${(r() * 3400 - 740).toFixed(0)}" cy="${(300 + (r() - 0.5) * 2 * Math.pow(r(), 1.7) * 260).toFixed(0)}" r="${(0.5 + r()).toFixed(1)}" fill="#FFF6E8" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`; return d; })() + `</g>`;
      return s; },
    hills: o => { const L = CITY.L(o), w = o.dress === 'winter';
      const h1 = CITY.c(w ? '#8FA08A' : '#6FA05A', '#141236', L), h2 = CITY.c(w ? '#7A8C78' : '#5A8A48', '#100E2A', L);
      let s = `<path d="M-900 600 C -400 470, 200 560, 700 500 C 1200 440, 1700 540, 2820 480 L2820 800 L-900 800Z" fill="${h1}"/><path d="M-900 680 C -200 600, 500 660, 1100 620 C 1600 590, 2200 650, 2820 610 L2820 800 L-900 800Z" fill="${h2}"/>`;
      const r = rng(19); for (let i = 0; i < 30; i++) { const x = -800 + i * 130 + r() * 50, y = 640 + Math.sin(i) * 14; s += `<circle cx="${x}" cy="${y - 20}" r="${16 + r() * 14}" fill="${shadeColor(h2, 0.85)}"/>`; }
      // barn + windmill silhouettes
      const bn = CITY.c(w ? '#8A5A4A' : PAL.coral, '#2A1A2A', L); s += `<rect x="1460" y="560" width="170" height="110" fill="${bn}" stroke="${PAL.ink}" stroke-width="4"/><path d="M1446 560 L1545 490 L1644 560Z" fill="${shadeColor(bn, 0.8)}" stroke="${PAL.ink}" stroke-width="4"/>`;
      if (L.lamps > 0.1) s += `<rect x="1520" y="600" width="26" height="30" fill="#FFC94A" opacity="${L.lamps}"/>` + lightPool(1533, 640, 120, 50, '#FFC96B', 0.4 * L.lamps);
      return s; },
    fields: o => { const L = CITY.L(o), w = o.dress === 'winter', t = o.t ?? 0;
      const soil = CITY.c(w ? '#9A8A72' : '#8A6A44', '#1A1430', L), crop = CITY.c(w ? '#9AAA80' : '#5E9447', '#14203A', L);
      let s = `<rect x="-900" y="660" width="3720" height="1120" fill="${soil}"/>`;
      for (let i = -14; i <= 14; i++) s += `<path d="M960 640 L${960 + i * 190} 1780" stroke="${crop}" stroke-width="${18}" opacity="0.85"/>`;   // furrows to the vanishing point
      // greenhouse (left)
      const gl = CITY.c('#CFE7EE', '#1B1845', L); s += `<path d="M-120 820 V700 Q60 600 240 700 V820Z" fill="${gl}" opacity="0.75" stroke="${PAL.ink}" stroke-width="5"/>`;
      for (let x = -80; x < 240; x += 50) s += `<path d="M${x} 820 V${700 - Math.sin((x + 120) / 360 * Math.PI) * 80}" stroke="${PAL.ink}" stroke-width="3" opacity="0.6"/>`;
      if (L.lamps > 0.1) s += lightPool(60, 760, 180, 60, '#FFC96B', 0.3 * L.lamps);
      // solar rows (right) — output readout goes to zero without sunlight
      const pv = CITY.c('#2A4A8A', '#0B0A22', L); for (let k = 0; k < 4; k++) { const y = 700 + k * 34, x0 = 1250 + k * 30;
        s += `<path d="M${x0} ${y} h${560 - k * 40} l-24 26 h-${560 - k * 40}Z" fill="${pv}" stroke="${PAL.ink}" stroke-width="3"/>`;
        if (L.light > 0.3) s += `<path d="M${x0 + 20} ${y + 4} h${200} l-6 8 h-200Z" fill="#FFFFFF" opacity="${(0.4 * L.light).toFixed(2)}"/>`; }
      // cows lying down at night / standing by day (simple inked silhouettes)
      [[700, 880, 1], [860, 900, 0.9]].forEach(([x, y, sc]) => { const lie = L.light < 0.5, cw = CITY.c('#F3EFE6', '#4A4670', L);
        s += `<g transform="translate(${x},${y}) scale(${sc})"><ellipse cx="0" cy="${lie ? -20 : -50}" rx="70" ry="${lie ? 26 : 34}" fill="${cw}" stroke="${PAL.ink}" stroke-width="5"/><circle cx="-20" cy="${lie ? -26 : -58}" r="12" fill="${PAL.ink}" opacity="0.8"/><ellipse cx="62" cy="${lie ? -30 : -70}" rx="24" ry="18" fill="${cw}" stroke="${PAL.ink}" stroke-width="5"/>` +
          (lie ? '' : `<path d="M-40 -20 v22 M-14 -20 v22 M20 -20 v22 M44 -20 v22" stroke="${PAL.ink}" stroke-width="8"/>`) + `</g>`; });
      return s; },
    near: o => { const L = CITY.L(o), w = o.dress === 'winter', post = CITY.c('#8A6A44', '#1A1238', L);
      let s = ''; for (let x = -860; x < 2820; x += 180) s += `<rect x="${x}" y="880" width="16" height="140" fill="${post}" stroke="${PAL.ink}" stroke-width="3"/>`;
      s += `<path d="M-900 910 H2820 M-900 960 H2820" stroke="${post}" stroke-width="7"/>`;
      if (w) s += `<path d="M-900 906 H2820" stroke="#E8F6FF" stroke-width="2" opacity="${(0.28 * (1 - L.light * 0.6)).toFixed(2)}"/>`;   // frost on the top rail
      return s; },
    fg: o => { const L = CITY.L(o), w = o.dress === 'winter', d = CITY.c(w ? '#3A4A40' : '#2A4A2A', '#05040F', L), r = rng(9);
      let s = grassFG(1070, d, 6);
      const fr = o.frost ?? 1;   // Batch 2: frost amount 0..1 (default 1 = the approved style frame)
      if (w) for (let x = -600; x < 2520; x += 14) { const h = 20 + r() * 50; s += `<circle cx="${x + 3}" cy="${1070 - h * (0.5 + 0.5 * r())}" r="${1.5 + r() * 2}" fill="#E8F6FF" opacity="${(fr * (0.55 + r() * 0.4)).toFixed(2)}"/>`; }   // frost tips
      if (w && o.frost != null && fr > 0.01) s += `<defs><linearGradient id="frostSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8F6FF" stop-opacity="0"/><stop offset="0.35" stop-color="#E8F6FF" stop-opacity="0.5"/><stop offset="1" stop-color="#CFE6F5" stop-opacity="0.18"/></linearGradient></defs><rect x="-900" y="1000" width="3720" height="300" fill="url(#frostSheen)" opacity="${(0.75 * fr).toFixed(3)}"/>`;   // a surface sheen, not scattered dots
      return s; },
  },
};
