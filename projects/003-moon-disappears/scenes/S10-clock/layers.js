/* S10 — MILLIONS OF YEARS: the long clock */
const SEASON = c => { const k = c.lt / c.d; return k; };
const LAYERS = {
  stampMY: c => stamp(c.lt, 'MILLIONS OF YEARS', 'THE LONG CLOCK', { hold: 3.4 }),
  earthOut: c => `<g transform="translate(960,540) scale(${1.25 - 0.25 * ease.inOut(seg(c.lt, 0, c.d))}) translate(-960,-540)">${earthAlone(c.lt, 260, { ghost: 0.7 })}</g>`,
  earthIn: c => `<g transform="translate(960,540) scale(${1 + 0.18 * ease.inOut(seg(c.lt, 0, c.d))}) translate(-960,-540)">${earthAlone(c.lt + 10, 260)}</g>`,
  spin: c => diagSpin(c.lt),
  spinCount: c => diagSpin(c.lt, { counter: true, title: 'EVERY DAY, A LITTLE LONGER' }),
  myth: c => diagSpin(c.lt, { myth: true, title: '', noMoon: true }),
  tilt: c => diagTilt(c.lt, 0),
  drift: c => diagTilt(c.lt, 1, { title: 'ALONE, THE AXIS DRIFTS' }),
  parkPeople: c => { let s = ''; for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, x = 300 + i * 260 + dir * c.lt * 40; s += place(x, 1000 + (i % 3) * 20, 0.95, person(i * 2 + 2, { t: c.t + i, walk: c.lt * 6 * dir, look: [dir * 0.5, -0.3], seed: i }), dir < 0); } return s; },
  weather: c => { const k = c.lt / c.d, r = rng(5); let s = '';
    if (k < 0.36) for (let i = 0; i < 160; i++) { const x = r() * 2200 - 100, y = ((r() * 1200 + c.t * 900) % 1200) - 100; s += `<path d="M${x} ${y} l -12 40" stroke="#BFE8F0" stroke-width="3" opacity="0.6"/>`; }
    else if (k < 0.7) for (let i = 0; i < 140; i++) { const x = r() * 2000 + Math.sin(c.t + i) * 30, y = ((r() * 1200 + c.t * 120) % 1200) - 60; s += `<circle cx="${x}" cy="${y}" r="${3 + r() * 4}" fill="#FFFFFF" opacity="0.85"/>`; }
    else for (let i = 0; i < 70; i++) { const x = (r() * 2000 + c.t * 60) % 2000, y = ((r() * 1200 + c.t * 160) % 1200) - 60; s += `<path d="M${x} ${y} q 8 -10 16 0 q -8 10 -16 0Z" fill="${[PAL.mustard, PAL.coral, '#C9862E'][i % 3]}" opacity="0.9" transform="rotate(${(c.t * 90 + i * 40) % 360},${x + 8},${y})"/>`; }
    const tint = k < 0.36 ? ['#3A5A8A', 0.25] : k < 0.7 ? ['#E6F0FF', 0.28] : ['#FFB34A', 0.18];
    return `<rect x="0" y="0" width="1920" height="1080" fill="${tint[0]}" opacity="${tint[1]}"/>` + s + txt(1840, 1020, k < 0.36 ? 'MONSOON' : k < 0.7 ? 'WINTER' : 'HARVEST', 34, PAL.cream, { anchor: 'end', ls: 6, stroke: PAL.ink, sw: 8 }); },
};
