# Episode formula (5–7 minutes)

The structure was distilled from the four reference channels:

- **Lullorin:** talking to "you", the recording-style overlay, one set shot from many angles.
- **RPG video:** a cold open that flashes forward, real stakes, game-style chapter labels.
- **Clothes video:** science shown as visual gags, a recurring gag animal, a single closing image that answers the question.
- **Strict Parents video:** cited studies, giant kinetic words, crowd-stat shots.

The full notes are in `reference-notes/`. `episodes/001-world-ends` is the worked example: 52 lines, 9 chapters, about 6 minutes.

## Length budget

- About 850–1,050 spoken words, roughly 50–60 lines, giving 5:30–6:30 at Vale's pace with pauses.
- 8–9 chapters of 25–50 s each. Each chapter is its own story: a hook line, 2–4 beats, and a button to finish on.
- 5–7 cited facts per episode, roughly one per chapter but never two chapters in a row without a human moment.
- 40–50 shots, so a new picture every 3–8 s.

## Beat sheet

| # | Beat | Time | What happens | Shot types |
|---|---|---|---|---|
| 1 | **Cold open: the forecast** | 0:00–0:25 | Vale gives a normal sunny forecast. It glitches ("…hold on"). The strip flips to `100% CHANCE OF: <TOPIC WORD>`, Gust swings to point at the wrong thing, and a SLAM word lands. | studio wide → Vale close → studio storm |
| 2 | **The premise and the clock** | 0:25–0:40 | The world-changing event, shown big. Give the viewer a deadline or a rule. | reveal shot with the cast, markers go alert |
| 3 | **Title card** | ~7 s | "This is The Last Broadcast…" | `cardTitle` |
| 4 | **Ch. 1: the personal hit** | 0:45–1:25 | What happens to YOU first. One map or crowd stat ending on "one of them is you", a montage of every screen saying it, then Vale: "stay with me". | chapter → prop close-up → map zoom → screens wall → studio |
| 5 | **Ch. 2: expectation vs reality** | 1:25–2:20 | Imagined chaos, then "here's the strange part" and a counter-intuitive fact. The neighbourhood reacts (Mr. Hale, Pip), and there's a Gust cutaway. | red shaky → calm → fact card → street → studio gag |
| 6 | **Ch. 3: the science** | 2:20–3:00 | What could cause this, and what history or science says. One or two fact diagrams. | studio screens → diagram cards → YOU looking up |
| 7 | **Ch. 4: the human comedy** | 3:00–3:30 | What people actually do (the list, the dare, the confession). Fast and funny. | montage of the cast, list prop |
| 8 | **Ch. 5: the system** | 3:30–4:00 | One part of society that stops making sense (money, work, laws, time), with a fact. | new set + fact card |
| 9 | **Ch. 6: the breather** | 4:00–4:25 | Nature or the world that doesn't know. A slow, beautiful shot. | park, sea, city |
| 10 | **Ch. 7: the emotional turn** | 4:25–5:00 | A quiet YOU close-up, a human fact or quote, and one whispered line. | dip, close-up, quote card |
| 11 | **Ch. 8: the wisdom** | 5:00–5:35 | An elder or child gives the lesson, backed by research. | two-shot + fact card |
| 12 | **Ch. 9: the image** | 5:35–6:05 | One iconic wide image that answers the "what if", plus a final big number. | big pull-back |
| 13 | **Sign-off and tease** | 6:05–end | "This has been The Last Broadcast…", a question to the viewer, then the strip flips to `TOMORROW · <NEXT TOPIC>`. Freeze, then the end card. | studio push-in, strip flip, end card |

Chapters are named after hours, days or stages that fit the topic:
- World ends: HOUR 01–09
- Time stops: SECOND 0, MINUTE 1, DAY 3…
- Death date: DAY 1, YEAR 1, …
- Mind reading: 08:00 BREAKFAST, 09:00 WORK…

The chapter card shows the progress dots (up to 9).

## Editing: cut on the words (v4)

- **Measure word timing first.** Run `python3 tools/word_times.py episodes/<ep>` after the voice clips are in. It writes `voice/words.json`; build.py adds `words` to every timeline line, captions highlight on the real word, and shots can start on a word.
- **A shot can start on a word:** `{ from: 'L44', w: 3, … }` starts on word 3 of L44 ("Not the house. **Not** the money."). Count words in the script text, starting from 0. Inside a shot, `c.w('L40', 8)` gives a word's local time for timing a reveal.
- **Picture what's said, as it's said:** "the sky cracked open" shows the crack; "Not the house. Not the money. The people." is three cuts; "Neighbours. Strangers. You." is three close-ups.
- **Pacing:** shots average about 3 s and rarely run past 4.5 s. A 6-minute episode has about 110–120 shots, so split any line longer than about 4 s at a natural phrase.
- **Variety:** rotate wide, medium and close-up, studio and world, people and graphics. Don't run two transitions of the same type back to back. The default rotation in `player.js` mixes straight cuts with whip, zoom, iris, vertical whip, glitch, spin, zoom-out, dip and flash.
- **Movement:** every person on screen should be doing something:
  - `run(set, phase)` with `walk`, `lean` and `hop` for running;
  - `fidget(set, t, seed)` for conversation;
  - `nod(t)` while talking;
  - `take()` on reactions.

## Music (v4)

The melancholy **piano** is the main score. It plays softly (gain 0.75) under the moving hook from frame 1, comes in at full level on the first calm beat (the "one minute earlier" forecast), drops out for shocks (the forecast breaking, the title hit, imagined panic) and comes back to carry the rest of the film. `tense` is only for short shock beats, and `silence` is for a single held breath.

## Retention rules

- A new picture every 3–6 s. A new idea every 10–15 s.
- Open a question before you answer it ("But here's the strange part.").
- Give the viewer concrete details: times, battery %, names, prices.
- The sad beat gets silence in the score, not more music.
- End on a question to the viewer, then the tease.

## Script markup (`script.json`)

```json
{ "id": "L03", "text": "There is a *one hundred percent* chance of… ^ENDING^.", "direction": "Long beat before 'ending'.", "pause": 0.6 }
```
- **`id`:** `L01`, `L02`… for lines. `H1`, `H2`… for chapter calls ("Hour one."). They must be unique, and they become the voice file names.
- **`*word*`:** a keyword, shown as a coral caption.
- **`^WORD^`:** a SLAM word (≤2 per episode).
- **`pause`:** seconds of air after the line (default 0.3). Use 0.6–1.2 for dramatic beats.
- **`direction`:** a delivery note for ElevenLabs.
- Write numbers the way captions should show them (`8.2 billion`), and tell the voice how to say them in `direction`.
- Lines should be 3–20 words. Split long sentences: each line is one caption phrase group and one voice clip.

## Fact rules

- Only well-established, checkable facts, with a source on the card (`SOURCE · organisation, report, year`).
- Prefer big round numbers from primary bodies: UN, WHO, NASA, peer-reviewed studies, well-known books.
- If a fact is a quote or a claim by one person, attribute it on screen ("a palliative carer… wrote down").
- When unsure, soften the wording ("research suggests") or leave it out. Never invent numbers.
