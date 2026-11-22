---
name: make-short
description: Produce one original animated YouTube Short (9:16, 25-45s) with this repo's pipeline, from topic to finished MP4 and post file. Use when asked to make, draft or revise a Short.
---

# Make a Short (v0 from the first channel, Map Says So; revise after real analytics)

## Order of work
1. **Topic.** One surprising, checkable claim that a picture can prove. Topic choice matters far more than title wording (see the files in `research/`). Fit the channel's question frame in `channels/<slug>/BRAND.md`.
2. **Verify before writing.** Find the primary source. Where the claim is geometric or numeric, recompute it from data. If it cannot be verified, drop it.
3. **Script** -> `videos/<slug>/script.json`. Pace is **216 words per minute**: set `"target_wpm": 216` and write 100-150 spoken words for a 28-42 second video. List every source under `"sources"`. Beat 1 states the whole premise in under 6 seconds. One idea per beat, each beat names something the picture can show. Save the main reveal for the last line and end the video on its last word, no tease after it (`CLAUDE.md`, "Retention"). Use `say` to respell numbers and years for the voice while `text` keeps the caption form. Write for US viewers (see `CLAUDE.md`).
   - **Stop here on a first draft and show the owner the script, sources and the credit estimate** before voicing anything.
4. **Voice** -> `.venv/bin/python pipeline/tts.py videos/<slug>` (free local voice) or, with `"engine": "elevenlabs"`, the channel voice from `BRAND.md`. It adjusts speed until the measured pace hits `target_wpm`, shortens pauses, and transcribes each beat back. Check the printed pace is 216 (within 2%) and no beat's match score is low because of real garbling (names and numbers score low harmlessly). If it runs over 45s, cut words.
   - **Consent first.** ElevenLabs narration spends the owner's credits: ask in chat, state the character count and number of takes, and wait for a yes before running it with `ELEVENLABS_CONSENT=yes`.
   - **Voice engine.** `pipeline/tts_eleven.py`; the key is injected by the session's environment, never stored. Direction goes in each beat's `say`: CAPITALS stress a word, `[tags]` steer delivery, `"style_tag"` sets the delivery. Stress only the 6-10 words that carry the premise and the payoff. It generates several takes, measures how much the stressed words stand out, keeps the best (`TAKE=n` overrides) and leaves all takes in `build/`. One take of a Short costs roughly 600-1,100 characters of credit.
5. **Scene** -> `videos/<slug>/scene.js`. Take palette, background, chips, markers, headlines and bars from `engine/lib/style.js` so the channel look stays identical; design the storyboard fresh. Derive every time from `timing.json` (`B.<beat>.start`, `wt(beat, /word/)`), never hard-code seconds. The picture changes when the word is spoken.
6. **Review frames** -> `node engine/render.js videos/<slug> --sheet 18 --at <times>`. Look at the sheet. Fix, repeat.
7. **Build** -> `pipeline/build.sh videos/<slug> --no-tts`. Then check loudness (target -14 LUFS) and pull 6 frames from the final file.
8. **Human review** before anything is published. Captions sync and voice quality cannot be judged without ears.
9. **Post file** -> `videos/<slug>/post.json` (format in `publish/README.md`), `"approved": false`, then `python3 publish/publish.py check`. The YouTube description is one short story paragraph plus one hashtag line, nothing else (`CLAUDE.md`, "Video descriptions").
10. **Publish only on the owner's yes in chat** -> `publish/stage_media.sh <slug> <final.mp4>`, set `"approved": true`, commit, push. The GitHub workflow schedules YouTube at once and posts Instagram and the TikTok draft at `publish_at`.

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
- At 216 wpm a beat lasts 2-5 seconds, so each beat gets exactly one new visual idea, triggered on its key word.
- Do not pass the script to the transcriber as a prompt: it corrupts word timing and the match score.
- Each video needs its own scene design. Reuse the engine, never the storyboard: a channel of near-identical templates is what YouTube demonetises.

## Maps (when a scene uses `engine/lib/globe.js` or `flags.js`)
- `world-atlas` `land-10m.json` fills the whole canvas (winding bug). Use `land-50m.json`. `nearbyLand()` gives fine coastline near a point.
- For point-in-land tests, rasterise land once to a mask; `d3.geoContains` per sample is far too slow.
- Labels: anchor to map coordinates, hide on the far side of the globe, clamp to the screen edges. Hide labels when the globe is small; they collide. Keep the dots.
- To show height above the ground (orbits, flight), tilt the camera so the place sits near the globe's edge and use `globe.xyAlt`; a top-down view hides altitude.
- Flags (`drawFlag`) must be right for the place (territory, not just nearest country) and labelled when not obvious. Antarctica's flag is unofficial.

## Niche rules
_Filled in by the `new-channel` skill for this channel (what must be checked in this niche, how dates/numbers/sources are shown, visual conventions)._

## Never
- Copy another channel's script, characters, art, thumbnails or voice.
- State a fact without a source noted in `script.json` or the scene comments.
- Use music, fonts, images or voices without a commercial licence on file.

## Close-out (owner's standing instruction, 2026-11-21)
When the video is posted (through the hub or uploaded by hand), add its row in `videos/CATALOG.md` (rules in `CLAUDE.md`, "Video catalog") and commit it with the video's other files, so the next session knows this video exists. Topic choice (step 1) starts by searching that file.
