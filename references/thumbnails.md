# Thumbnails

Everything is drawn with the rig: no AI images, no stock. Each episode has an `episodes/<ep>/thumb.js` with a `THUMBS` object (name → function returning SVG). `node SKILL/tools/thumb.js SKILL/episodes/<ep>` renders every entry to `<name>.png` at 1280×720. Shared helpers live in `engine/thumbkit.js`.

Reference: `episodes/001-world-ends/thumb.js`. The chosen episode 01 thumbnail is `thumb-5-hero-happening` (also in `examples/001-thumbnail.png`).

## The hero formula (use this as the main thumbnail)

This won for episode 01. It borrows the high-click techniques of the top channels in the niche (IFNation, Gus Maybe): two characters reacting, a line of dialogue from the middle of the scene, and lighting that pulls you in.

1. **Two-character emotional contrast**
   - **YOU in the foreground,** large (scale about 3.5, cropped at the chest), with the biggest emotion on the scale:
     - `terrified` (wide eyes, pinprick pupils)
     - `handsOnHead`, gripping the beanie
     - a red rim light (`PAL.rimRed`)
   - **VALE in the mid-ground** (scale about 1.5, full body):
     - reacting differently, e.g. pointing at the topic object with `pointing`, `flip=true` to point right
     - looking up in shock
     - a cyan rim light (`PAL.rimCyan`, `rimSide:-1`)
2. **Dialogue caption, not the title**
   - Use `rich()` in white plus yellow `#FFD23F`, with a heavy ink stroke, tilted -4° to -5°, top left.
   - Write it as something a character would say mid-scene: "IT'S ACTUALLY HAPPENING..", "9 HOURS LEFT?!".
   - It must never repeat the video title.
   - Keep it to 2–4 words over at most two lines.
3. **Immersive environment**
   - Use the real street (or the topic's set), lit by the topic's light.
   - For a catastrophe, `doomSky()` (orange-red glow from above), `meteor()` and `embers()`.
   - Use far-layer `crowd()` extras reacting in the background.
   - Never a flat dark background.
4. **Topic object:** one glowing focal prop the mid-ground character reacts to. For example, `alertScreen(x,y,w,h,{title,ticker})`, a frozen clock or a date tag.
5. **Retention anchors, top right:** `countdownBadge(x, y, label)`, the pulsing panic pin plus a big red pill ("9 HRS LEFT", or a clock such as "08:59:59").
6. **Panic sweat drops** (`sweatSet`). These are allowed in thumbnails only.
   - 2–3 drops at scale 1.0–1.6.
   - They float beside the head and hands and never overlap fingers or the face.

**Layout rule:** caption top left, badge top right, YOU bottom left (about 55% of the frame), the mid-ground character and topic object on the right. Nothing important in the bottom-right corner, where YouTube puts the duration stamp.

## Test variants (always make two)

| Variant | Use for | Ep 01 file |
|---|---|---|
| Same hero, second caption + clock badge | the cleanest A/B test (only the text changes) | `thumb-6-hero-9hours` |
| Big face + 2 words ("TODAY. / THE END?") | a simpler, bolder backup | `thumb-A-face` |
| Bright reaction: YOU + Pip, saturated sunset, speech bubble | Gus Maybe style, bright and comedic | `thumb-2-bright-reaction` |
| Neon dialogue: dark night, neon streak, lowercase line | IFNation style | `thumb-1-neon-dialogue` |
| HOUR 1 → HOUR 9 split with "YOU" arrows | before/after story | `thumb-3-hour1-hour9` |
| Curiosity split: clear left, blurred right with "?" | mystery | `thumb-4-curiosity-split` |

Weaker for this channel: the studio-only Vale thumbnail (`thumb-C-forecast`). It's dim, looks like a studio, and Vale is not the viewer's stand-in.

Upload the hero as the main thumbnail and add two variants to YouTube Studio's **Test & Compare**.

## Checklist (view every PNG before sending)

- Readable on a phone: squint at it, or view it at 320 px wide.
- No text touching a pin, badge, hand or face, and no prop text hidden behind a character.
- YOU's face is the biggest thing in the frame, and the emotion reads instantly.
- Warm and bright enough to stand out next to the niche's dark thumbnails.
- Deliver as download cards (display "attach") and copy them into `/home/user`.
