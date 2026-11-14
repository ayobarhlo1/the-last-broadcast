# The Last Broadcast

An original animated "What if…" series format, plus the Claude skill and code engine that produce it.

> A calm local weather presenter keeps broadcasting while the impossible happens. Every episode is a forecast for a world that just changed.

- **Cast:** Vale (host), YOU (coral beanie), Mr. Hale, Pip and Gust the windsock.
- **Look:** bold-outlined flat vector with cel shading, rim light and state markers above every head.
- **Pipeline:** a script with ElevenLabs line IDs → `film.js` shot list → SVG frames in Chromium → ffmpeg, with a synthesised score and SFX and the music ducked under the voice.
- **Cost:** $0 per episode. No AI images, no stock footage, no licensed music.

## Install as a Claude skill

Copy this folder to `~/.claude/skills/the-last-broadcast/` (Claude Code), or upload the zip as a skill in Claude. Then ask: *"Make a new Last Broadcast episode: What if time stopped for everyone except you."*

## Quick start (by hand)

```bash
npm i -g playwright && npx playwright install chromium
pip install numpy
python3 tools/build.py episodes/001-world-ends --vo-sheet   # ElevenLabs script
python3 tools/build.py episodes/001-world-ends              # render the episode
```
Put your ElevenLabs clips in `episodes/001-world-ends/voice/` (`L01.mp3`, `L02.mp3`, `H1.mp3`…) and run the build again. The whole film re-times to your voice.

## Layout

```
SKILL.md                 instructions Claude follows
references/              style bible, episode formula, engine API, production, packaging, topic bank, reference notes
engine/                  rig.js + rig-cast.js (characters), core.js (camera, HUD, captions, transitions), sets.js, player.js
tools/                   build.py (one command), render.js (parallel frames), audio.py (score + SFX + mix), new_episode.py
episodes/001-world-ends/ script.json, film.js, VOICEOVER_ELEVENLABS.md
assets/style-frames/     character rig sheets
```
