/* No. 03 v3 — new action + new locations (director: "very boring… new scenes and camera angles, no boring scenes") */

/* ---------- the Moon from space: Earth + Moon, the Moon simply stops existing at vanishAt ---------- */
function spaceMoon(lt, vanishAt = 99, o = {}) {
  let s = earthAlone(lt, o.r ?? 230, { x: o.ex ?? 760, y: o.ey ?? 560, cityLights: o.lights });
  const a = (o.a0 ?? -0.25) + lt * 0.03, mx = (o.ex ?? 760) + Math.cos(a) * (o.dist ?? 720), my = (o.ey ?? 560) + Math.sin(a) * (o.dist ?? 720) * 0.35;
  const vis = lt < vanishAt ? 1 : 0;
  if (o.orbit) s += `<ellipse cx="${o.ex ?? 760}" cy="${o.ey ?? 560}" rx="${o.dist ?? 720}" ry="${(o.dist ?? 720) * 0.35}" fill="none" stroke="#9FB2FF" stroke-width="3" stroke-dasharray="10 12" opacity="${vis ? 0.35 : 0.5}"/>`;
  if (vis) s += `<g><circle cx="${mx}" cy="${my}" r="${(o.mr ?? 62) * 1.6}" fill="#E9E4FF" opacity="0.08"/><circle cx="${mx}" cy="${my}" r="${o.mr ?? 62}" fill="#CFCABF" stroke="${PAL.ink}" stroke-width="5"/>
    <circle cx="${mx - 18}" cy="${my - 10}" r="12" fill="#B5AFA2"/><circle cx="${mx + 20}" cy="${my + 16}" r="9" fill="#B5AFA2"/><circle cx="${mx + 6}" cy="${my - 26}" r="6" fill="#B5AFA2"/>
    <path d="M${mx - (o.mr ?? 62)} ${my} A ${o.mr ?? 62} ${o.mr ?? 62} 0 0 0 ${mx + (o.mr ?? 62)} ${my}" fill="#05040F" opacity="0.35"/></g>`;
  else s += `<circle cx="${mx}" cy="${my}" r="${o.mr ?? 62}" fill="none" stroke="#9FB2FF" stroke-width="3" stroke-dasharray="8 10" opacity="${0.6 * seg(lt, vanishAt, vanishAt + 0.6)}"/>`;
  return s;
}

