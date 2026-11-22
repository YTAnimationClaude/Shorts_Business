# Follow That Dollar — channel bible

**Name:** Follow That Dollar · **Handle:** @followthatdollar (same on YouTube, TikTok and Instagram)
**Tagline:** Where the money really goes.
**Question frame:** one thing you already know, one number that does not add up, and where the money really goes (the last line of every video).
**Rejected names and why:** "Follow the Money" (an economics channel and a long-running finance podcast already use it); "Follow the Dollar", "Dollar Trail", "Money Says So", "Cent by Cent", "Where the Dollar Goes" (YouTube handles taken on 2026-11-22). Spare handles that were free on YouTube that day: @followthebuck, @thedollargoes.

**Status (2026-11-22):** the owner chose the Vault look. The name, the handle and Buck were proposed by Claude and are in use. The owner chose the voice (Brian) and the pace (184 words per minute).

## Series (each is a YouTube playlist; every video belongs to one)
| Series | The question |
|---|---|
| The Real Business | What does this company actually earn its money from? |
| Where Your Money Goes | Who gets each cent of this price? |
| The Deal | One decision, one price: what did it turn into? |
| The Scheme | A scam, a loophole or a blunder, and the exact amount |
| To Scale | How big is this number really? |

## Look: "Vault" (owner's choice, 2026-11-22; do not vary between videos)
- Palette, background, chips, markers, headlines, bars: `engine/lib/style.js` (`C`, `FONT`). Never override these colours in a scene.
- Colours: background #12332A to #030B08 (near-black green, faint ledger rules), white type, gold #FFC53D (the number that matters), bright green #2BE38A (money), red #FF5148 (losses), ink #03100B, paper cream #F4EEDC.
- Type: Archivo Black, capitals, dark outline. Inter only for small source credits.
- Captions: 1-3 words, white with a dark outline, active word bright green, near y=1470 (`engine/lib/captions.js`).
- Signature device: money drawn to true scale (a bill cut in proportion, a stack, a receipt, bars) with the reveal shown as a "?" until the last line.
- Character: **Buck**, a bright green dollar bill with cream limbs and red sneakers, always on the move (`engine/lib/buck.js`, `drawBuck`). He is in every video, goes where the money goes, never speaks.
- Channel art: `channels/follow-that-dollar/assets/` (`profile-*.png`, `banner.png`, `watermark.png`; rendered by `art.js`). Upload these original files, never a screenshot or re-saved copy.
- Reference frame for the look: `assets/look-sample-frame.png`.

## Voice (owner's choice, 2026-11-22)
ElevenLabs "Brian - Deep, Resonant and Comforting" (voice id `nPczCjzI2devNBz1zQrb`), model `eleven_v4`, no style tag yet (set one only if the owner asks for a different delivery). Stressed words in CAPITALS. **184 words per minute**: Brian reads at about 173 on his own, so the speed-up is a light 6%. Every credit-spending ElevenLabs call needs the owner's explicit consent in chat first (see `CLAUDE.md`).

Delivery to aim for: dry and exact, a little amused. The number is the punchline; no outrage and no hype.

Auditioned and not chosen: Liam, Chris.

## Channel description and keywords
`description.txt` and `keywords.txt` in this folder. Everything to paste into YouTube, TikTok and Instagram: `YOUTUBE-SETUP.md`.
