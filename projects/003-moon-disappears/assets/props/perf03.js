/* No. 03 — shared performance helpers for the observer camera (NEW) */
const NIGHT_MOON = { light: 0.04, lamps: 0.55, moon: 1, stars: 0.5 };
const NIGHT_DARK = { light: 0.02, lamps: 0.6, moon: 0, stars: 1, milky: 0.55 };
const NIGHT_MW = { light: 0.02, lamps: 0.45, moon: 0, stars: 1, milky: 1 };
/* walk a character across: returns {x, walk} for x0 + vx·lt (px/s) */
const W3 = (c, x0, vx, k = 7, t0 = 0) => ({ x: x0 + vx * Math.max(0, c.lt - t0), walk: Math.max(0, c.lt - t0) * k * Math.sign(vx || 1) });
/* full-frame dim / flash overlays (screen layers) */
const dimRamp = (c, a0, a1, t0, t1, col = '#05040F') => `<rect x="0" y="0" width="1920" height="1080" fill="${col}" opacity="${lerp(a0, a1, ease.inOut(seg(c.lt, t0, t1))).toFixed(3)}"/>`;
/* a phone-torch beam from a hand point, pointing at angle (deg, 0 = right, -90 = up) */
function torchBeam(x, y, ang, len = 520, on = 1, col = '#FFF6D8', w = 70) {
  if (on <= 0.01) return '';
  const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, id = 'tb' + Math.round(x * 3 + y * 7 + ang);
  return `<defs><linearGradient id="${id}" x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col}" stop-opacity="${0.55 * on}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <path d="M${x} ${y} L${ex + nx} ${ey + ny} L${ex - nx} ${ey - ny}Z" fill="url(#${id})" style="mix-blend-mode:screen"/><circle cx="${x}" cy="${y}" r="10" fill="${col}" opacity="${on}"/>`;
}
/* a simple bus-stop sign + shelter (generic) */
function busStop(x, y, s = 1) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 V-420" stroke="${PAL.ink}" stroke-width="12"/><circle cx="0" cy="-440" r="44" fill="${PAL.teal}" stroke="${PAL.ink}" stroke-width="6"/>${txt(0, -428, 'BUS', 28, PAL.cream, { anchor: 'middle' })}
    <rect x="60" y="-330" width="360" height="16" fill="${PAL.ink}"/><path d="M70 -314 V0 M410 -314 V0" stroke="${PAL.ink}" stroke-width="8"/><rect x="80" y="-300" width="320" height="220" fill="#9ED8F0" opacity="0.18" stroke="${PAL.ink}" stroke-width="4"/></g>`;
}
/* a seated-height crowd of strollers on the promenade (far, small) */
function strollers(c, n, seed, y = 1000, s = 0.62, o = {}) {
  const r = rng(seed); let out = '';
  for (let i = 0; i < n; i++) { const dir = r() < 0.5 ? 1 : -1, x0 = r() * 2600 - 350, v = (30 + r() * 30) * dir, x = ((x0 + v * c.lt + 3200) % 3200) - 640;
    out += place(x, y + (r() - 0.5) * 30, s * (0.9 + r() * 0.2), person(2 + i, { t: c.t + i, walk: c.lt * 6 * dir + i, pose: o.pose || 'idle', look: o.look || [dir * 0.5, 0.2], expression: o.expression || 'neutral', seed: i }), dir < 0); }
  return out;
}

/* a foreground pavement + kerb for figures on a street (drawn first in the figures' own layer: nobody stands on the asphalt) */
function pavementFG(y = 1020, light = 0.05) { const L = { light, lamps: 0.3 }, w = CITY.c('#C9B79A', '#2E2A5C', L), k = CITY.c('#E8DCC4', '#3A3670', L);
  return `<rect x="-900" y="${y}" width="3720" height="900" fill="${w}"/><rect x="-900" y="${y - 10}" width="3720" height="16" fill="${k}" stroke="${PAL.ink}" stroke-width="4"/>` + Array.from({ length: 40 }, (_, i) => `<path d="M${-900 + i * 120} ${y + 6} l -60 600" stroke="${PAL.ink}" stroke-width="2" opacity="0.12"/>`).join(''); }
