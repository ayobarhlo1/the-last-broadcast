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

## Character rig rules

- **Expressions:** `neutral`, `happy`, `smug`, `sad`, `shocked`, `panicked`. The lower eyelid line appears only on `smug`, `sad` and `panicked`, so the start of an episode stays fresh.
- **Poses:**
  - YOU: `idle` (hands in pocket), `pointing`, `handsOnHead`, `phone`, `shrug`
  - VALE: `idle`, `pointing`, `handsOnHead`
  - MR. HALE: `idle`, `pointing` (shaky), `handsOnHead`, `carry`, `wave`
  - PIP: `idle`, `pointing`, `handsOnHead`, `wave`
- Hands on the head grip the sides or top. They never cover the eyes.
- **Rim light** is on for night, storm and crack shots (`RIM` coral-orange, or rimCyan/rimRed for shock and panic) and off in the bright studio.
- **Markers** float above every human:
  - `calm`: the default
  - `alert`: orange, "!", pulsing
  - `panic`: red glow, hazard, crack, jitter

  The topic icon goes in the marker: `crack`, `q`, `heart`, `clock`, `bubble`, `dot`, `bang`, `hazard`.

## HUD (on screen every shot)

- **Top left:** `THE LAST BROADCAST · No. NN` bug. Under it, the coral hour pill `HOUR 02 · THE STREETS` once chapters begin.
- **Top right:** a blinking `● LIVE 06:13` story clock that advances with the story.
- **Bottom (studio shots):** the forecast strip. TODAY tag, label, split-flap word, and a 5-day row of icons that mutate.

## Typography

- Inter / Inter Display, weight 800–900, letter-spacing 2–8 for labels. DejaVu Sans Mono for clocks and the split-flap.
- **Captions:**
  - 1–3 words, ALL CAPS, bottom centre, cream with an ink stroke, `*keywords*` in coral, pop-in scale.
  - In studio shots set `captionY: 850` so captions sit above the strip.
  - **SLAM words** (`^WORD^`): full-screen coral, glowing, slight rotation, with an automatic slam SFX. At most two per episode.

## Camera grammar

- Treat each set as one world and reshoot it: wide → medium → close.
- Slow push-ins (`push(c, z0, z1)`) on almost every shot.
- Crane down from the sky on reveal shots, punch in on a reaction, and pull back for the finale.
- Handheld `shake` only when the world is unstable (crack forming, panic).
- **Transitions:**
  - Contour ripple (`rippleIn`) is the signature transition.
  - Chapter cards between hours.
  - Dip to black only before the emotional turn.

## Sound

- **Score:** synthesised moods set in `MOODS`.
  - `sunny`: plucky major arpeggio, used for the cold open.
  - `silence`: a beat of nothing before a turn.
  - `tense`: drone, wind and heartbeat pulse.
  - `hopeful`: warm pad chords.
- **SFX:** `whoosh` (auto on cuts), `slam` (auto on SLAM words), `flap`, `alert`, `glitch`, `static`, `tick`, `pop`, `chime`, `riser`, `heartbeat`, `crowd`, `ring`.
- The voice sits on top. Music ducks automatically, and the final mix is normalised to -14 LUFS.

## Never

- Redesign a character for a topic, or add a new main character without the user's approval.
- Use AI-generated images, stock footage or copyrighted music.
- Show a statistic without a source line.
- Let Vale shout, or let captions run longer than 3 words.
