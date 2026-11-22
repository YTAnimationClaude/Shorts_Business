# <Channel name> — channel bible

**Name:** <name> · **Handle:** @<handle> (same on YouTube, TikTok and Instagram)
**Tagline:** <one line>
**Question frame:** <the one repeatable promise every video keeps, e.g. "one fact that sounds made up, proven on the map">
**Rejected names and why:** <so they are not suggested again>

## Look (do not vary between videos)
- Palette, chips, markers, headlines, bars: `engine/lib/style.js` (`C`). Never override these colours in a scene.
- Colours: background <hex> to <hex>, main accent <hex>, highlight <hex>, second accent <hex>, ink <hex>.
- Type: <headline font>, <case>, <outline>. Inter only for small source credits.
- Captions: 1-3 words, active word <colour>, near y=1470.
- Channel art: `channels/<slug>/assets/` (profile picture and banner the owner chose). Upload these original files, never a screenshot or re-saved copy.

## Voice
ElevenLabs "<voice name>" (voice id `<id>`), model <model>, `<style tag>` style, stressed words in CAPITALS, 216 words per minute. Every credit-spending ElevenLabs call needs the owner's explicit consent in chat first (see `CLAUDE.md`).

## Channel description and keywords
`description.txt` and `keywords.txt` in this folder.
