# Production

## Setup (once per machine)

You need:
- Node with Playwright and Chromium: `npm i -g playwright && npx playwright install chromium`
- Python 3 with numpy
- ffmpeg with libx264 and aac
- Fonts: Inter and Inter Display (from Google Fonts), plus DejaVu Sans Mono

## Commands

```
python3 tools/new_episode.py 002-time-stops "What If Time Stopped For Everyone Except You"
python3 tools/build.py episodes/002-time-stops --vo-sheet           # writes VOICEOVER_ELEVENLABS.md only
python3 tools/build.py episodes/002-time-stops --stills 3,12,40      # check frames → build/still_*.png
python3 tools/build.py episodes/002-time-stops --from 30 --to 45     # partial render while fixing
python3 tools/build.py episodes/002-time-stops                       # full render → NNN-slug.mp4
```
`--workers 6` adds parallel Chromium pages on bigger machines. A 6-minute episode is about 11,000 frames, roughly 25–40 minutes on 4 cores, so render it in the background.

## ElevenLabs workflow

1. `build.py --vo-sheet` writes `VOICEOVER_ELEVENLABS.md`: the voice settings, plus one row per line with its ID, text and delivery note.
2. In ElevenLabs, use the same Vale voice every episode. Generate **one clip per line** and download each one as `L01.mp3`, `L02.mp3`, `H1.mp3`…, exactly matching the IDs.
3. Put the clips in `episodes/<ep>/voice/` and run the full build again. Line lengths, shot cuts, captions, SFX and music changes all follow the real voice. The voice is placed at each line start and the music ducks under it.
4. If a single take is better as one long file, cut it into clips per line, using silence between lines, before step 3.

## QA checklist (check stills, then the final MP4)

- [ ] Captions never sit on the strip or over a face in a close-up (use `captionY`).
- [ ] No black edges during camera moves.
- [ ] Every character with a marker: the marker isn't clipped, and its label isn't covered.
- [ ] YOU is identifiable in every street or crowd shot (coral beanie and coral marker).
- [ ] Every number on screen has a source line.
- [ ] The strip flip lands on the word in the voiceover.
- [ ] Loudness is about -14 LUFS (`ffmpeg -i out.mp4 -af ebur128 -f null -`), and the voice is clearly above the music.
- [ ] The end card shows the next topic.

## Troubleshooting

- **Blank or black frames:** a JS error in `film.js`. Open `build/work/index.html` in a browser and call `renderFrame(100)` in the console.
- **Slow render:** rim-light filters and big pin maps are the heaviest. Lower `n` on `setPinMap`, or turn off rim on distant extras.
- **Fonts look wrong:** Inter isn't installed, so the browser falls back to a default font.
