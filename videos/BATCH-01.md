# Batch 01: the first 18 videos

What the owner decided on 2026-11-22, and the brief for the agents that make the videos.

## Decisions

- **Channel:** Follow That Dollar, Vault look, with Buck (`channels/follow-that-dollar/BRAND.md`).
- **Videos:** ideas 1 to 18 of `research/IDEAS.md`, in list order (the owner's choice).
- **Pilot:** idea 1 (`videos/costco-hot-dog/`) was made by the main session and approved by the owner on 2026-11-22. It is the quality reference.
- **Four agents, one session:** the owner asked for four subagents working side by side, each on Fable 5.2 at high effort. For this batch that replaces the "one video per session" rule and the "subagents run on Opus" rule in `CLAUDE.md`.
- **Two phases (owner's instruction):** phase 1 is a draft of every video with the free local voice (Kokoro). Only after the owner has approved all the drafts comes phase 2, the final versions with the channel voice on ElevenLabs. The agents do phase 2 too, but only when the main session tells them to, after the owner has agreed to the credits. Agent A also voices the pilot in phase 2.
- **Voice:** Brian (ElevenLabs), chosen by the owner on 2026-11-22, at 184 words per minute.
- **Narration:** the title, headline and narration of every video are already written in its `script.json`. They are what the owner was shown. The first beat stays under 6 seconds (18 spoken words at this pace).

## Who makes what

| Agent | Videos | Folders |
|---|---|---|
| Main session | 1 (pilot, done) | `costco-hot-dog` |
| A ("session 1") | 2, 3, 4, 5, 6; in phase 2 also the pilot's narration | `movie-theater-popcorn`, `gas-station-13-cents`, `mcdonalds-runs-5-percent`, `starbucks-unspent-coffee`, `delta-biggest-customer` |
| B | 7, 8, 9, 10 | `iphone-20-billion-setting`, `amazon-side-business`, `visa-lends-nothing`, `red-bull-doesnt-make-it` |
| C | 11, 12, 13, 14 | `chick-fil-a-six-days`, `michelin-tire-stars`, `diamond-ring-1939`, `brand-bigger-than-nike` |
| D | 15, 16, 17, 18 | `two-billion-jackpot`, `ink-vs-champagne`, `ray-ban-oakley-same-owner`, `walmart-keeps-three-dollars` |

## Brief for each agent

Read first, in this order: `CLAUDE.md`, `.claude/skills/make-short/SKILL.md` (all of it, including "Niche rules"), `channels/follow-that-dollar/BRAND.md`, this file, then the pilot: `videos/costco-hot-dog/script.json` and `scene.js`. Look at `channels/follow-that-dollar/assets/look-sample-frame.png`.

The pilot shows the quality bar and how the engine is used. It is not a template. YouTube does not monetise channels whose videos look like one template with the numbers swapped, so every video gets its own storyboard and its own central picture.

### Hard limits

- Work only inside your own `videos/<slug>/` folders. Do not edit `engine/`, `pipeline/`, `publish/`, `channels/`, `research/`, `CLAUDE.md` or another agent's folder. If the engine needs a change, describe it in your report.
- **Phase 1: no ElevenLabs.** Do not run `pipeline/tts_eleven.py`, `pipeline/eleven.py` or `pipeline/voice_samples.py`, and do not set `"engine": "elevenlabs"`. Every ElevenLabs call spends the owner's credits. Phase 2 starts only with a message from the main session that says the owner approved the drafts and agreed to the credits.
- Do not commit, push or change git state. The main session commits.
- Never set `"approved": true`.
- Do not start subagents of your own.

### Network

This environment allows direct downloads from only a few websites. Web search works. Use the search and fetch tools to reach sources; if a primary source cannot be opened, confirm the figure in at least two independent reports and say so in your report.

### For each video (phase 1)

1. **Verify.** Open the primary source for every item under `"verify"` in `script.json` (annual report, court record, government page, the original press report) and recompute every percentage. Write what you found into `"sources"`: the URL, the exact figure, the date you read it.
   - A number differs: correct the number in `text` and `say`, keep the sentence, and list the change under `"changes"`.
   - A claim cannot be verified, or is false: stop work on that video and say so in your report. Do not invent a replacement story.
   - Otherwise leave the narration as written. Keep it between 90 and 125 spoken words.
2. **Voice (free).** `.venv/bin/python pipeline/tts.py videos/<slug>`. The printed pace must be 184 words per minute within 2%, and the length between 28 and 42 seconds.
3. **Scene.** Write `videos/<slug>/scene.js`.
   - Frame 0 shows the headline from `script.json`, the subject and its number, already in motion. No fade-in.
   - One new picture per beat, triggered on the word that names it. Every time comes from `timing.json`; no seconds are typed in.
   - The reveal is on screen as a "?" from early on and is named only in the last beat. The headline, the on-screen text and the description never name it.
   - Money is drawn to true scale (bars, slices of a bill, stacks). Leave the arithmetic in a comment.
   - Buck (`drawBuck`) is in every video and goes where the money goes.
   - One small source line in Inter for the key number.
   - Captions with `drawCaptions(ctx, t, chunkWords(timing))`. Keep everything else between y=180 and y=1400, and off the right 150 px below the midpoint.
   - Company names as plain text. Products as generic shapes. No logos, no trademarked characters.
   - Colours and type only from `engine/lib/style.js`.
   - The frame is never still: drift at rest, a move on every beat, a punch-in on the key number.
   - Sound: return `sfx` events (`whoosh`, `swish`, `pop`, `thud`, `rise`, `beep`, `ding`).
   - The video ends on the last word. The last frames should sit close to the opening picture so the loop is smooth.
4. **Look at it.** `node engine/render.js videos/<slug> --sheet 18 --at <times>`, then open `build/sheet.png` and study it: overlapping text, Buck covering a number, empty moments, anything outside the safe zones. Fix and repeat at least twice.
5. **Build.** `pipeline/build.sh videos/<slug> --no-tts`. Check the length, the loudness (target -14 LUFS) and six frames pulled from the finished file. Four agents share four processor cores: iterate with `--sheet` and build once at the end.
6. **Post file.** `videos/<slug>/post.json` in the format of `videos/costco-hot-dog/post.json`: `"approved": false`, the title from `script.json`, `publish_at` from `"publish_at_suggested"`, a description of one short story paragraph plus one hashtag line that does not give the reveal away. Then `python3 publish/publish.py check`.

### Report back

For each video: done or stopped; the path of the finished file; length and pace; what you verified and every number you changed; anything you could not verify; the gap between the last word and the end of the video; anything the main session should look at before the owner sees it.
