# Episode formula (~2:30–3:30)

The structure was distilled from the four reference channels:

- **Lullorin:** talking to "you", the recording-style overlay, one set shot from many angles.
- **RPG video:** a cold open that flashes forward, real stakes, game-style chapter labels.
- **Clothes video:** science shown as visual gags, a recurring gag animal, a single closing image that answers the question.
- **Strict Parents video:** cited studies, giant kinetic words, crowd-stat shots.

The full notes are in `reference-notes/`.

## Beat sheet

| # | Beat | Length | What happens | Shot types |
|---|---|---|---|---|
| 1 | **Cold open: the forecast** | 0:00–0:20 | Vale gives a normal sunny forecast. It glitches ("…hold on"). The strip flips to `100% CHANCE OF: <TOPIC WORD>`, Gust swings to point at the wrong thing, and a SLAM word lands. | studio wide → Vale close → studio storm |
| 2 | **The premise and the clock** | 0:20–0:30 | The world-changing event, shown big. Give the viewer a deadline or a rule ("you have about nine hours"). | reveal shot with the cast, markers go alert |
| 3 | **Title card** | ~6 s | "This is The Last Broadcast…" with the episode title in big type. | `cardTitle` |
| 4 | **Chapter 1: the personal hit** | 0:35–0:55 | What happens to YOU first (phone, body, home). One stat on a map or crowd ("8.2 billion people…") that ends on "one of them is you". | chapter card → prop close-up → map stat zoom |
| 5 | **Chapter 2: the expectation and the twist** | 0:55–1:30 | What you'd expect (chaos), then "but here's the strange part": a real, cited counter-intuitive fact. Then the neighbourhood reacts (Mr. Hale, Pip). Then a Gust cutaway joke. | imagined version (red, shaky) → calm reality → fact card → street scenes → studio gag |
| 6 | **Chapter 3: society** | 1:30–1:45 | One systems consequence (money, rules, time, work) shown as a comic image. | new set (shop, office, school…) |
| 7 | **Chapter 4: the emotional turn** | 1:45–2:10 | Slow down. A quiet YOU close-up and a human fact or quote with its source. One whispered line ("So you say it."). | dip, close-up, quote card |
| 8 | **Finale: the image** | 2:10–2:25 | One iconic wide image that answers the "what if" (everyone on the roof looking up). | big pull-back |
| 9 | **Sign-off and tease** | 2:25–end | Studio. "This has been The Last Broadcast…", a question to the viewer (drives comments), then the strip flips to `TOMORROW · FORECAST: <NEXT TOPIC>`. Freeze, then the end card. | studio push-in, strip flip, end card |

Chapters are named after hours, days or stages that fit the topic:
- World ends: HOUR 01–09
- Time stops: SECOND 0, MINUTE 1, DAY 3…
- Death date: DAY 1, YEAR 1, …
- Mind reading: 08:00 BREAKFAST, 09:00 WORK…

Keep 4–5 chapters. The chapter card shows the progress dots.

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
