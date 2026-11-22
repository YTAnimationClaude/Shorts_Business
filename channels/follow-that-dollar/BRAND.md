# Follow That Dollar — channel bible

**Name:** Follow That Dollar · **Handle:** @followthatdollar (same on YouTube, TikTok and Instagram)
**Tagline:** Where the money really goes.
**Question frame:** one thing you already know, one number that does not add up, and where the money really goes (the last line of every video).
**Rejected names and why:** "Follow the Money" (an economics channel and a long-running finance podcast already use it); "Follow the Dollar", "Dollar Trail", "Money Says So", "Cent by Cent", "Where the Dollar Goes" (YouTube handles taken on 2026-11-22). Spare handles that were free on YouTube that day: @followthebuck, @thedollargoes.

**Status (2026-11-22):** name, look and character were proposed by Claude when the owner asked for the full channel kit; the owner has not yet confirmed them in chat. The voice is not chosen.

## Series (each is a YouTube playlist; every video belongs to one)
| Series | The question |
|---|---|
| The Real Business | What does this company actually earn its money from? |
| Where Your Money Goes | Who gets each cent of this price? |
| The Deal | One decision, one price: what did it turn into? |
| The Scheme | A scam, a loophole or a blunder, and the exact amount |
| To Scale | How big is this number really? |

## Look (do not vary between videos)
- Palette, background, chips, markers, headlines, bars: `engine/lib/style.js` (`C`). Never override these colours in a scene.
- Colours: background #FFDD1F to #FFC400 (price-tag yellow, faint ledger rules), main accent red #E3261C (the number that matters), second accent green #0A8A4A (money), ink #111111, paper white #FFFFFF.
- Type: Anton, capitals, no outline (headlines carry a thin yellow edge so they stay clear over objects). Inter only for small source credits.
- Captions: 1-3 words on a black label, white with the active word in yellow, near y=1470 (`engine/lib/captions.js`).
- Signature device: money drawn to true scale (a bill cut in proportion, a stack, a receipt, bars) with the reveal shown as a "?" until the last line.
- Character: **Buck**, a dollar bill with red sneakers, always on the move (`engine/lib/buck.js`, `drawBuck`). He is in every video, goes where the money goes, never speaks.
- Channel art: `channels/follow-that-dollar/assets/` (`profile-*.png`, `banner.png`, `watermark.png`; rendered by `art.js`). Upload these original files, never a screenshot or re-saved copy.

## Voice
Not chosen yet: the owner decides (the same voice as another channel, or a new one). Until then, do not pick one. When chosen, write here: ElevenLabs voice name and id, model, style tag. Stressed words in CAPITALS, 216 words per minute. Every credit-spending ElevenLabs call needs the owner's explicit consent in chat first (see `CLAUDE.md`).

Delivery to aim for: dry and exact, a little amused. The number is the punchline; no outrage and no hype.

## Channel description and keywords
`description.txt` and `keywords.txt` in this folder. Everything to paste into YouTube, TikTok and Instagram: `YOUTUBE-SETUP.md`.
