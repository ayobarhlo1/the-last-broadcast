/* =====================================================================
   ENV.skyline — ONE waterfront rig, four cities (NEW). opts.city: 'lagos' | 'london' | 'newyork' | 'night'
   Same light state as ENV.city (opts.ls: light, lamps, gold, sun, stars) → day, light-polluted night, return.
   Simplified, landmark-INSPIRED silhouettes (no logos, no copied detail) so each city reads at a glance.
   Layers (m): sky 90 (reuses ENV.city sky) · skyline 60 · water 30 · promenade 14 (ground: crowd stands here) · fg 5
   ===================================================================== */
const SKY_CITIES = {
  lagos:   { base: '#7FA3C8', water: '#3E7FA0', ground: '#C9B79A', accent: PAL.mustard },
  london:  { base: '#8C93A8', water: '#4A6B7E', ground: '#B9B2A6', accent: '#C9A86A' },
  newyork: { base: '#8FA0B8', water: '#3F6E8E', ground: '#B5A994', accent: '#D9C79A' },
  night:   { base: '#3A3577', water: '#1B1845', ground: '#2A2650', accent: PAL.coral },
};
function skylineCity(city, L, t) {
  const C = SKY_CITIES[city] || SKY_CITIES.lagos, col = CITY.c(C.base, '#16133E', L), sh = CITY.c(shadeColor(C.base, 0.78), '#0F0D30', L), r = rng(city.length * 17);
  const win = (x, y, w, h, seed) => cityWindows(x, y, w, h, L, seed, { cw: 7, ch: 9, gx: 6, gy: 8, lit: 0.5 });
  let s = ''; const Y = 700;                                    // waterline
  if (L.lamps > 0.05) s += `<defs><linearGradient id="skGlow${city}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9F6A" stop-opacity="0"/><stop offset="1" stop-color="#FFB37A" stop-opacity="${(0.32 * L.lamps * (1 - L.light)).toFixed(2)}"/></linearGradient></defs><rect x="-900" y="${Y - 560}" width="3720" height="560" fill="url(#skGlow${city})"/>`;   // light-polluted city glow (why few stars)
  let bseed = 700 + city.length * 13;
  const block = (x, w, h, top = 'flat') => ATM_tower(x, Y, w, h, top === 'spire' ? 'spire' : top === 'step' ? 'deco' : ['stone', 'glass', 'slab', 'crown'][(bseed++) % 4], L, 0.3, bseed, t);   /* [v4 environment pass] designed towers (atmos.js) */
  // distant generic band
  { let x = -900; const far = CITY.c(lerpColor(C.base, '#E6EEF4', 0.35), '#1A1744', L); while (x < 2820) { const w = 60 + r() * 110, h = 50 + r() * 110; s += `<rect x="${x.toFixed(0)}" y="${(Y - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h + 20}" fill="${far}"/>`; x += w + r() * 20; } }
  if (city === 'lagos') {   // Lagos identity: lagoon city — cable-stayed bridge with one tall pylon, long low lagoon bridge, Marina towers incl. a cylinder and a curved-crown glass tower, palms, canoes
    const glass = CITY.c('#5FA8C8', '#1A2A5A', L), glassSh = CITY.c('#4A8AAE', '#122048', L);
    // long low bridge on piers across the lagoon (distance)
    const deck2 = CITY.c('#CFC8B8', '#1E1B4A', L); s += `<rect x="-900" y="${Y - 70}" width="3720" height="9" fill="${deck2}"/>`;
    for (let x = -880; x < 2820; x += 70) s += `<rect x="${x}" y="${Y - 62}" width="5" height="62" fill="${CITY.c('#A9A294', '#14123A', L)}"/>`;
    // Marina towers
    [[180, 140, 260, 'step'], [340, 110, 200], [1050, 130, 300], [1210, 150, 240, 'step'], [1390, 120, 210]].forEach(([x, w, h, tp]) => s += block(x, w, h, tp));
    // the curved-crown glass tower
    s += `<path d="M560 ${Y} V${Y - 420} Q620 ${Y - 500} 680 ${Y - 440} V${Y}Z" fill="${glass}" stroke="${PAL.ink}" stroke-width="3"/><path d="M640 ${Y} V${Y - 452} Q660 ${Y - 455} 680 ${Y - 440} V${Y}Z" fill="${glassSh}"/>`;
    for (let y = Y - 400; y < Y - 10; y += 18) s += `<rect x="566" y="${y}" width="108" height="5" fill="${CITY.c('#D6F0F8', '#2A3A7A', L)}" opacity="0.6"/>`;
    if (L.lamps > 0.05) { const r3 = rng(77); for (let k = 0; k < 26; k++) s += `<rect x="${(570 + r3() * 90).toFixed(0)}" y="${(Y - 400 + Math.floor(r3() * 21) * 18).toFixed(0)}" width="${(10 + r3() * 20).toFixed(0)}" height="5" fill="#FFC94A" opacity="${L.lamps.toFixed(2)}"/>`; }
    // the cylinder tower
    s += `<rect x="780" y="${Y - 330}" width="120" height="330" rx="10" fill="${col}"/><rect x="850" y="${Y - 330}" width="50" height="330" fill="${sh}"/><ellipse cx="840" cy="${Y - 330}" rx="60" ry="14" fill="${sh}"/>`;
    for (let y = Y - 310; y < Y - 10; y += 22) s += `<rect x="784" y="${y}" width="112" height="7" fill="${L.lamps > 0.3 ? '#FFC94A' : CITY.c('#D6ECF4', '#22205A', L)}" opacity="${L.lamps > 0.3 ? 0.55 * L.lamps : 0.5}"/>`;
    // cable-stayed bridge: one tall pylon, fan of cables, gently curving deck (the signature silhouette)
    const pc = CITY.c('#E8E2D6', '#8C88B0', L), px = 1660, top = Y - 400;
    s += `<path d="M1180 ${Y - 30} Q1660 ${Y - 66} 2220 ${Y - 26}" stroke="${CITY.c('#D9D2C2', '#2A2760', L)}" stroke-width="16" fill="none"/><path d="M1180 ${Y - 22} Q1660 ${Y - 58} 2220 ${Y - 18}" stroke="${PAL.ink}" stroke-width="3" fill="none" opacity="0.6"/>`;
    for (let k = 1; k <= 9; k++) { const dx = k * 52; s += `<path d="M${px} ${top + 30 + k * 6} L${px - dx} ${Y - 42 - k * 0.4}" stroke="${pc}" stroke-width="2"/><path d="M${px} ${top + 30 + k * 6} L${px + dx} ${Y - 46 + k * 0.3}" stroke="${pc}" stroke-width="2"/>`; }
    s += `<path d="M${px - 12} ${Y - 20} L${px - 6} ${top} L${px + 6} ${top} L${px + 12} ${Y - 20}Z" fill="${pc}" stroke="${PAL.ink}" stroke-width="3"/>`;
    if (L.lamps > 0.05) s += `<circle cx="${px}" cy="${top - 6}" r="6" fill="#FF3B30" opacity="${L.lamps}"/>`;
    // yellow minibuses on the bridge deck
    [1320, 1500, 1880, 2060].forEach((bx, i) => { const by = Y - (i < 2 ? 70 : 62) + Math.abs(bx - 1660) * 0.012;
      s += `<rect x="${bx}" y="${by}" width="34" height="16" rx="5" fill="${CITY.c(PAL.mustard, '#5A4A1A', L)}" stroke="${PAL.ink}" stroke-width="2"/>`;
      if (L.lamps > 0.05) { const fwd = i < 2 ? 1 : -1;   // Batch 1 (B1): halted traffic on the bridge, lights on — head (white) at the front, tail (red) at the back; two lanes, RHT
        s += `<circle cx="${bx + (fwd > 0 ? 34 : 0)}" cy="${by + 9}" r="3.2" fill="#FFF6D8" opacity="${L.lamps}"/><circle cx="${bx + (fwd > 0 ? 34 : 0)}" cy="${by + 9}" r="9" fill="#FFF6D8" opacity="${0.18 * L.lamps}"/>` +
             `<circle cx="${bx + (fwd > 0 ? 0 : 34)}" cy="${by + 9}" r="2.8" fill="#FF3B30" opacity="${L.lamps}"/>`; } });
    // palms on the shoreline + fishing canoes on the lagoon
    [[40, 0.55], [130, 0.42], [1000, 0.48], [1110, 0.38]].forEach(([x, sc], i) => s += cityPalm(x, Y + 4, sc, L, 20 + i));
  }
  if (city === 'london') {
    [[120, 160, 150], [300, 120, 120], [1220, 150, 170], [1400, 140, 130], [1560, 120, 160]].forEach(([x, w, h]) => s += block(x, w, h));
    // clock tower (simplified Gothic)
    const tx = 560; s += `<rect x="${tx}" y="${Y - 430}" width="70" height="440" fill="${col}"/><rect x="${tx + 46}" y="${Y - 430}" width="24" height="440" fill="${sh}"/><path d="M${tx - 6} ${Y - 430} L${tx + 35} ${Y - 540} L${tx + 76} ${Y - 430}Z" fill="${sh}"/>`;
    s += `<circle cx="${tx + 35}" cy="${Y - 385}" r="24" fill="${CITY.c('#F3E9D2', '#FFC94A', L)}" stroke="${PAL.ink}" stroke-width="4"/><path d="M${tx + 35} ${Y - 385} v-14 M${tx + 35} ${Y - 385} h10" stroke="${PAL.ink}" stroke-width="3"/>`;
    s += `<rect x="${tx + 70}" y="${Y - 120}" width="300" height="130" fill="${col}"/>` + win(tx + 76, Y - 112, 288, 110, 9);
    // dome
    s += `<rect x="980" y="${Y - 150}" width="150" height="160" fill="${col}"/><path d="M990 ${Y - 150} Q1055 ${Y - 290} 1120 ${Y - 150}Z" fill="${sh}"/><path d="M1055 ${Y - 255} v-40" stroke="${sh}" stroke-width="6"/>`;
    // glass shard tower
    s += `<path d="M1720 ${Y} L1800 ${Y - 470} L1880 ${Y}Z" fill="${CITY.c('#A9C2D8', '#1A1744', L)}" stroke="${PAL.ink}" stroke-width="3"/>`;
    // observation wheel
    const wx = 280, wy = Y - 200, wr = 170; s += `<circle cx="${wx}" cy="${wy}" r="${wr}" fill="none" stroke="${CITY.c('#E6E1D6', '#8C88B0', L)}" stroke-width="7"/>`;
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; s += `<path d="M${wx} ${wy} L${wx + Math.cos(a) * wr} ${wy + Math.sin(a) * wr}" stroke="${CITY.c('#E6E1D6', '#8C88B0', L)}" stroke-width="2" opacity="0.7"/><circle cx="${wx + Math.cos(a) * wr}" cy="${wy + Math.sin(a) * wr}" r="9" fill="${L.lamps > 0.1 ? '#FFC94A' : CITY.c('#F3E9D2', '#3A3577', L)}" stroke="${PAL.ink}" stroke-width="2"/>`; }
    s += `<path d="M${wx - 60} ${Y} L${wx} ${wy} L${wx + 60} ${Y}" stroke="${CITY.c('#E6E1D6', '#8C88B0', L)}" stroke-width="8" fill="none"/>`;
    // stone bridge
    const st = CITY.c('#B9B2A6', '#25224F', L); s += `<path d="M-900 ${Y - 40} H2820 V${Y - 10} H-900Z" fill="${st}" stroke="${PAL.ink}" stroke-width="3"/>`;
    for (let x = -800; x < 2820; x += 260) s += `<path d="M${x} ${Y + 12} Q${x + 130} ${Y - 30} ${x + 260} ${Y + 12}" fill="${CITY.c(C.water, '#141236', L)}" stroke="${PAL.ink}" stroke-width="3"/>`;
  }
  if (city === 'newyork') {   // New York: dense Midtown + Downtown, a stepped art-deco tower with mast, an arched-crown spire, a tapered glass tower, stone-tower suspension bridge, rooftop water tanks
    [[40, 120, 300], [170, 140, 360, 'step'], [330, 110, 280], [700, 130, 340], [840, 110, 300], [1080, 120, 260], [1220, 140, 330, 'step']].forEach(([x, w, h, tp]) => s += block(x, w, h, tp));
    // stepped art-deco tower with mast (Midtown icon)
    const ex = 470; s += `<rect x="${ex}" y="${Y - 470}" width="150" height="480" fill="${col}"/><rect x="${ex + 100}" y="${Y - 470}" width="50" height="480" fill="${sh}"/>` + win(ex + 6, Y - 462, 138, 450, 501) +
      `<rect x="${ex + 20}" y="${Y - 540}" width="110" height="70" fill="${col}"/><rect x="${ex + 40}" y="${Y - 600}" width="70" height="60" fill="${col}"/><rect x="${ex + 58}" y="${Y - 650}" width="34" height="50" fill="${sh}"/><path d="M${ex + 75} ${Y - 650} v-90" stroke="${sh}" stroke-width="7"/>` +
      (L.lamps > 0.05 ? `<circle cx="${ex + 75}" cy="${Y - 742}" r="6" fill="#FF3B30" opacity="${L.lamps}"/>` : '');
    // arched-crown spire (art-deco) 
    const cx2 = 960; s += `<rect x="${cx2}" y="${Y - 420}" width="100" height="430" fill="${col}"/><rect x="${cx2 + 66}" y="${Y - 420}" width="34" height="430" fill="${sh}"/>` + win(cx2 + 6, Y - 412, 88, 400, 909);
    for (let k = 0; k < 4; k++) s += `<path d="M${cx2 + 8 + k * 6} ${Y - 420 - k * 26} Q${cx2 + 50} ${Y - 470 - k * 30} ${cx2 + 92 - k * 6} ${Y - 420 - k * 26}" fill="${k % 2 ? sh : CITY.c('#C9CDD8', '#3A3577', L)}" stroke="${PAL.ink}" stroke-width="2"/>`;
    s += `<path d="M${cx2 + 50} ${Y - 520} v-90" stroke="${CITY.c('#C9CDD8', '#3A3577', L)}" stroke-width="5"/>`;
    // tapered glass tower with spire (Downtown)
    s += `<path d="M1400 ${Y} L1420 ${Y - 560} L1500 ${Y - 560} L1520 ${Y}Z" fill="${CITY.c('#9FC0D8', '#1A2A5A', L)}" stroke="${PAL.ink}" stroke-width="3"/><path d="M1460 ${Y} L1460 ${Y - 560} L1500 ${Y - 560} L1520 ${Y}Z" fill="${CITY.c('#7FA2BE', '#122048', L)}"/><path d="M1460 ${Y - 560} v-130" stroke="${CITY.c('#C9CDD8', '#3A3577', L)}" stroke-width="5"/>` +
      (L.lamps > 0.05 ? `<circle cx="1460" cy="${Y - 692}" r="6" fill="#FFFFFF" opacity="${L.lamps}"/>` : '');
    // rooftop water tanks
    [[60, 300], [350, 280], [860, 300], [1100, 260]].forEach(([x, h]) => s += `<path d="M${x + 20} ${Y - h} v-10 m24 10 v-10" stroke="${sh}" stroke-width="3"/><path d="M${x + 14} ${Y - h - 10} h36 v-26 l-18 -12 l-18 12Z" fill="${sh}"/>`);
    // stone-tower suspension bridge (gothic double arches)
    const bc = CITY.c('#8F8476', '#2A2650', L), cb = CITY.c('#B9B2A6', '#4A4670', L);
    [1700, 2080].forEach(tx => s += `<path d="M${tx} ${Y + 10} V${Y - 320} H${tx + 70} V${Y + 10}Z" fill="${bc}" stroke="${PAL.ink}" stroke-width="3"/><path d="M${tx + 10} ${Y - 150} V${Y - 240} Q${tx + 22} ${Y - 270} ${tx + 32} ${Y - 240} V${Y - 150}Z M${tx + 38} ${Y - 150} V${Y - 240} Q${tx + 50} ${Y - 270} ${tx + 62} ${Y - 240} V${Y - 150}Z" fill="${CITY.c(C.water, '#141236', L)}"/>`);
    s += `<path d="M1540 ${Y - 60} Q1620 ${Y - 120} 1735 ${Y - 320} Q1925 ${Y - 90} 2115 ${Y - 320} Q2200 ${Y - 160} 2300 ${Y - 60}" stroke="${cb}" stroke-width="5" fill="none"/>`;
    for (let x = 1560; x < 2300; x += 22) { const d = x < 1735 ? (x - 1540) / 195 : x < 2115 ? 1 - Math.sin((x - 1735) / 380 * Math.PI) * 0.92 : 1 - (x - 2115) / 185; s += `<path d="M${x} ${Y - 62} v-${Math.max(4, d * 250).toFixed(0)}" stroke="${cb}" stroke-width="1.5" opacity="0.7"/>`; }
    s += `<rect x="1500" y="${Y - 66}" width="840" height="14" fill="${bc}"/>`;
  }
  if (city === 'night') {
    for (let i = 0; i < 16; i++) { const x = -200 + i * 140 + r() * 40, w = 90 + r() * 70, h = 160 + r() * 340; s += block(x, w, h, r() < 0.3 ? 'spire' : 'flat'); }
    // hills behind
    s = `<path d="M-900 ${Y - 120} C -300 ${Y - 300}, 300 ${Y - 180}, 800 ${Y - 260} C 1300 ${Y - 340}, 1900 ${Y - 160}, 2820 ${Y - 240} L2820 ${Y} L-900 ${Y}Z" fill="${CITY.c('#3E4A6A', '#0F0D30', L)}"/>` + s;
  }
  s += `<rect x="-900" y="${Y - 160}" width="3720" height="170" fill="${CITY.c('#D9E6EE', '#1B1845', L)}" opacity="${(0.25 * L.light + 0.05).toFixed(2)}"/>`;
  return s;
}
ENV.skyline = {
  depths: { sky: 90, skyline: 60, water: 30, promenade: 14, fg: 5 }, ground: 'promenade',
  layers: {
    sky: o => envLayer('city', 'sky', o),
    skyline: o => skylineCity(o.city || 'lagos', CITY.L(o), o.t ?? 0),
    water: o => { const L = CITY.L(o), C = SKY_CITIES[o.city || 'lagos'], t = o.t ?? 0, w = CITY.c(C.water, '#0B0A22', L); const wid = 'wtr' + (o.city || 'lagos') + Math.round(L.light * 100);   /* [v4] water reflects the sky: pale toward the horizon, deeper close to camera, a soft mirrored glow of the skyline */
      let s = `<defs><linearGradient id="${wid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lerpColor(w, ATM.hz(L), 0.55 * L.light)}"/><stop offset="0.35" stop-color="${lerpColor(w, '#CFE6F2', 0.18 * L.light)}"/><stop offset="1" stop-color="${lerpColor(w, '#0E2A44', 0.25)}"/></linearGradient></defs><rect x="-900" y="700" width="3720" height="300" fill="url(#${wid})"/>` +
        `<rect x="-900" y="700" width="3720" height="70" fill="${CITY.c(C.base, '#2A2860', L)}" opacity="${(0.18 + 0.2 * (L.lamps || 0)).toFixed(2)}"/>`;
      const r = rng(5); for (let i = 0; i < 70; i++) { const x = r() * 3600 - 800, y = 712 + r() * 260, len = 20 + r() * 90, lit = r() < 0.5;
        s += `<rect x="${(x + Math.sin(t + i) * 8).toFixed(0)}" y="${y.toFixed(0)}" width="${len.toFixed(0)}" height="3" fill="${L.lamps > 0.1 && lit ? '#FFC94A' : '#FFFFFF'}" opacity="${((L.lamps > 0.1 && lit ? 0.5 * L.lamps : 0.25 * L.light) + 0.05).toFixed(2)}"/>`; }
      if ((o.city || 'lagos') === 'lagos') [[320, 770, 1.2], [1180, 820, 1]].forEach(([x, y, sc]) => s += `<g transform="translate(${x + Math.sin(t * 0.8) * 6},${y}) scale(${sc})"><path d="M-80 0 Q0 24 80 0 L68 -10 L-68 -10Z" fill="${CITY.c('#7A4A2C', '#1A1238', L)}" stroke="${PAL.ink}" stroke-width="4"/><path d="M10 -10 v-40 M10 -50 l30 30" stroke="${PAL.ink}" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="-58" r="10" fill="${PAL.ink}"/><path d="M40 -20 L72 30" stroke="${PAL.ink}" stroke-width="3"/></g>`);   // Lagos lagoon canoes
      if (L.sun && L.light > 0.1) { const r2 = rng(33); for (let i = 0; i < 26; i++) { const y = 708 + i * 11, w = (140 - i * 3.5) * (0.6 + r2() * 0.8); s += `<rect x="${(L.sun.x - w / 2 + (r2() - 0.5) * 30).toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="4" rx="2" fill="#FFF1C4" opacity="${((0.55 - i * 0.017) * L.light).toFixed(2)}"/>`; } }   // sun glitter on the water
      return s; },
    promenade: o => { const L = CITY.L(o), C = SKY_CITIES[o.city || 'lagos'], g = CITY.c(C.ground, '#25224F', L), rail = CITY.c('#5A5878', '#0E0C2B', L);
      let s = `<path d="M-900 960 H2820 V1780 H-900Z" fill="${g}"/><rect x="-900" y="955" width="3720" height="12" fill="${CITY.c('#E8DCC4', '#2E2A60', L)}"/>`;
      s += `<path d="M-900 905 H2820" stroke="${rail}" stroke-width="8"/><path d="M-900 935 H2820" stroke="${rail}" stroke-width="5"/>`;
      for (let x = -880; x < 2820; x += 60) s += `<rect x="${x}" y="905" width="6" height="55" fill="${rail}"/>`;
      [[160, 1], [980, 1], [1780, 1]].forEach(([x]) => s += cityLamp(x, 960, 0.85, L, x < 960 ? 1 : -1).replace(/<path d="M[^"]*Z" fill="#FFD98A"[^>]*>/, ''));
      return s; },
    fg: o => { const L = CITY.L(o), d = CITY.c('#232052', '#05040F', L); return `<path d="M-900 1180 C -300 1080, 200 1100, 420 1180 L420 1780 L-900 1780Z" fill="${d}"/><path d="M2820 1200 C 2300 1100, 1800 1130, 1600 1220 L1600 1780 L2820 1780Z" fill="${d}"/>` + bokeh(o.t ?? 0, 6, 23, { op: 0.2 + 0.3 * clamp(L.lamps) }); },
  },
};