/* ---------- rooftop birthday party ---------- */
function partyTable(x, y, s, t, candles = 1) {
  let o = `<g transform="translate(${x},${y}) scale(${s})"><rect x="-150" y="-110" width="300" height="20" rx="6" fill="${PAL.cream}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-130 -90 V0 M130 -90 V0" stroke="${PAL.ink}" stroke-width="10"/>
    <rect x="-70" y="-190" width="140" height="80" rx="10" fill="${PAL.coral}" stroke="${PAL.ink}" stroke-width="5"/><path d="M-70 -170 q 17 18 35 0 q 17 18 35 0 q 17 18 35 0 q 17 18 35 0" fill="${PAL.white}" stroke="${PAL.ink}" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) { const cx = -48 + i * 24; o += `<rect x="${cx - 4}" y="-224" width="8" height="34" fill="${[PAL.mustard, PAL.teal, PAL.cream][i % 3]}" stroke="${PAL.ink}" stroke-width="2"/>`;
    if (candles > 0) o += `<path d="M${cx} -226 q ${5 + Math.sin(t * 9 + i) * 2} -10 0 -22 q -5 12 0 22Z" fill="#FFC94A" opacity="${candles}"/><circle cx="${cx}" cy="-234" r="16" fill="url(#bokehG)" opacity="${0.8 * candles}"/>`; }
  o += `<rect x="-140" y="-150" width="50" height="40" rx="6" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="4"/><path d="M-115 -150 v40 M-140 -130 h50" stroke="${PAL.mustard}" stroke-width="5"/>`;
  return o + (candles > 0 ? lightPool(0, -200, 220, 120, '#FFC96B', 0.5 * candles) : '') + '</g>';
}
function banner(t) { let s = `<path d="M-100 380 Q 960 470 2020 380" stroke="${PAL.ink}" stroke-width="3" fill="none"/>`; const L = 'HAPPY BIRTHDAY';
  for (let i = 0; i < L.length; i++) { const k = (i + 0.5) / L.length, x = lerp(250, 1670, k), y = 380 + Math.sin(k * Math.PI) * 70 + Math.sin(t * 2 + i) * 3; if (L[i] === ' ') continue;
    s += `<g transform="translate(${x},${y}) rotate(${Math.sin(t + i) * 4})"><path d="M-34 0 h68 l-34 70Z" fill="${[PAL.coral, PAL.mustard, PAL.teal][i % 3]}" stroke="${PAL.ink}" stroke-width="3"/>${txt(0, 34, L[i], 30, PAL.ink, { anchor: 'middle' })}</g>`; }
  return s; }
/* dancers: freezeAt = the moment the song stops (they freeze, look up, shocked) */
function partyCrowd(c, freezeAt = 99, o = {}) {
  let s = ''; const P = o.P || [[300, 990, 1.05, 2], [520, 1010, 1.1, 8], [1380, 1000, 1.1, 0], [1600, 990, 1.05, 11], [1780, 1010, 1.0, 4]];
  P.forEach(([x, y, sc, i], k) => { const lt = c.lt, fr = lt >= freezeAt, ph = lt * 7 + k * 1.3, hop = fr ? 0 : Math.max(0, Math.sin(ph)) * 22;
    const pose = fr ? (k % 2 ? 'handsOnHead' : 'pointing') : (Math.sin(ph * 0.5) > 0 ? 'shrug' : 'handsOnHead');
    s += place(x, y, sc, person(i, { t: c.t + k, pose, hop, lean: fr ? 0 : Math.sin(ph) * 6, expression: fr ? (k % 2 ? 'shocked' : 'terrified') : 'joyful', look: fr ? [0.2 * (k - 2), -0.9] : [0, 0], seed: k, squash: fr ? take(lt, freezeAt + k * 0.06, 0.8) : [1, 1] }), k > 2); });
  return s;
}

/* ---------- the avenue: traffic that stops dead (brake lights), drivers stepping out ---------- */
function brakingTraffic(c, brakeAt = 99, L = { light: 0.05, lamps: 0.3 }) {
  let s = ''; const cols = [PAL.coral, PAL.cream, PAL.teal, PAL.mustard, '#6B5CA5', '#C9CDD8'];
  const stopK = t => (t < brakeAt ? 1 : Math.max(0, 1 - (t - brakeAt) * 3));
  for (let i = 5; i >= 0; i--) {   // outgoing lane (rear view, away from camera) — far first
    const travel = c.lt < brakeAt ? c.lt * 0.025 : brakeAt * 0.025 + (1 - stopK(c.lt)) * 0.004, q = Math.min(0.92, 0.12 + i * 0.13 + travel);
    const p = cityLaneCar(1, q); s += cityRoadCar(p.x, p.y, p.sc, cols[i % 6], L, true, { tail: 1, brake: c.lt >= brakeAt ? 1 : 0, head: 0 }); }
  for (let i = 4; i >= 0; i--) { const q = Math.min(0.9, 0.2 + i * 0.16 - (c.lt < brakeAt ? c.lt * 0.025 : brakeAt * 0.025));
    const p = cityLaneCar(-1, Math.max(0.05, q)); s += cityRoadCar(p.x, p.y, p.sc, cols[(i + 3) % 6], L, false, { head: 1, tail: 0, brake: 0 }); }
  return s;
}
function driversOut(c, at = 0.3) { let s = ''; [[700, 1120, 1.0, 3], [1260, 1110, 1.0, 9]].forEach(([x, y, sc, i], k) => { const out = seg(c.lt, at + k * 0.4, at + k * 0.4 + 0.6);
  s += place(x + (k ? 1 : -1) * 60 * out, y, sc, person(i, { t: c.t + k, pose: k ? 'pointing' : 'handsOnHead', expression: 'shocked', look: [0, -0.9], seed: k })); }); return s; }

/* ---------- inserts ---------- */
function tidePost(lt, level = 1, o = {}) {   // a jetty post with painted marks; the water laps at `level` (1 = high)
  let s = `<rect x="-900" y="-700" width="3720" height="2480" fill="${o.bg || '#14183E'}"/>` + (o.moon ? MOON03.moon(1500, 220, 80, 1, lt) : '');
  s += `<rect x="820" y="80" width="200" height="1100" fill="#7A5A3E" stroke="${PAL.ink}" stroke-width="8"/><rect x="820" y="80" width="60" height="1100" fill="#000" opacity="0.18"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M1020 ${200 + i * 90} h-70" stroke="${PAL.cream}" stroke-width="8"/>` + txt(1060, 210 + i * 90, (4 - i * 0.5).toFixed(1) + 'm', 30, PAL.cream, { op: 0.8 });
  const wl = lerp(940, 420, level) + Math.sin(lt * 1.8) * 16;
  s += `<rect x="-900" y="${wl}" width="3720" height="1400" fill="#2F5A9A" opacity="0.92"/><path d="M-900 ${wl} ${Array.from({ length: 30 }, (_, i) => `Q ${-900 + i * 130 + 65} ${wl - 14 + Math.sin(lt * 2 + i) * 6} ${-900 + (i + 1) * 130} ${wl}`).join(' ')}" stroke="#BFE8F0" stroke-width="7" fill="none"/>`;
  if (o.moon) for (let i = 0; i < 14; i++) s += `<rect x="${1430 + Math.sin(i * 2.1) * 40}" y="${wl + 20 + i * 26}" width="${60 + (i % 3) * 40}" height="5" rx="2" fill="#F4F1FF" opacity="${0.6 - i * 0.03}"/>`;
  return s;
}
/* ---------- runners coming at the camera (low angle) ---------- */
function runnersToCam(c) { let s = ''; for (let i = 0; i < 5; i++) { const k = clamp(c.lt * 0.35 + i * 0.16), sc = lerp(0.7, 2.6, k * k), x = 960 + (i - 2) * 260 * (0.6 + k), y = lerp(860, 1500, k * k), ph = c.t * 12 + i;
  s += place(x, y, sc, person(i * 2 + 1, { t: c.t + i, pose: poseMix(YOU_POSES.runA, YOU_POSES.runB, 0.5 + 0.5 * Math.sin(ph)), walk: ph, expression: 'panicked', look: [0, 0], seed: i })); } return s; }
/* ---------- Mr. Hale and his frying pan ---------- */
const PAN = `<g transform="rotate(-60)"><path d="M0 0 L0 -90" stroke="${PAL.ink}" stroke-width="12" stroke-linecap="round"/><ellipse cx="0" cy="-140" rx="56" ry="52" fill="#3A3A4A" stroke="${PAL.ink}" stroke-width="6"/><ellipse cx="-14" cy="-154" rx="18" ry="12" fill="#fff" opacity="0.2"/></g>`;
