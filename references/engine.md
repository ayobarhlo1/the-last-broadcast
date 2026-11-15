# Engine reference

Load order (`engine/index.html`): `rig.js`, `rig-cast.js`, `core.js`, `sets.js`, `timeline.js` (generated), `film.js` (the episode), `player.js`.

Everything is a pure function of time that returns an SVG string. Frame `f` gives `t = f / fps`. Never use randomness without a seed (`rng(seed)`).

## Characters (`rig.js`, `rig-cast.js`)

```js
place(x, y, scale, YOU({ expression, pose, look:[x,y], blink, t, rimLightColor, rimSide, marker:{...} | false, style:{...} }))
VALE({...}) HALE({...}) PIP({...bounce: 0..1}) GUST({ expression, angle, flutter, look, t, rimLightColor })
```
- **(x, y):** the ground point. Characters are about 340 units tall at scale 1. Use 1.3–1.6 for full figures and 2–2.4 for close-ups.
- **`expression`:** `neutral | happy | smug | sad | shocked | panicked`. Presets live in `FACE`, and you can add new ones there.
- **`pose`:** a preset name, or an object such as `{ head:[dx,dy,deg], L:[shoulder, elbow, wrist, hand, handAngle], R:[…], legs }`. Hands: `open | rest | point | fist | clutch | hip | pocket`.
- **`look`:** pupil direction, from -1 to 1 on each axis. `blink`: 0 to 1; use `blinkAt(t, seed)` from the film.
- **`marker`:** `{ state:'calm'|'alert'|'panic', icon, color, label, labelColor, t }`. Pass `false` to hide it. Vale and Gust normally have none.
- **`t`:** drives breathing, the marker bob and pulse, panic jitter, Pip's auto-bounce and Gust's flutter. Freeze time by passing a constant.
- **New pose:** add it to `YOU_POSES` / `VALE_POSES` / `HALE_POSES` / `PIP_POSES` as joint coordinates. Check it in a still.

## Motion and emotion helpers (v2)

| Function | Purpose |
|---|---|
| `emotion(keys, lt)` | `[[t,'sad'],[t2,'crying']]` → `{expression, blink}`. Spread it into the character props. The film's shortcut is `E(c, keys)`. |
| `gesture(POSES, keys, lt, blend)` | Keyframed pose with joint-by-joint blending (`YOU_POSES`, `VALE_POSES`, `HALE_POSES`, `PIP_POSES`). |
| `take(lt, t0, amt)` | Squash-and-stretch reaction. Pass it as `squash:`. |
| `walk: phase` | Leg swing on YOU, VALE, HALE and PIP. Advance it with time (`c.lt*7`). |
| `seed:` | De-syncs the idle sway between characters. `energy:` scales it. |
| `camK(keys, lt, extra)` | Keyframed camera: `{t,x,y,z,rot,e}`. |
| `layers(far, near, cam, depth)` | Parallax. The film helpers `street(c, cam, setOpts, chars)` and `roof(...)` wrap it. |
| `lightSweep(lt)`, `underline(x,y,w,lt)`, `dust(t)`, `flash(lt)` | Motion-graphics accents. |
| `globalCam` / `autoTrans` (in `player.js`) | Automatic: intro push, keyword punch, SLAM shake, drift, rotating transitions. Opt out with `noIntro`, `transType`, `noDust`. |

## Core (`core.js`)

| Function | Purpose |
|---|---|
| `cam(svg, {x,y,z,rot,shake,t})` | Frame world point x,y at zoom z. `shake` in px. |
| `push(c, z0, z1)` | Eased zoom across the shot. |
| `seg(t,a,b)`, `ease.*`, `lerp`, `lerpColor`, `rng` | Timing and maths. |
| `hudBug(no, storm)`, `hudLive(clock, t, storm)`, `hudHour(label, sub, lt)` | HUD. |
| `strip({lt, label, from, to, flipAt, days, daysTo, storm, tag, fromColor, toColor})` | Forecast strip with split-flap. |
| `rippleIn(lt,{color})`, `flash(lt)`, `dip(lt,d,in,out)` | Transitions (return them from `trans`). |
| `T(x,y,text,size,color,{anchor,weight,ls,mono,glow,stroke,op})` | Text. |
| `wxIcon(type,x,y,s)` | Icons: `sun | cloud | crack | blank | q | clock`. |

