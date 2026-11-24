# Audio

- `voice/` — ElevenLabs clips, one per script line, named by ID (`L01.mp3`, `H1.mp3` …), or long takes in `voice/raw/` split with `tools/split_voice.py`.
- The score (moods) and SFX are synthesised by the studio (`tools/audio.py`); their cues live in `project.json → moods` and each shot's `sfx`.
- Mixes are written to `renders/<tier>/audio/` (cache).
