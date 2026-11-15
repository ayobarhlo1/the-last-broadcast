---
name: the-last-broadcast
description: Make "The Last Broadcast" episodes — long-form 16:9 "What if…" animated videos (5–7 min) where Vale, the calm host of a tiny weather station, forecasts a world that has just changed, and YOU (coral beanie), Mr. Hale, Pip and Gust the windsock live through it. Rendered entirely in code (SVG rig + Chromium + ffmpeg) with a synthesised score and SFX, kinetic captions, cited fact cards and an ElevenLabs-ready voiceover script. Use whenever the user asks for a new Last Broadcast episode or any "What if…" topic in this style, wants a script / voiceover sheet / storyboard / re-render / fix of an episode, wants to re-time an episode to their ElevenLabs voice files, or wants titles and thumbnails for one — even if they only name a topic.
---

# The Last Broadcast

Every episode is **a broadcast from a world where the "what if" is true**. The format never changes. Only the topic layer does:

- the forecast strip ("TODAY · 100% CHANCE OF: ENDING / SILENCE / FROZEN / THOUGHTS")
- the icon in the marker floating above everyone's head
- the sets, props and colour mood for that topic

The cast is permanent and never redesigned per topic: Vale, YOU, Mr. Hale, Pip and Gust. That consistency is the brand.

Paths below are relative to this skill's folder (call it `SKILL`).

## Step 1 — Work out what was asked

| Request | Do |
|---|---|
| New episode from a topic | Steps 2–7 |
| Script / voiceover sheet only | Steps 2–3, then `build.py --vo-sheet`, deliver `VOICEOVER_ELEVENLABS.md` |
| "Here are my ElevenLabs files" | Put them in `episodes/<ep>/voice/` as `L01.mp3`…, then Step 6 (everything re-times itself) |
| Fix / re-render a shot | Edit `film.js`, check stills, render that range with `--from/--to`, then the full render |
| Titles / thumbnails | `references/packaging.md` and `references/thumbnails.md` (render with `tools/thumb.js`) |
| Ideas | `references/topic-bank.md`. Give 5 numbered ideas, each with its forecast word and marker icon |

## Step 2 — Read before writing anything

1. `references/style-bible.md`: the look, the cast and the rules that never bend.
2. `references/episode-formula.md`: the beat structure, timing and script markup.
3. `references/engine.md`: the rig, sets, cards, HUD and shot API. Reuse it; don't redraw it.
4. `references/production.md`: build commands, the ElevenLabs workflow and the QA checklist.

## Step 3 — Write the script (`episodes/<ep>/script.json`)

- Scaffold it: `python3 SKILL/tools/new_episode.py NNN-slug "Title"` creates `episodes/NNN-slug/` with a beat-sheet `script.json` and the reference `film.js` to adapt.
- Follow the beat sheet in `episode-formula.md`. Episodes run **5–7 minutes**: about 50–60 lines (~850–1,050 words) including the `H#` chapter calls, across 8–9 chapters.
- Every fact on screen needs a real, citable source. Check it; never invent statistics. If unsure, phrase it softer or drop it.
- Mark keywords `*like this*` (coral caption) and, at most twice per episode, a SLAM word `^LIKE THIS^` (full-screen hit).
- Give every line a short ElevenLabs `direction`.

## Step 4 — Plan shots before code

Write a shot table first: line range, set, cast and poses, camera move, marker state, SFX. Aim for a new shot every 3–6 s. Each chapter card is its own shot. Include:

- the wide studio open
- at least two fact cards
- one crowd or map stat shot
- the YOU close-up emotional beat
- the wide finale
- the studio sign-off and the next-episode tease

## Step 5 — Build `film.js`

Start from the previous episode's `film.js` (`episodes/001-world-ends/film.js` is the reference). Keep its helpers (`hud`, `chapter`, `extra`, `blinkAt`) and the `MOODS` list. Shot timing must come from `c.at('Lxx')` and `c.line('Lxx')`, never hard-coded seconds, so the film re-times when the voice arrives.

Check stills at the busiest moments, and look at them:
```
python3 SKILL/tools/build.py SKILL/episodes/<ep> --stills 3,12.5,40,…
```
Stills land in `episodes/<ep>/build/still_*.png`. Two rounds of fixes is normal: look for captions colliding with the strip, characters cut by the frame, a marker overlapping a label, and black edges on camera moves.

## Step 6 — Render

```
python3 SKILL/tools/build.py SKILL/episodes/<ep>
```
This renders frames on 4 parallel Chromium pages, synthesises the score and SFX, lays in the voice clips, ducks the music under the voice, normalises to -14 LUFS, and writes `episodes/<ep>/<no>-<slug>.mp4`. A 6-minute episode takes about 25–40 minutes on 4 cores. Run it in the background and keep working.

Without voice files the timing is a natural ~150 wpm estimate, which makes a captioned animatic. With `voice/L01.mp3`… each line lasts exactly as long as its clip.

## Step 7 — Deliver

Render thumbnails (`node SKILL/tools/thumb.js SKILL/episodes/<ep>`, following `references/thumbnails.md`), always including a hero thumbnail plus two test variants. Send the MP4, the thumbnails and `VOICEOVER_ELEVENLABS.md`. Add titles and thumbnail ideas from `packaging.md` if they were asked for. Say plainly what is scratch timing and what is final.

## The reference episode

`examples/001-what-if-the-world-ended-today.mp4` is the finished episode 01 (5:54, 1080p) and `examples/001-thumbnail.png` its chosen thumbnail. Watch it before starting a new episode: it sets the bar for pacing, camera, music and full-body framing. Its source is `episodes/001-world-ends/`.

## Rules that never bend

- Same five characters, same palette (`PAL` in `engine/rig.js`), same HUD, every episode.
- YOU always wears the coral beanie and has the coral marker. Vale always narrates. Gust always points at the wrong danger.
- Calm narrator, chaotic world. Vale never shouts. Escalation comes from the picture, SFX and SLAM words.
- Cite every number on screen (`SOURCE · …` line on the fact card).
- The ending answers the "what if" with one image, then flips the strip to tease the next episode.
- No AI image or video generation. Everything is drawn in code, so it renders the same every time.
