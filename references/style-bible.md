# Style bible

## The idea in one line

A calm local weather presenter keeps broadcasting while the impossible happens. Every episode is a forecast for a world that just changed.

## Palette (`PAL` in `engine/rig.js`)

| Token | Hex | Use |
|---|---|---|
| ink | `#17152E` | all outlines (5–6 px at 1×), text stroke |
| cream | `#F3E9D2` | captions, YOU's hoodie, the public's markers |
| coral | `#FF5A4F` | YOU's beanie and marker, Vale's blazer, keywords, alerts |
| mustard | `#F2B705` | big numbers, sunny icons, lamp light, Mr. Hale's cardigan |
| teal | `#0FA3A3` | calm studio accents, contour transitions, Pip |
| indigo | `#27245C` | HUD pills, strip |
| deep | `#141236` | night backgrounds, cards |
| rimCyan / rimRed | `#5FF3FF` / `#FF3B30` | rim light for shock / panic |
| alert | `#FF9F1C` | alert-state markers |

**Colour arc per episode:** the bright sunny studio (teal and cream) slides into storm indigo with coral alerts as the premise lands. Use `storm` 0→1 on sets and the HUD. The finale can warm back up (mustard string lights, dawn tones).

## Cast (permanent)

| Character | Silhouette | Role | Signature |
|---|---|---|---|
| **VALE** | tall, sharp padded blazer shoulders, angular bob | host and narrator, always in the studio | coral blazer, yellow lapel mic, never panics on air |
| **YOU** | oversized slouchy cream hoodie, tilted coral beanie, chunky sneakers | the viewer, living the "what if" | coral marker labelled YOU |
| **MR. HALE** | hunched back, head low and forward, big round glasses | the neighbour; kindness and old-man comedy | mustard cardigan, bushy grey brows, moustache |
| **PIP** | small, big head, two buns, freckles | the kid; asks the honest question | teal hoodie, built-in hop |
| **GUST** | windsock on a pole with a face | running gag | always points at the wrong danger |

Extras: `extra(style, props)` in `film.js` reuses YOU's rig with different hoodie, beanie and skin colours. Never give an extra a coral beanie.

## Character rig rules (v2: emotional dial)

- **Expressions, from calm to extreme:**
  - Calm and positive: `neutral`, `happy`, `smug`, `determined`, `joyful` (closed ^^ eyes, big open grin, blush), `awe` (huge pupils with a star glint), `tearsHappy` (moved: glossy eyes and a small smile).
  - Negative: `sad`, `heartbroken` (glossy eyes, frown), `crying` (glossy eyes, wailing mouth), `shocked`, `terrified` (pinprick pupils, wailing mouth, body shake), `angry` (grimace, slight shake).
- **Every emotional beat changes expression on the line it belongs to:** `...E(c, [[0,'sad'], [c.at('L41'),'crying'], [c.at('L41')+1.3,'tearsHappy']])`. `emotion()` adds a blink across each change, so the switch never pops.
- **Reactions get a squash-and-stretch take:** `squash: take(c.lt, t0, amount)`.
- **Nobody stands still.** `alive()` adds sway and breathing to every character automatically. `terrified` and `angry` add a body shake.
- **Gestures blend between poses:** `pose: gesture(YOU_POSES, [[0,'idle'], [1.3,'handsOnHead']], c.lt)`. Arms interpolate joint by joint.
- **Walk cycle:** `walk: c.lt * 7`. Mr. Hale dances using `walk` plus a hop.
- **Poses:**
  - YOU: `idle`, `pointing`, `handsOnHead`, `phone`, `shrug`
  - VALE: `idle`, `pointing`, `present`, `explain`, `handsOnHead`
  - MR. HALE: `idle`, `pointing`, `handsOnHead`, `carry`, `wave`
  - PIP: `idle`, `pointing`, `handsOnHead`, `wave`
- Hands on the head grip the sides or top. They never cover the eyes.
- **Rim light** is on for night, storm and crack shots (`RIM`, or rimRed for panic) and off in the bright studio.
- **Markers:**
  - `calm`: the default
  - `alert`: orange, "!", pulsing
  - `panic`: red glow, hazard, crack, jitter

  The topic icon goes in the marker. Hide the marker when a big on-screen graphic (a countdown, say) needs the space.

