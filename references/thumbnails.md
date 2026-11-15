# Thumbnail style: "the hero"

Every episode uses this one thumbnail style, the one chosen for episode 01. Only the topic layer changes:
- the caption
- the glowing topic object
- the badge label
- the light colour

Everything is drawn with the rig; no AI images, no stock.

- **Source:** `episodes/<ep>/thumb.js`, a `THUMBS` object with one entry, `thumbnail`.
- **Render:** `node SKILL/tools/thumb.js SKILL/episodes/<ep>` writes `episodes/<ep>/thumbnail.png` at 1280×720.
- **Helpers:** `engine/thumbkit.js`.
- **Reference:** `episodes/001-world-ends/thumb.js`. The final image is `examples/001-thumbnail.png`.
- **New episodes:** `tools/new_episode.py` copies the reference `thumb.js`. Adapt it; don't redesign it.

## The recipe

1. **Two-character emotional contrast**
   - **YOU in the foreground,** bottom left, about 55% of the frame:
     - scale about 3.5, cropped at the chest, `place(520, 1700, 3.5, YOU(...))`
     - the biggest emotion on the scale: `terrified` (wide eyes, pinprick pupils)
     - `handsOnHead`, gripping the beanie
     - a red rim light (`PAL.rimRed`)
   - **VALE in the mid-ground,** right side, full body at scale about 1.5:
     - a different reaction: `terrified` and `pointing` (`flip=true`, so she points right) at the topic object
     - eyes up (`look: [-0.7, -0.8]`)
     - a cyan rim light (`PAL.rimCyan`, `rimSide: -1`)
2. **Dialogue caption, top left**
   - Use `rich()`: the first line white, the second yellow `#FFD23F`, with a heavy ink stroke, tilted -4°.
   - Write it as a line someone says in the middle of the moment: "IT'S ACTUALLY HAPPENING...".
   - Keep it to 2–4 words over at most two lines, and never repeat the video title.
3. **Immersive lit environment**
   - Use the street, or the topic's set, lit by the topic's light. Never a flat dark background.
   - For a catastrophe, `doomSky()` (orange-red glow from above), 2–3 `meteor()` and `embers(26)`.
   - Add 2–3 far-layer `crowd()` extras reacting in the background.
4. **One glowing topic object** behind and to the right, the thing Vale points at.
   - Episode 01 uses `alertScreen(1420, 250, 440, 300, {title, ticker})`.
   - Other topics might use a frozen clock, a giant date tag or a thought bubble.
   - Keep its text clear of Vale's hand.
5. **Retention anchor, top right:** `countdownBadge(1300, 110, label)`, the pulsing panic pin plus a big red pill, e.g. "9 HRS LEFT".
6. **Panic sweat drops** (`sweatSet`). These are allowed in the thumbnail only, never in the film.
   - Use 3 drops at scale 1.0–1.6.
   - They float beside YOU's head and hands and never overlap fingers, face or sleeve.

**Keep clear:** the bottom-right corner (YouTube's duration stamp). No text touching a pin, badge, hand or face.

## Checklist (view the PNG before sending)

- Readable at phone size (view it at 320 px wide): YOU's face and the caption read instantly.
- Nothing overlaps: caption and badge, Vale's hand and the screen text, drops and fingers.
- Warm and bright enough to stand out next to the niche's dark thumbnails.
- Copy it to `/home/user` and send it as a download card (display "attach").
- **Optional A/B test:** same image, second caption only (e.g. "9 HOURS LEFT?!" with a clock badge), in YouTube Studio's Test & Compare.
