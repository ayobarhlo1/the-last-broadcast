# Project assets (loaded into every layer render, in file-name order)

- `environments/*.js` — new environments registered as depth layers: `ENV.myPlace = { depths:{…}, ground:'mid', layers:{ sky: o => svg, … } }`.
  Every new environment needs: a light source, a glow, ≥3 depth layers (background / midground / foreground), and art that
  extends past the frame (x −900…2820, y −700…1780). Build it from the kits (skyLit, townSilhouette, grassFG, bokeh, lightPool…).
- `props/*.js` — props as pure functions `myProp(x, y, s, o) → svg`, in the palette, 5–6 px ink outline.
- `performances/*.js` — reusable character performances: `const PERF = { valeForecast: c => place(…VALE({…})) }`.
  A performance used in more than one shot belongs here, not in a scene's layers.js.

Anything reusable beyond this episode is proposed for the skill library (engine/2d) after the episode ships.
