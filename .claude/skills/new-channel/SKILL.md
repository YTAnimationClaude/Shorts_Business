---
name: new-channel
description: Turn a fresh copy of the Shorts template into a specific channel (name, niche, look, voice, research, accounts). Use when CLAUDE.md says the channel is not set up yet, or when asked to set up a new Shorts channel.
---

# Set up a new channel from the template

Ask the owner rather than guess on anything marked **ask**. Keep each step's result in the repository and commit as you go.

1. **Basics (ask):** channel name, @handle, the niche, and one repeatable question frame (e.g. "It sounds impossible. The map says so."). Choose a short slug, e.g. `money-maps`.
2. **Research:** list 10-20 successful reference channels for the niche in `research/channels.txt` (YouTube handles, Shorts-heavy ones included). Run `research/fetch_channels.sh` (public titles and view counts only, needs `www.youtube.com` reachable) and `python3 research/analyze.py`, then write `research/FINDINGS.md` for this niche: median views, which question frames win, which topics hit, what to avoid. `research/FINDINGS-reference-2026-11.md` holds the general lessons from the first channel's research.
3. **Brand:** copy `channels/_template/BRAND.md` to `channels/<slug>/BRAND.md` and fill it in. Pick a palette that is clearly different from the owner's other channels; set it in `C` in `engine/lib/style.js` (and the globe colours in `engine/lib/globe.js` if the channel uses maps). Show the owner 2-3 options as rendered frames before fixing it.
4. **Voice (ask):** the same voice as another channel, or a new one. Auditioning voices spends ElevenLabs credits: follow the consent rule in `CLAUDE.md`. Write the chosen voice into `BRAND.md`.
5. **Fill in the placeholders:** the **Channel** line at the top of `CLAUDE.md` (name, slug, pointer to `BRAND.md`); `"channel"` in `publish/config.json`; the title of `README.md`; the **Niche rules** section of `.claude/skills/make-short/SKILL.md` (what must be checked in this niche, how sources, dates and numbers appear on screen).
6. **Channel art:** profile picture (800x800, readable at small size) and banner (2560x1440, text inside the safe box x 508-2052, y 509-931), rendered with the engine into `channels/<slug>/assets/`. Owner chooses.
7. **Accounts and publishing:** walk the owner through `publish/README.md` (YouTube channel on the shared Google account, TikTok and Instagram with the same handle, the one-time sign-ins, then the `verify` run). Write the account ids it prints into `publish/config.json`.
8. **Pilot:** make the first video with the `make-short` skill, stopping after the script for the owner's review.