## HUD (on screen every shot)

- **Top left:** `THE LAST BROADCAST · No. NN` bug. Under it, the coral hour pill `HOUR 02 · THE STREETS` once chapters begin.
- **Top right:** a blinking `● LIVE 06:13` story clock that advances with the story.
- **Bottom (studio shots):** the forecast strip. TODAY tag, label, split-flap word, and a 5-day row of icons that mutate.

## Typography

- **Titles and graphics:** Inter / Inter Display 800–900. Clocks and split-flaps use DejaVu Sans Mono.
- **Subtitles (`SUB` in `core.js`):**
  - **Nunito 900** (bundled in `engine/fonts`, OFL licence), 46 px, sentence case, 2–4 words per chunk.
  - Warm cream `#FFF4DC` on a soft ink pill.
  - **Karaoke highlight:** the word being spoken turns mustard `#FFC93C`, and `*keywords*` show in coral `#FF7A6B`.
  - In studio shots set `captionY: 862` so subtitles sit above the strip.
- **SLAM words** (`^WORD^`): Nunito 900, full-screen coral with a glow, slight rotation, plus an automatic camera punch, shake and slam SFX. At most two per episode.

## Camera grammar (v2: always moving)

- **Keyframe every shot:** `camK([{t:0, x, y, z}, {t: c.at('L09'), z:1.4, e:'snap'}, …], c.lt)`. Eases: `inOut`, `out`, `back` and `snap` (a fast punch).
- **Moves to use:**
  - Push in on emotion, pull out on reveals.
  - Crane down from the sky.
  - Pan across to follow a gag.
  - Snap-zoom on a reaction.
- **Parallax:** use the `street()` / `roof()` helpers, or `layers(far, near, cam, depth)`, so the sky moves less than the characters.
- **Applied automatically by the player (`globalCam`):**
  - an intro push on every cut,
  - a small punch-in when a `*keyword*` is spoken,
  - a big punch and shake on SLAM words,
  - slow handheld drift.
- **Transitions are automatic, rotating** whip, zoom-through, reverse whip and flash. Override one with `transType` or `trans`. `rippleIn` and `dip` are for special moments.
- **Motion graphics:** `lightSweep`, `underline` bars on fact cards, count-up numbers, floating dust everywhere, confetti and music notes for joy, glitch bars and flashes for shocks.

## Hook (first 15 seconds)

**Frame 1 is already in motion.** A character is moving the moment the video starts. In episode 01, YOU walks in on the phone while the camera tracks, Pip runs in, Mr. Hale waves and neighbours cross the street. Never open on a static pose or empty set. On the event word everyone stops dead, the camera snap-zooms and the expressions flip.

Open on the most dramatic moment, never on the calm setup:
1. The world-changing event with the deadline (a countdown clock).
2. A silent 3–4 s flash-forward montage of the day's biggest beats, each stamped (`HOUR 02`, `HOUR 07`…).
3. "◀◀ REWIND" to "ONE MINUTE EARLIER".
4. Only then the calm forecast.

A `{"id":"M1","silent":4.2}` line in `script.json` makes a music- and SFX-only beat with no voice and no captions.

## Sound (cinematic, restrained)

- **Score moods** (`MOODS` in `film.js`):
  - `tense`: low drone and wind, very quiet.
  - `sunny`: soft plucks for light moments.
  - `hopeful`: warm pads.
  - `piano`: a melancholy solo piano in A minor (Am–F–Dm–E, broken chords, a sparse melody, hall reverb).
  - `silence`: nothing.
