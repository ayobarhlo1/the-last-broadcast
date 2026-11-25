/* =====================================================================
   No. 03 — MOON sets (NEW, global: an unnamed coastal city, no landmarks, no flags, no country markers)
   One light state drives everything:  o.ls = { light 0..1 (sun), lamps 0..1 (city lights), moon 0..1 (moon visible),
     milky 0..1 (Milky Way), stars 0..1, warm 0..1 (dawn/dusk warmth), red 0..1 (panic tint) }
   ENV.beach     sky 90 · far 45 (city across the bay) · sea 26 · sand 14 (ground) · fg 5
   ENV.seafront  sky 90 · skyline 60 · water 30 · promenade 14 (ground) · stall 12 · fg 5   (reuses ENV.skyline art, generic city)
   MOON03.sky()  night/dawn sky with a big full Moon (halo, glow), Milky Way, stars, light-pollution glow
   ===================================================================== */
// generic city colours for the shared skyline rig (project-local: the 'night' branch has no landmarks)
SKY_CITIES.night = { base: '#8FA0B8', water: '#3F6E8E', ground: '#B5A994', accent: PAL.coral };

const MOON03 = {
  L(o) { return { light: 0.04, lamps: 0.5, moon: 1, milky: 0, stars: 0.5, warm: 0, red: 0, ...(o.ls || {}) }; },
  /* the full Moon: soft halo, glow, inked disc with maria; vis 0..1 */
  moon(x, y, r, vis = 1, t = 0) {
    if (vis <= 0.01) return '';
    const id = 'mh' + Math.round(x + y * 3);
    return `<g opacity="${vis.toFixed(3)}"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#F4F1FF" stop-opacity="0.55"/><stop offset="0.35" stop-color="#C9D6FF" stop-opacity="0.18"/><stop offset="1" stop-color="#9FB2FF" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${x}" cy="${y}" r="${r * 7}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="#F4F1FF" opacity="0.12"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#FFF8E8" stroke="${PAL.ink}" stroke-width="${Math.max(3, r * 0.06)}"/>
      <path d="M${x - r * 0.55} ${y - r * 0.25} c ${r * 0.2} ${-r * 0.3}, ${r * 0.55} ${-r * 0.25}, ${r * 0.6} ${r * 0.05} c ${-r * 0.1} ${r * 0.25}, ${-r * 0.45} ${r * 0.3}, ${-r * 0.6} ${-r * 0.05}Z" fill="#E3DAC6"/>
      <ellipse cx="${x + r * 0.3}" cy="${y + r * 0.3}" rx="${r * 0.28}" ry="${r * 0.2}" fill="#E3DAC6"/><circle cx="${x + r * 0.42}" cy="${y - r * 0.38}" r="${r * 0.12}" fill="#E8E0CE"/>
      <circle cx="${x - r * 0.2}" cy="${y + r * 0.55}" r="${r * 0.08}" fill="#E8E0CE"/><path d="M${x - r * 0.7} ${y + r * 0.2} a ${r} ${r} 0 0 0 ${r * 1.2} ${r * 0.6}" stroke="#D9CFBC" stroke-width="${r * 0.12}" fill="none" opacity="0.6"/></g>`;
  },
  /* Milky Way: a diagonal glowing band, dense star dust and dark dust lanes */
  milky(amt = 1, t = 0, cx = 1100, cy = 260, ang = -28) {
    if (amt <= 0.01) return '';
    const r = rng(303); let s = `<defs><radialGradient id="mwG"><stop offset="0" stop-color="#E9E4FF" stop-opacity="0.55"/><stop offset="0.5" stop-color="#B9B4F0" stop-opacity="0.2"/><stop offset="1" stop-color="#8C88D8" stop-opacity="0"/></radialGradient>
      <radialGradient id="mwD"><stop offset="0" stop-color="#05040F" stop-opacity="0.55"/><stop offset="1" stop-color="#05040F" stop-opacity="0"/></radialGradient><radialGradient id="mwW"><stop offset="0" stop-color="#FFE7C4" stop-opacity="0.45"/><stop offset="1" stop-color="#FFC9A0" stop-opacity="0"/></radialGradient></defs><g opacity="${amt.toFixed(3)}" transform="rotate(${ang},${cx},${cy})">`;
    s += `<ellipse cx="${cx}" cy="${cy}" rx="2100" ry="300" fill="url(#mwG)" opacity="0.8"/><ellipse cx="${cx - 200}" cy="${cy + 10}" rx="1100" ry="170" fill="url(#mwG)" opacity="0.7"/><ellipse cx="${cx + 150}" cy="${cy}" rx="520" ry="150" fill="url(#mwW)" opacity="0.8"/>`;
    for (let i = 0; i < 650; i++) { const x = cx + (r() - 0.5) * 3600, g = (r() + r() + r() - 1.5) * 170, y = cy + g, sz = r() < 0.06 ? 2.4 : r() < 0.3 ? 1.5 : 0.9;
      const tw = 0.55 + 0.45 * Math.sin(t * (1 + r() * 2) + i); s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${sz}" fill="#FFFDF6" opacity="${(0.35 + 0.6 * tw * r()).toFixed(2)}"/>`; }
    for (let i = 0; i < 22; i++) { const x = cx + (r() - 0.5) * 2800, y = cy + (r() - 0.5) * 50; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(160 + r() * 320).toFixed(0)}" ry="${(14 + r() * 30).toFixed(0)}" fill="url(#mwD)" transform="rotate(${((r() - 0.5) * 10).toFixed(1)},${x.toFixed(0)},${y.toFixed(0)})"/>`; }
    return s + '</g>';
  },
  /* the sky for every exterior of this film */
  sky(o = {}) {
    const L = MOON03.L(o), t = o.t ?? 0;
    let s = skyLit({ t, light: L.light, warmth: L.warm, stars: 0, clouds: false, horizon: L.warm > 0.05 || L.light > 0.3, id: 'm3' + Math.round(L.light * 100) + 'w' + Math.round(L.warm * 100) });
    if (L.light < 0.25) {   // night: deep blue moonlit wash when the Moon is up, near-black without it
      s += `<rect x="-900" y="-700" width="3720" height="2480" fill="#3A4C94" opacity="${(0.5 * L.moon * (1 - L.light * 3)).toFixed(3)}"/>`;
      s += starfield(t, clamp(L.stars * (1 - 0.6 * L.moon) * (1 - L.light * 4)), 1, 2800, 760);
      s += MOON03.milky(L.milky, t, o.mwX ?? 1100, o.mwY ?? 240, o.mwAng ?? -24);
      s += starfield(t + 7, clamp(L.milky * 0.9), 2, 2800, 900);
    }
    if (L.lamps > 0.02) s += `<defs><linearGradient id="lpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9F6A" stop-opacity="0"/><stop offset="1" stop-color="#FFB37A" stop-opacity="${(0.26 * L.lamps * (1 - L.light)).toFixed(3)}"/></linearGradient></defs><rect x="${o.glowX ?? -900}" y="200" width="${o.glowW ?? 3720}" height="420" fill="url(#lpG)"/>`;
    if (L.moon > 0.01 && o.moonAt !== false) s += MOON03.moon(o.moonX ?? 1420, o.moonY ?? 220, o.moonR ?? 62, L.moon, t);
    if (L.red > 0.01) s += `<rect x="-900" y="-700" width="3720" height="2480" fill="${PAL.rimRed}" opacity="${(0.25 * L.red).toFixed(3)}"/>`;
    if (L.light > 0.3) s += ATM_clouds({ light: L.light, lamps: 0, gold: L.warm }, t, { cover: 0.7, seed: 31 });
    return s;
  },
  /* colour helper: day ↔ moonlit night ↔ dark night */
  c(day, night, L, dark) { const n = dark ? lerpColor(dark, night, L.moon) : night; return lerpColor(n, day, clamp(L.light)); },
};

/* ------------------------------- the beach ------------------------------- */
function beachFar(o) {   // a low city across the bay: lit windows + glow, no landmarks
  const L = MOON03.L(o), r = rng(41), Y = 560; let s = '';
  const col = MOON03.c('#8FA0B8', '#1F2250', L, '#121232'), sh = MOON03.c('#7488A2', '#171A44', L, '#0D0D28');
  s += `<path d="M-900 ${Y - 40} C -300 ${Y - 120}, 300 ${Y - 60}, 900 ${Y - 100} C 1500 ${Y - 140}, 2200 ${Y - 60}, 2820 ${Y - 90} L2820 ${Y} L-900 ${Y}Z" fill="${MOON03.c('#A9B9C9', '#1A1C46', L, '#0E0E2A')}"/>`;
  let x = (o.cityX0 ?? -900); const x1 = o.cityX1 ?? 900;
  while (x < x1) { const w = 26 + r() * 46, h = 24 + r() * 120 * (1 - Math.abs(x - (x1 - 700)) / 1800); s += `<rect x="${x.toFixed(0)}" y="${(Y - h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h + 4).toFixed(0)}" fill="${r() < 0.5 ? col : sh}"/>`;
    for (let k = 0; k < h / 10; k++) if (r() < 0.45 * L.lamps) s += `<rect x="${(x + 3 + r() * (w - 8)).toFixed(0)}" y="${(Y - h + 4 + k * 10).toFixed(0)}" width="4" height="3" fill="${r() < 0.3 ? '#FFE7B0' : '#FFC94A'}" opacity="${(0.6 + 0.4 * L.lamps).toFixed(2)}"/>`;
    x += w + r() * 6; }
  if (L.lamps > 0.05) s += lightPool((o.cityX0 ?? -900) / 2 + x1 / 2, Y - 30, 900, 120, '#FFB37A', 0.5 * L.lamps * (1 - L.light));
  return s;
}
function beachSea(o) {
  const L = MOON03.L(o), t = o.t ?? 0, Y = 560, edge = 760 + (o.tide ?? 0.5) * 70;
  const deep = MOON03.c('#3F7FA6', '#1B2A63', L, '#07081C'), near = MOON03.c('#5FA8C8', '#24357A', L, '#111433'), id = 'bsea' + Math.round(L.light * 100) + Math.round(L.moon * 10);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lerpColor(deep, '#E8D8C0', 0.25 * L.warm)}"/><stop offset="1" stop-color="${near}"/></linearGradient></defs><rect x="-900" y="${Y}" width="3720" height="${edge - Y + 40}" fill="url(#${id})"/>`;
  const r = rng(9);
  for (let i = 0; i < 90; i++) { const yy = Y + 6 + Math.pow(r(), 1.6) * (edge - Y - 20), k = (yy - Y) / (edge - Y), len = 20 + k * 120 * r(), x = r() * 3700 - 900 + Math.sin(t * 0.6 + i) * 10 * k;
    s += `<rect x="${x.toFixed(0)}" y="${yy.toFixed(0)}" width="${len.toFixed(0)}" height="${(1.5 + k * 3).toFixed(1)}" rx="2" fill="#FFFFFF" opacity="${(0.08 + 0.18 * L.light + 0.12 * L.moon).toFixed(2)}"/>`; }
  if (L.moon > 0.01) { const mx = o.moonX ?? 1420, r2 = rng(17);   // moon glitter path
    for (let i = 0; i < 34; i++) { const yy = Y + 4 + i * ((edge - Y) / 34), k = i / 34, w = (16 + k * 150) * (0.5 + r2() * 0.9), dx = (r2() - 0.5) * (20 + k * 120) + Math.sin(t * 1.4 + i * 0.7) * 6 * k;
      s += `<rect x="${(mx - w / 2 + dx).toFixed(0)}" y="${yy.toFixed(0)}" width="${w.toFixed(0)}" height="${(2 + k * 4).toFixed(1)}" rx="2" fill="#F4F1FF" opacity="${((0.75 - k * 0.3) * L.moon).toFixed(2)}"/>`; } }
  if (L.light > 0.2 && o.sunX != null) { const r3 = rng(21); for (let i = 0; i < 30; i++) { const yy = Y + 4 + i * 7, w = (140 - i * 3) * (0.6 + r3() * 0.8); s += `<rect x="${(o.sunX - w / 2 + (r3() - 0.5) * 30).toFixed(0)}" y="${yy}" width="${w.toFixed(0)}" height="3" rx="2" fill="#FFF1C4" opacity="${((0.6 - i * 0.018) * L.light).toFixed(2)}"/>`; } }
  // rolling breakers near the shore (animated)
  for (let k = 0; k < 3; k++) { const ph = ((t * 0.18 + k / 3) % 1), yy = edge - 70 + ph * 70, op = Math.sin(ph * Math.PI);
    s += `<path d="M-900 ${yy} ${Array.from({ length: 40 }, (_, i) => `Q ${-900 + i * 95 + 47} ${yy - 8 - 4 * Math.sin(i + k)} ${-900 + (i + 1) * 95} ${yy}`).join(' ')}" stroke="#FFFFFF" stroke-width="${3 + ph * 3}" fill="none" opacity="${(op * (0.25 + 0.35 * L.light + 0.3 * L.moon)).toFixed(2)}"/>`; }
  return s;
}
function beachSand(o) {
  const L = MOON03.L(o), t = o.t ?? 0, edge = 760 + (o.tide ?? 0.5) * 70, dry = o.dryLine ?? 860;
  const sand = MOON03.c('#E3CFA6', '#4A4A86', L, '#3A3874'), wet = MOON03.c('#BFA67E', '#33366E', L, '#2A2A5E'), id = 'bsand' + Math.round(L.light * 100) + Math.round(L.moon * 10);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wet}"/><stop offset="0.25" stop-color="${sand}"/><stop offset="1" stop-color="${shadeColor(sand, 0.8)}"/></linearGradient></defs>`;
  // wet sand + foam edge (washes in and out)
  const wash = Math.sin(t * 0.9) * 10;
  s += `<path d="M-900 ${edge + wash} C -300 ${edge + 14 + wash}, 400 ${edge - 6 + wash}, 1000 ${edge + 10 + wash} C 1600 ${edge + 22 + wash}, 2200 ${edge + wash}, 2820 ${edge + 12 + wash} L2820 1780 L-900 1780Z" fill="url(#${id})"/>`;
  s += `<path d="M-900 ${edge + wash} C -300 ${edge + 14 + wash}, 400 ${edge - 6 + wash}, 1000 ${edge + 10 + wash} C 1600 ${edge + 22 + wash}, 2200 ${edge + wash}, 2820 ${edge + 12 + wash}" stroke="#FFFFFF" stroke-width="7" fill="none" opacity="${(0.35 + 0.3 * L.light + 0.25 * L.moon).toFixed(2)}" stroke-linecap="round"/>`;
  // the old high-tide line: a dark seaweed + shell wrack line (dryLine). o.dryPale 0..1 = it has dried out
  const r = rng(55), wr = lerpColor(MOON03.c('#6B5A3A', '#24224A', L, '#100F26'), sand, 0.45 * (o.dryPale ?? 0));
  s += `<path d="M-900 ${dry} C -200 ${dry - 10}, 500 ${dry + 12}, 1100 ${dry - 4} C 1700 ${dry - 16}, 2300 ${dry + 6}, 2820 ${dry - 6}" stroke="${wr}" stroke-width="9" fill="none" stroke-dasharray="40 14 8 18" opacity="0.8"/>`;
  for (let i = 0; i < 80; i++) { const x = r() * 3700 - 900, y = dry + (r() - 0.5) * 18; s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(3 + r() * 9).toFixed(1)}" ry="${(2 + r() * 3).toFixed(1)}" fill="${r() < 0.2 ? MOON03.c('#F3E9D2', '#6A6AA0', L, '#2A2850') : wr}" opacity="0.85"/>`; }
  // ripples + footprints texture
  for (let i = 0; i < 50; i++) { const y = 900 + r() * 700, x = r() * 3700 - 900; s += `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q 30 -6 60 0" stroke="${shadeColor(sand, 0.85)}" stroke-width="3" fill="none" opacity="0.6"/>`; }
  if (o.jetty) s += beachJetty(o.jettyX ?? 1500, L);
  if (o.boats) s += beachBoat(o.boatX ?? 360, edge + 40, 1.1, L, t);
  return s;
}
function beachJetty(x, L) {   // a weathered wooden jetty running out into the water
  const wood = MOON03.c('#8A6A4A', '#2E2A5A', L, '#141230'), d = shadeColor(wood, 0.7); let s = '';
  for (let i = 0; i < 9; i++) { const y = 980 - i * 46, w = 260 - i * 18, px = x + i * 34; s += `<rect x="${px - 6}" y="${y}" width="12" height="${120 - i * 9}" fill="${d}" stroke="${PAL.ink}" stroke-width="3"/><rect x="${px + w - 6}" y="${y}" width="12" height="${120 - i * 9}" fill="${d}" stroke="${PAL.ink}" stroke-width="3"/>`; }
  s += `<path d="M${x - 10} 1000 L${x + 250} 1000 L${x + 12 + 8 * 34 + 100} 600 L${x + 8 * 34 - 10} 600Z" fill="${wood}" stroke="${PAL.ink}" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = 0; i < 14; i++) { const k = i / 14, y = 1000 - k * 400; s += `<path d="M${lerp(x - 10, x + 262, k * 0)} ${y} L${lerp(x + 250, x + 382, k)} ${y}" stroke="${d}" stroke-width="2" opacity="0"/>`; }
  for (let i = 1; i < 12; i++) { const k = i / 12, y = 1000 - k * 400, xl = lerp(x - 10, x + 262, k), xr = lerp(x + 250, x + 384, k); s += `<path d="M${xl} ${y} L${xr} ${y}" stroke="${d}" stroke-width="${3 - k * 1.5}"/>`; }
  return s;
}
function beachBoat(x, y, sc, L, t = 0) {
  const hull = MOON03.c(PAL.teal, '#1F3A6A', L, '#0E1A36'), stripe = MOON03.c(PAL.cream, '#5A5A90', L, '#24244A');
  return `<g transform="translate(${x},${y + Math.sin(t * 0.9) * 3}) scale(${sc})"><path d="M-170 -10 Q -150 40 -60 46 L 120 46 Q 180 30 200 -20 L 150 -24 L -150 -14Z" fill="${hull}" stroke="${PAL.ink}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-160 4 L 190 -4" stroke="${stripe}" stroke-width="8"/><path d="M-10 -14 V -150 M -10 -150 L 70 -30" stroke="${PAL.ink}" stroke-width="6" stroke-linecap="round"/></g>`;
}
function beachFG(o) {
  const L = MOON03.L(o), d = MOON03.c('#4A5A3A', '#141236', L, '#05040F'), r = rng(73); let s = '';
  [[-700, 1120, 1], [2500, 1140, -1]].forEach(([x, y, dir]) => { s += `<path d="M${x - 500 * dir} ${y + 400} C ${x - 200 * dir} ${y - 60}, ${x + 200 * dir} ${y - 30}, ${x + 520 * dir} ${y + 400}Z" fill="${d}"/>`;
    for (let i = 0; i < 26; i++) { const bx = x + (r() - 0.3) * 600 * dir, by = y + 20 + r() * 60, h = 60 + r() * 150, lean = (r() - 0.5) * 60 + Math.sin((o.t ?? 0) * 1.2 + i) * 6;
      s += `<path d="M${bx.toFixed(0)} ${by.toFixed(0)} q ${(lean / 2).toFixed(0)} ${(-h / 2).toFixed(0)} ${lean.toFixed(0)} ${(-h).toFixed(0)}" stroke="${d}" stroke-width="${(4 + r() * 4).toFixed(1)}" fill="none" stroke-linecap="round"/>`; } });
  return s;
}
ENV.beach = {
  depths: { sky: 90, far: 45, sea: 26, sand: 14, fg: 5 }, ground: 'sand',
  layers: { sky: o => MOON03.sky(o), far: o => beachFar(o), sea: o => beachSea(o), sand: o => beachSand(o), fg: o => beachFG(o) },
};

/* ------------------------------- the seafront (Rosa's stall) ------------------------------- */
function seafrontStall(x, y, sc, o) {   // Rosa's fritter stall: awning, counter, pan on a gas ring with a live flame, lamp hook
  const L = MOON03.L(o), t = o.t ?? 0, on = o.stallLamp ?? 0, fire = o.fire ?? 1;
  const wood = MOON03.c('#A8744A', '#3A2E5A', L, '#1C1530'), cloth = MOON03.c(PAL.coral, '#6A2E4A', L, '#2E1424'), cloth2 = MOON03.c(PAL.cream, '#5A5A90', L, '#24244A');
  let s = `<g transform="translate(${x},${y}) scale(${sc})">`;
  s += `<rect x="-200" y="-330" width="12" height="330" fill="${PAL.ink}"/><rect x="188" y="-330" width="12" height="330" fill="${PAL.ink}"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${-220 + i * 55} -340 h55 v44 q-27 22 -55 0Z" fill="${i % 2 ? cloth2 : cloth}" stroke="${PAL.ink}" stroke-width="4"/>`;
  s += `<rect x="-210" y="-150" width="420" height="150" fill="${wood}" stroke="${PAL.ink}" stroke-width="6"/><rect x="-224" y="-166" width="448" height="22" rx="4" fill="${shadeColor(wood, 0.8)}" stroke="${PAL.ink}" stroke-width="5"/>`;
  s += `<path d="M-180 -110 H180 M-180 -60 H180" stroke="${shadeColor(wood, 0.75)}" stroke-width="4"/>`;
  // gas ring + pan + fritters
  s += `<rect x="-40" y="-190" width="110" height="26" rx="4" fill="${PAL.indigo}" stroke="${PAL.ink}" stroke-width="4"/>`;
  if (fire > 0.02) for (let i = 0; i < 5; i++) { const fx = -24 + i * 20, fh = 10 + 6 * Math.sin(t * 12 + i * 1.7); s += `<path d="M${fx} -190 q 5 ${-fh} 0 ${-fh * 1.6} q -5 ${fh * 0.6} 0 ${fh * 1.6}Z" fill="#5FC8FF" opacity="${0.9 * fire}"/>`; }
  s += `<path d="M-60 -206 Q 15 -170 90 -206 Z" fill="#3A3A4A" stroke="${PAL.ink}" stroke-width="5"/><path d="M90 -204 L150 -214" stroke="${PAL.ink}" stroke-width="8" stroke-linecap="round"/>`;
  for (let i = 0; i < 5; i++) s += `<ellipse cx="${-30 + i * 26}" cy="${-206 + (i % 2) * 3}" rx="11" ry="7" fill="#D99A3A" stroke="${PAL.ink}" stroke-width="2.5"/>`;
  // a basket of finished fritters on the counter
  s += `<ellipse cx="-130" cy="-170" rx="56" ry="14" fill="${shadeColor(wood, 0.9)}" stroke="${PAL.ink}" stroke-width="4"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${-160 + (i % 4) * 20}" cy="${-180 - Math.floor(i / 4) * 12}" r="11" fill="#C9862E" stroke="${PAL.ink}" stroke-width="2.5"/>`;
  // steam
  for (let i = 0; i < 3; i++) { const p = ((t * 0.4 + i / 3) % 1); s += `<ellipse cx="${15 + Math.sin(p * 6 + i) * 14}" cy="${-220 - p * 120}" rx="${10 + p * 26}" ry="${6 + p * 12}" fill="#EAF6FF" opacity="${(0.35 * (1 - p)).toFixed(2)}"/>`; }
  // hanging lamp (week 1)
  s += `<path d="M120 -330 V -280" stroke="${PAL.ink}" stroke-width="3"/><rect x="106" y="-282" width="28" height="40" rx="6" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="4"/>`;
  if (on > 0) s += `<rect x="111" y="-276" width="18" height="28" rx="4" fill="#FFE7B0" opacity="${on}"/>` + lightPool(120, -60, 320, 140, '#FFD98A', 0.55 * on);
  if (fire > 0.02) s += lightPool(15, -190, 150, 70, '#7FD0FF', 0.25 * fire);
  return s + '</g>';
}
ENV.seafront = {
  depths: { sky: 90, skyline: 60, water: 30, promenade: 14, stall: 13, fg: 5 }, ground: 'promenade',
  layers: {
    sky: o => MOON03.sky({ glowX: -900, ...o }),
    skyline: o => { const L = MOON03.L(o); return skylineCity('night', { light: Math.max(L.light, 0.14 * L.moon), lamps: L.lamps * (o.powerCut ? 0.35 : 1), gold: 0 }, o.t ?? 0); },
    water: o => { const L = MOON03.L(o); let s = envLayer('skyline', 'water', { t: o.t, city: 'night', ls: { light: Math.max(L.light, 0.12 * L.moon), lamps: L.lamps * 0.6 } });
      if (L.moon > 0.01) { const mx = o.moonX ?? 1420, r2 = rng(17); for (let i = 0; i < 26; i++) { const yy = 706 + i * 10, k = i / 26, w = (20 + k * 130) * (0.5 + r2() * 0.9); s += `<rect x="${(mx - w / 2 + (r2() - 0.5) * 60 * k).toFixed(0)}" y="${yy}" width="${w.toFixed(0)}" height="${(2 + k * 3).toFixed(1)}" rx="2" fill="#F4F1FF" opacity="${((0.7 - k * 0.3) * L.moon).toFixed(2)}"/>`; } }
      return s; },
    promenade: o => { const L = MOON03.L(o); return envLayer('skyline', 'promenade', { t: o.t, city: 'night', ls: { light: Math.max(L.light, 0.2 * L.moon), lamps: o.powerCut ? 0 : L.lamps } }); },
    stall: o => seafrontStall(o.stallX ?? 1300, 1010, o.stallS ?? 1.15, o),
    fg: o => { const L = MOON03.L(o); return envLayer('skyline', 'fg', { t: o.t, city: 'night', ls: { light: L.light, lamps: L.lamps } }); },
  },
};
