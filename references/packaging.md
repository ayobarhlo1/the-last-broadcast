# Packaging: titles, thumbnails, description

## Titles

Keep the "What if" question first, plain words, and under 60 characters. Give 5 options per episode and score them:
- **Curiosity:** does it open a question?
- **Clarity:** can a 12-year-old picture it?
- **Stakes:** does it involve you or everyone?

Patterns:
- `What If The World Ended Today?`
- `What If The World Ended Today? (Hour By Hour)`
- `You Have 9 Hours Left. Here's What Happens.`
- `What If Everyone Knew The Exact Day They'd Die?`

## Thumbnails (render from the rig; never AI images)

Build each thumbnail as a still: add a `thumb` shot to `film.js`, or write a separate `thumb.html` from the same engine, then export at 1280×720 or larger.

Formula:
1. One giant YOU face (scale 3–4), shocked or panicked, with rim light, on the left 55% of the frame.
2. The topic image on the right: the sky crack, a frozen clock, a date tag.
3. The marker above YOU in panic state with a 1–3 word label ("9 HRS", "MAR 03", "0:00").
4. 2–4 words max in Inter 900 with a coral or mustard glow. Never repeat the title.
5. Strong contrast: deep indigo background with coral and mustard.

Make three variants: (a) the face and the label, (b) the crowd or map with one coral YOU, (c) Vale at the desk with the strip saying the topic word.

## Description template

```
What if <premise>? You have <deadline>. This is The Last Broadcast — the forecast for a world that just changed.

0:00 The forecast
0:35 Hour 1 — <chapter>
…

Sources:
• <fact> — <source, year>
• …

Next forecast: <next topic>
#whatif #animation #thelastbroadcast
```
Get the chapter times from `build/timeline.json` (the start of each `H#` line).