- **The piano starts under frame 1 at a softer level** (`gain 0.75` versus about 1.2 elsewhere), then comes in at full level after the rewind (0:17).
- **Piano is otherwise only for the emotional chapters** (the fear beat, the call, the elder's lesson, the finale and the sign-off). Never under comedy or facts.
- **SFX palette** (`tools/audio.py`): `impact` (sub drop + thump), `braam` (trailer brass), `slam` (impact + braam, automatic on SLAM words), `whoosh`, `riser`, `tick`, `buzz` (phone), `ring` (soft ring-back), `heartbeat`, `tape` (rewind), `swell` (chapter cards), `glitch`, `static`.
- **Use few.** About 20–30 effects per 6-minute episode, only where something physically happens or a beat lands. No automatic whoosh on every cut (`cutSfx` is opt-in). No pops, chimes, beeps or crowd hiss. The old weak sounds are blocked in `audio.py`.
- **Levels:** music about 7 dB under the effects, effects under the voice, music ducks under the voice, and the final mix is normalised to -14 LUFS.

## Cinematic finish

- **Full 16:9 frame, no letterbox bars.** The `bars` switch in `player.js` is off by request.
- **Grade:** warm highlights and teal shadows (soft-light), gentle bloom, film grain, vignette.
- **Depth:** the far layer of `layers()` is softly blurred, and background extras use `crowd(..., {far:true})`.
- **No emoji-style tears, sweat drops or floating sparkles in the film.** Sadness is glossy eyes plus brows plus posture. Joy is closed eyes and a grin. (Exception: thumbnails may use small floating sweat drops for panic; see `thumbnails.md`.)

## Premium look (v6): no plain scenes

Every shot needs depth, light and atmosphere, never one flat shape on a gradient. The engine does most of this automatically:

- **`sky()`** draws layered cloud banks lit from below by the crack (`clouds`), a warm horizon haze (`horizonHaze`) and faint light shafts falling from the crack (`crackRays`). Pass `clouds:false` only for a deliberately empty sky.
- **Cards** (`cardBg`, used by the title, chapter and fact cards) have nebula colour, light motes (`bokeh`) and a glowing town skyline on the horizon (`townSilhouette`).
- **Display text** from `popWords` has a 3D extruded depth. The title card adds a slow sunburst and anamorphic lens flares (`flareStreak`).
- **Location sets** are built in layers: sky, distant lit town, hill (`hillG`), the hero object with lit windows and glows, then foreground grass (`grassFG`) and drifting `bokeh`. `setStation`, `cellTower`, `setObservatory`, `earthSpace` and `setPinMap` are the references.
- **When building a new set,** give it at least one light source (windows, a beacon, a sign, a beam), at least one glow, a foreground layer and a background layer. Use gradients rather than per-frame blur filters, which keeps renders fast.

## Framing: full bodies

The audience wants to see characters head to toe. `FB()` in the film (applied by `street()`, `roof()` and `SK()` for the studio) softens every zoom to 60% and keeps feet and head-top in frame. Push-ins still happen, just never closer than a full-length or near-full-length shot. Use a true face close-up only for a deliberate beat, and rarely.

## Skies, titles and cards

- **Skies:** `starfield()` (fine twinkling star dust, a few 4-point sparkle stars, a faint glow band) plus `moon()`. Streets add a tree-lined ridge, picket fences and a pavement for depth.
- **Display text** uses Nunito 900 (`T()` defaults to it), with gradient fills `url(#titleGrad)` (cream to gold), `url(#coralGrad)` and `url(#mustGrad)`.
- **Title card:** a starry deep-space background, a glowing crack accent, words popping in one by one (`popWords`), a gold underline and a "FORECAST No." pill.
- **Chapter cards:** a big ghosted hour number behind a coral gradient pill and a gradient title.
- **Hook rule:** frame 1 must already show the cast. Never open on text or empty sky.

## People

Whenever the narration covers more than our characters ("everyone", "the street", "people", "strangers", shops, parks, crowds), fill the scene with extras from `PEOPLE` via `crowd([[x, y, scale, poolIndex, props], …], {far:true})`.

- The pool mixes all four bodies (adults in hoodies with afro, short, bun or long hair; blazer-wearing women; elders; kids) in varied colours and skin tones.
- Extras never wear the coral beanie, and they have no markers unless the scene needs them.
- Give them their own emotions, gestures and walk cycles, and a `seed` so they don't sway in sync.

## Never

- Redesign a character for a topic, or add a new main character without the user's approval.
- Use AI-generated images, stock footage or copyrighted music.
- Show a statistic without a source line.
- Let Vale shout, or let captions run longer than 3 words.