## Sets and cards (`sets.js`)

| Function | Purpose |
|---|---|
| `setStudio({storm, t, screen:'sunny'\|'signal'\|'static', screenInner})` | Vale's studio. Put Vale at (1250, 900) ×1.55 and Gust at (1830, 790) ×1.35. |
| `setStreet({t, crack:0..1, dawn:0..1, lit, chairs})` | The neighbourhood under the sky. The crack draws on as `crack` goes 0→1. |
| `setRooftop({t, crack, dawn})` | The finale roof with city lights and string lights. |
| `setShop({t, empty})` | Supermarket. |
| `setPinMap({t, reveal, n, colorFn})` | World map that fills with pins: the stat shot. |
| `sky(o)`, `houses(y, col, lit)`, `worldMap(...)` | Building blocks for new sets. |
| `cardChapter({lt, hour, title, clock})` | Chapter card with the 9-dot progress row. |
| `cardTitle({lt, lines, no})` | Episode title card. |
| `cardFact({lt, big, bigY, bigSize, bigColor, lines, source, bgInner})` | FIELD REPORT card. `big` can be a function of `lt` for count-ups. |
| `phoneProp(x,y,s,{lt, state:'alert'\|'sending'\|'call', battery, bars, clock})` | Phone close-up. |
| `chairProp`, `bubble(x,y,text,{lt,size,tail})` | Props. |

**New topic set:** write a function in `sets.js` that takes `({t, storm})` and draws a 1920×1080 world (extend backgrounds past the frame, e.g. `x=-600 width=3120`, so camera moves never show black). Reuse `sky()` and `houses()`, and stick to the palette.

## Shots (`film.js`)

```js
{ from:'L04', to:'L05', pad:0, cutSfx:'whoosh'|false, sfx:[[localT,'riser',gain]],
  draw: c => cam(world, {...}) + overlays,   // c.t, c.lt, c.d, c.p, c.at('L05'), c.line('L05').end
  hud:  c => hud(c, { clock:'06:13', hour:'HOUR 01', sub:'THE ALERT' }),
  trans: c => rippleIn(c.lt), captionY: 850, noCaptions: false }
```
- A shot runs from its `from` line's start to the next shot's start. The last shot adds `pad` seconds for the end card.
- `MOODS = [{ at:'L03', mood:'tense', gain:1 }, …]` sets the score: `sunny | tense | hopeful | silence`.
- Anchor every beat to the lines (`c.at`, `c.line`). Hard-coded seconds break when the real voice arrives.

## Thumbnail kit (`engine/thumbkit.js`)

Loaded only by `tools/thumb.js`, after the engine: `W2`, `rich`, `doomSky`, `meteor`, `embers`, `alertScreen`, `sweatSet`, `countdownBadge`. Usage and the hero layout are in `references/thumbnails.md`.

## Premium atmosphere kit (`engine/sets.js`, v6)

| Helper | What it draws |
|---|---|
| `clouds(t, {y, n, seed, lit, op, spread, speed})` | soft drifting cloud banks; `lit` = crack under-light |
| `crackRays(t, vis)` | light shafts falling from the crack |
| `horizonHaze(y, h, vis)` | warm glow band at the horizon |
| `bokeh(t, n, seed, {op, max})` | out-of-focus light motes drifting up |
| `flareStreak(x, y, w, op)` | anamorphic lens flare |
| `townSilhouette(y, col, rim, seed, scale)` | distant skyline with lit windows and a coral rim |
| `grassFG(y, col, seed)` | dark foreground grass for depth |
| `sunburst(cx, cy, t, n, op)` | slow rotating light rays behind a title |

New gradients in `DEFS`: `cloudG`, `cloudLitG`, `horizonG`, `rayG`, `bokehG`, `nebA/B/C`, `flareG`, `hillG`, `wallG`, `winG`, `sphereShade`, `atmoG`. `popWords(..., {depth})` sets the extrusion depth.
