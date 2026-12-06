---
name: make-short
description: Produce one original animated YouTube Short (9:16, 25-45s) with this repo's pipeline, from topic to finished MP4 and post file. Use when asked to make, draft or revise a Short.
---

# Make a Short (v0 from the first channel, Map Says So; revise after real analytics)

## Order of work
1. **Topic.** One surprising, checkable claim that a picture can prove. Topic choice matters far more than title wording (see the files in `research/`). Fit the channel's question frame in `channels/<slug>/BRAND.md`.
2. **Verify before writing.** Find the primary source. Where the claim is geometric or numeric, recompute it from data. If it cannot be verified, drop it. (Automatic fast-flow builds, since 2026-12-06: no web verification or fact-checking round; numbers come from the idea card and what the session knows, sources are still listed, and the arithmetic (sums, ratios, true-scale bars) is still recomputed: `ideas/AUTOMATION.md`, build step 2.)
3. **Script** -> `videos/<slug>/script.json`. Pace is **184 words per minute** (this channel's pace, `CLAUDE.md`): set `"target_wpm": 184` and write 90-125 spoken words for a 29-41 second video. List every source under `"sources"`. Beat 1 is the title line (or the question the title asks) and states the whole premise in under 6 seconds. One idea per beat, each beat names something the picture can show. Save the main reveal for the last line and end the video on its last word, no tease after it (`CLAUDE.md`, "Retention"). Use `say` to respell numbers and years for the voice while `text` keeps the caption form. Write for US viewers (see `CLAUDE.md`).
   - **Stop here on a first draft and show the owner the script, sources and the credit estimate** before voicing anything. In the automatic Idea Board pipeline (`ideas/AUTOMATION.md`, the fast flow since 2026-12-06) there is no stop and no review: the owner's Keep covers the video.
4. **Voice** -> `.venv/bin/python pipeline/tts.py videos/<slug>` (free local voice, always first: `CLAUDE.md`, "Free voice first"; it reads `say` lines written for the channel voice, dropping `[tags]` and reading CAPITALS in lower case) or, with `"engine": "elevenlabs"`, the channel voice from `BRAND.md`. It adjusts speed until the measured pace hits `target_wpm`, shortens pauses, and transcribes each beat back. Check the printed pace is 184 (within 2%) and no beat's match score is low because of real garbling (names and numbers score low harmlessly). If it runs over 45s, cut words.
   - **Consent first.** ElevenLabs narration spends the owner's credits: ask in chat, state the character count and number of takes, and wait for a yes before running it with `ELEVENLABS_CONSENT=yes`. In the automatic pipeline the owner's **Keep** on the Idea Board is that yes, for exactly one take of that video (`ideas/AUTOMATION.md`, build step 5). After the take, every build is `pipeline/build.sh videos/<slug> --no-tts`: without `--no-tts` it voices the script again.
   - **Voice engine.** `pipeline/tts_eleven.py`; the key is injected by the session's environment, never stored. Direction goes in each beat's `say`: CAPITALS stress a word, `[tags]` steer delivery, `"style_tag"` sets the delivery. Stress only the 6-10 words that carry the premise and the payoff. It generates one take (`"takes": 1`; more only after asking the owner, see `CLAUDE.md`). One take of a Short costs roughly 600-1,100 characters of credit.
5. **Scene** -> `videos/<slug>/scene.js`. Take palette, background, chips, markers, headlines and bars from `engine/lib/style.js` so the channel look stays identical; design the storyboard fresh. Derive every time from `timing.json` (`B.<beat>.start`, `wt(beat, /word/)`), never hard-code seconds. The picture changes when the word is spoken.
6. **Review frames** -> `node engine/render.js videos/<slug> --sheet 18 --at <times>`. Look at the sheet. Fix, repeat.
7. **Build** -> `pipeline/build.sh videos/<slug> --no-tts`. Then check loudness (target -14 LUFS) and pull 6 frames from the final file.
8. **Human review** before anything is published. Captions sync and voice quality cannot be judged without ears. (Automatic fast-flow builds, since 2026-12-06: no human review; the owner's Keep covers the video, `ideas/AUTOMATION.md`.)
9. **Post file** -> `videos/<slug>/post.json` (format in `publish/README.md`), `"approved": false`, then `python3 publish/publish.py check`. The YouTube description is one short story paragraph plus one hashtag line, nothing else (`CLAUDE.md`, "Video descriptions"). Every video gets its own thumbnail: `videos/<slug>/thumbnail.js` writes `thumbnail.jpg`, named in `post.json` (`"thumbnail": "thumbnail.jpg"`); how: `ideas/AUTOMATION.md`, build step 3. YouTube only while Instagram and TikTok are not connected (`CLAUDE.md`).
10. **Publish only on the owner's yes in chat** (in the automatic pipeline the owner's **Keep** on the Idea Board: `ideas/AUTOMATION.md`, build steps 7 and 8) -> `publish/stage_media.sh <slug> <final.mp4>`, set `"approved": true` and `publish_at` to the next free posting slot (`CLAUDE.md`, "Posting slots"), commit `post.json`, `thumbnail.jpg` and `upload.md` to main, push. The GitHub workflow schedules YouTube at once and posts Instagram and the TikTok draft at `publish_at`.

## Movement (owner's request, 2026-11-17: "more movement")
- The frame is never still: slow drift and breathing at rest, and a camera move on every beat.
- Open with motion while the full headline is already on screen.
- When a subject is named, go to it: travel, close in, and mark it with a flash as the word is spoken. Pull back before the next beat.
- Close-ups need real detail; where the data has none, draw a true-size schematic and say so in a comment.
- Punch in on the key number or word, shake the frame on impacts, and show speed streaks only during fast moves.
- Same palette and type as always. Movement is the only thing that changes.

## Rules that came from mistakes
- Frame 0 must already show the full premise (headline + subject). No fade from black, no logo.
- Vertical safe zones at 1080x1920: keep text between y=180 and y=1540 and off the right 150px below the midpoint. Captions sit near y=1470. (TikTok and Reels cover more of the bottom and right than YouTube; these zones are safe for all three.)
- Captions: 1-3 words per chunk, active word highlighted, dark outline. Strip commas and full stops.
- Rendering runs about 4.5 frames/second per core; `build.sh` renders on all cores (`--jobs`). Use `--sheet` while iterating, full render last.
- At 184 wpm a beat lasts 2-6 seconds, so each beat gets exactly one new visual idea, triggered on its key word.
- Do not pass the script to the transcriber as a prompt: it corrupts word timing and the match score.
- Each video needs its own scene design. Reuse the engine, never the storyboard: a channel of near-identical templates is what YouTube demonetises.
- The owner's feedback on the first four drafts (2026-11-22) is in `CLAUDE.md`, "What the owner asked for on the first videos": the first line is the title, the answer is the last thing said and the video ends on it, no small print, one thing on screen at a time, text centred in its box. Check a draft against it before showing it.
- Keep the character clear of text. Give him a lane (an edge of the panel, a row of markers) instead of letting him stand where a label will appear; when a label must be centred, shrink or move him.
- Do not write the same name several times on screen (a receipt whose every line ends in the same company name read as clutter). Say it once, large, and use pictures and check marks for the rest.
- Look at the frames again after the final voice is in: its timing differs from the draft voice by up to a second per beat, and a label tied to a beat's start can appear before the picture it describes (the jackpot board said "what he kept" while the tank still showed the cash).
- Final voice, free rework: every ElevenLabs take can be rebuilt from the account history at no cost (`HISTORY_ID=<id>`). Write the id into `script.json` (`history_id`; older videos have `final_voice.history_id`). `pipeline/tts_eleven.py` prints it and writes it to `build/timing.json`, read from the service's response; never take "the newest history item": the owner's channels share one ElevenLabs account, so it can be another channel's take. To find a take later: `LOOKUP=1 .venv/bin/python pipeline/tts_eleven.py videos/<slug>` (free, matches this script's exact text and voice). If trimming pauses would need a tempo change of more than about 3%, set `max_pause`, `keep_pause` and `keep_sentence_pause` in `script.json` instead (0.30 / 0.22 / 0.42 brought a take from a 9% slow-down to no tempo change) and rebuild from history.
- With ElevenLabs set `"tail": 0.05` to `0.1`: `pipeline/tts_eleven.py` cuts the voice 0.06 s after the measured end of the last sound (not after the service's time for the last word, which ran 0.35 s late on 2026-11-26), so the gap to the end of the video comes out at 0.13 to 0.17 s. The word times can be wrong either way; measure where the sound stops.
- Cloud sessions: run the voice and build steps with `HF_HUB_DISABLE_XET=1`, or the caption model's download fails on a blocked host. Most source sites (sec.gov, company and news sites) cannot be downloaded directly; Wikipedia can; web search reads the rest. Say in `script.json` which figures were read that way.

## Maps (when a scene uses `engine/lib/globe.js` or `flags.js`)
- `world-atlas` `land-10m.json` fills the whole canvas (winding bug). Use `land-50m.json`. `nearbyLand()` gives fine coastline near a point.
- For point-in-land tests, rasterise land once to a mask; `d3.geoContains` per sample is far too slow.
- Labels: anchor to map coordinates, hide on the far side of the globe, clamp to the screen edges. Hide labels when the globe is small; they collide. Keep the dots.
- To show height above the ground (orbits, flight), tilt the camera so the place sits near the globe's edge and use `globe.xyAlt`; a top-down view hides altitude.
- Flags (`drawFlag`) must be right for the place (territory, not just nearest country) and labelled when not obvious. Antarctica's flag is unofficial.

## Niche rules
Follow That Dollar: business and money (set 2026-11-22; research in `research/FINDINGS.md`).

- **Format.** Every video is "Follow the dollar": one thing the viewer already knows, one number that does not add up, the money followed on screen, and where it really goes as the last line. Each video belongs to one of the five series in `BRAND.md` (`"series"` in `script.json`).
- **Topics.** Start from `research/IDEAS.md` and read the idea's "Careful" line. Skip advice, tips, news, market commentary and predictions.
- **Numbers.** Every figure comes from a primary source: an annual report, a court record, a government or central-bank page, or the original press report. Note the fiscal year. Recompute every percentage and ratio yourself and leave the arithmetic in a scene comment. Market values, share prices and records are refreshed on the day the script is written.
- **Estimates and legends.** An estimate is called one ("an estimated", "by most estimates") with whose it is. A story that rests on one person's memory is told as theirs ("he said", "reportedly") or not told.
- **Never advice.** The narrator tells what happened and how the money moved. No "you should", no recommendation of a product, stock, coin or strategy, no forecast, and no named expert persona. YouTube does not monetise AI narrators that give financial guidance.
- **On screen.** Money as "$1.50", "$9.2 billion", always with its year; captions spell it the same way and `say` respells it for the voice. No source line or other small print on screen (owner, 2026-11-22: "useless text"); the source goes in `script.json`. Converting old money to today's dollars needs a named source (the Bureau of Labor Statistics inflation calculator).
- **True scale.** Bars, slices, stacks and cubes are drawn in proportion to the numbers. If the amounts are not known, do not draw a quantity at all: show who gets paid, not how much (no "not to scale" note; the owner wants no small print).
- **The hidden slice.** The reveal is named only in the last line. A "?" may stand inside the picture where the answer will appear (a field, a bar, a receipt), but there is no separate "?" label under the headline (owner's instruction, 2026-11-22). The title, headline, description and thumbnail frame never name it.
- **Buck.** The dollar-bill character (`engine/lib/buck.js`) appears in every video and goes where the money goes. He never speaks and is never presented as an expert.
- **Brands and people.** Company names appear as plain text; draw products as generic shapes; no logos, trademarked characters or photos. Say about a company or a living person only what a filing, a court finding or a named report documents.
- **Post file.** YouTube category 27 (Education), `"synthetic_media": false` (the video is animation, not realistic footage), tags from `channels/follow-that-dollar/keywords.txt` plus the video's own.

## Learned from the owner's feedback
How videos are built, from the owner's feedback, one lesson per line, newest last (`CLAUDE.md`, "Owner feedback is always implemented"; the full record is `ideas/FEEDBACK_LOG.md`). The earlier build lessons are already in this skill: "Movement" (2026-11-17), the owner's points in "Rules that came from mistakes" and "Niche rules" (2026-11-22, marked "owner"). Sharpen those in place; add new ones here. Every build and revision reads this section first and checks the finished video against every line (`ideas/AUTOMATION.md`, build steps 2 and 4).
- **Thumbnail (2026-11-26):** every video gets its own designed thumbnail from its own scene (two short lines of huge Archivo Black capitals on an ink band, gold for the number, at most about 6 words, no small print, never the hidden slice), checked at phone size (`ideas/AUTOMATION.md`, build step 3).
- **No dings (2026-11-26, apple-third-founder-800: "Remove dings"):** no bell-like chime in the sound design. Never put a `"ding"` event in a scene's `sfx` list; mark a number or a reveal with `pop`, `thud` or `rise` (and the picture). `pipeline/sfx.py` drops any `ding` left in a scene and prints how many it dropped.

## Never
- Copy another channel's script, characters, art, thumbnails or voice.
- State a fact without a source noted in `script.json` or the scene comments.
- Use music, fonts, images or voices without a commercial licence on file.

## Close-out (owner's standing instruction, 2026-11-21)
When the video is posted (through the hub or uploaded by hand), add its row in `videos/CATALOG.md` (rules in `CLAUDE.md`, "Video catalog") and commit it with the video's other files, so the next session knows this video exists. Topic choice (step 1) starts by searching that file.
