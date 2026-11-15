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

## Thumbnails

Follow `references/thumbnails.md`. It holds the one thumbnail style used on every episode ("the hero", chosen for episode 01), the helper kit (`engine/thumbkit.js`) and the checklist. Render with `node SKILL/tools/thumb.js SKILL/episodes/<ep>`.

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
