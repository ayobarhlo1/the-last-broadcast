// Thumbnail template: the series "hero" recipe (references/series/thumbnails.md). Change only the topic layer.
// Thumbnail for No. 01 — THE CHOSEN STYLE ("hero"). tools/thumb.js renders every entry of THUMBS at 1280×720.
// Helpers (W2, rich, doomSky, alertScreen, sweatSet, countdownBadge…) live in engine/thumbkit.js.
// The style is documented in references/thumbnails.md. New episodes copy this file and change only the topic layer.
/* ---------- the world: YOU panics in front, VALE points at the glowing topic object ---------- */
function heroWorld(t) {
  let w = sky({ t, crack: 1, dawn: 0.25, stars: 0.6, noMoon: true }) + streetNear({ t, lit: 0.9 });
  w += alertScreen(1420, 250, 440, 300);
  w += `<ellipse cx="1640" cy="760" rx="520" ry="120" fill="url(#redPool)"/>`;
  w += crowd([[230, 800, 0.85, 2, { expression: 'terrified', pose: 'runA', walk: 1, t, look: [-1, 0] }], [1780, 820, 0.85, 5, { expression: 'terrified', pose: 'handsOnHead', t, look: [0, -0.9] }], [960, 790, 0.8, 6, { expression: 'shocked', pose: 'runB', walk: 2, t, look: [1, 0] }]], { far: true });
  w += meteor(560, 300, 420) + meteor(1180, 150, 300, 58) + meteor(300, 90, 200, 66);
  w += place(1210, 990, 1.55, VALE({ expression: 'terrified', pose: 'pointing', look: [-0.7, -0.8], t: 1.1, marker: false, rimLightColor: PAL.rimCyan, rimSide: -1 }), true);
  w += place(520, 1700, 3.5, YOU({ expression: 'terrified', pose: 'handsOnHead', look: [0.55, -0.75], t: 0.42, rimLightColor: PAL.rimRed, marker: false }));
  w += doomSky() + embers(26);
  return w;
}
const THUMBS = {
  'thumbnail': () => {
    let s = cam(heroWorld(1.3), { x: 960, y: 540, z: 1 });
    s += sweatSet([[965, 415, 1.58], [1015, 585, 1.05], [105, 420, 1.28]]);
    s += rich(70, 150, [["IT'S ACTUALLY", '#FFFFFF']], 112, { anchor: 'start', rot: -4, sw: 24 }) + rich(90, 280, [['HAPPENING...', '#FFD23F']], 136, { anchor: 'start', rot: -4, sw: 26 });
    s += countdownBadge(1300, 110, '9 HRS LEFT');
    return W2(s);
  },
};
