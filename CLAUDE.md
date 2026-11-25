# Project instructions

**Channel:** Follow That Dollar (@followthatdollar, slug `follow-that-dollar`): animated Shorts about business and money. Look, character, question frame and voice: `channels/follow-that-dollar/BRAND.md`. Research and the idea list: `research/FINDINGS.md`, `research/IDEAS.md`. Voice: Brian (chosen 2026-11-22). YouTube is connected and the first four videos were posted on 2026-11-22 (`videos/CATALOG.md`). Still open: the Instagram and TikTok accounts and their publishing keys (`channels/follow-that-dollar/YOUTUBE-SETUP.md`, `publish/README.md`).

## Models (owner's standing instruction, 2026-11-16)
- Every subagent and workflow agent runs on **Opus 5.5 at high effort**: pass `model: 'opus', effort: 'high'` on every `agent()` call in a Workflow script and on every Agent tool call.
- Only the main session model is Fable.

## Voice and ElevenLabs credits (owner's standing instructions, 2026-11-16)
- **One voice per channel, always the same:** the channel voice is written in `channels/<slug>/BRAND.md` (ElevenLabs voice name and id, model, style tag). Do not switch voice, model or service unless the owner asks. Until the owner has chosen a voice for this channel, ask; do not pick one.
- **Ask before spending credits:** before ANY call to ElevenLabs that uses credits (generating speech, sound effects, music, voice design or cloning), ask the owner in chat for explicit consent and wait for a yes. State what will be generated and roughly how many credits it will cost. Measured on 2026-11-22 with `eleven_v4`: about 0.45 credits per character (2,538 characters cost 1,117 credits), not 1; quote that, call it an estimate, and report the real figure afterwards from the account's credit count. One yes covers only the use it was given for; ask again next time. Subagents must never call ElevenLabs.
- **One take (owner's standing instruction, 2026-11-22):** every ElevenLabs narration is generated as a single take (`"takes": 1`, the default in `pipeline/tts_eleven.py`). Never plan several takes up front. Only if that take has a real problem (a garbled or mispronounced word, wrong stress), ask the owner before generating one more.
- Free calls (checking the credit balance, listing voices or models) need no consent.
- `pipeline/eleven.py` refuses to generate speech unless `ELEVENLABS_CONSENT=yes` is set for that command. Set it only after the owner has said yes in chat for that specific generation.

## Narration (owner's standing instructions, 2026-11-16)
- **184 words per minute is the pace for this channel** (`"target_wpm": 184`; owner's instruction, 2026-11-22: 15% slower than the 216 used on the other channels, so the same script runs about 17% longer). Reach it the approved way: the original take, pauses trimmed, then at most ONE light time-domain speed-up.
- Do not spend ElevenLabs credits to change pace or re-time an approved narration. Every generated take stays in the ElevenLabs account history and can be downloaded again for free, untouched and with its word timings: rebuild from it with `HISTORY_ID=<id> TARGET_WPM=<pace> pipeline/build.sh videos/<slug>` (add `NO_STRETCH=1` to leave the voice completely unprocessed).
- Never speed-process a narration twice. Two passes made the voice sound robotic and metallic (2026-11-16). Always go back to the original take and apply at most one light, time-domain adjustment; `pipeline/retime.py` is a last resort.

## Audience: US first (owner's standing instruction, 2026-11-17)
- The primary audience is **US viewers**: once monetised, a US view earns several times more than the average view (ad rates, including the Shorts revenue pool, depend on the viewer's country).
- **Posting times** (Central European Time; New York is 6 hours behind). One video a day: **19:00 CET** (13:00 New York). Two a day: **18:00 and 01:00 CET** (12:00 and 19:00 New York). The publishing workflow (`publish/`) schedules them, so nobody has to be awake.
- When the US and Europe change clocks on different dates (about two weeks in March, one week around the start of November) the gap is 5 hours: post one hour earlier in CET.
- **Scripts and captions** are written for Americans: miles first (km may follow in captions), US reference points ("the size of Texas", "New York to LA"), American spelling, dates as "April 13, 2029".

## On-screen text (owner's standing instruction, 2026-11-22)
- **Keep the frame clean.** No source lines, no small print (no thin white or grey notes), and no label chip under the headline. Only the few labels the picture needs to be understood, in the channel type.
- Sources and caveats stay in `script.json` (`"sources"`, `"notes"`), not on screen.

## Production rules
- Video production follows the `make-short` skill in `.claude/skills/`. Niche-specific rules for this channel go in its "Niche rules" section.
- Channel look and voice: `channels/<slug>/BRAND.md` and the palette in `engine/lib/style.js`. Do not vary them between videos.
- Work on one video per session; start a new session for the next video (a long session re-reads its whole history on every step and costs several times more).

## Publishing (owner's standing instruction, 2026-11-19)
- Videos go out through `publish/` (setup and details: `publish/README.md`): YouTube Shorts and Instagram Reels are posted automatically, TikTok gets a draft the owner posts from the app. Only this channel's accounts are used.
- For every new video write `videos/<slug>/post.json` with `"approved": false`: YouTube title, description and tags; Instagram caption; TikTok caption; `publish_at` in Central European time following the posting times above. Run `python3 publish/publish.py check`.
- **Video descriptions (owner's standing instruction, 2026-11-20): two parts only.** One short paragraph that tells the story in two or three sentences, then one line of hashtags. Nothing in between: no notes, no source list, no line about the animation or the voice. Sources stay in `script.json` (`"sources"`) and the notes in `upload.md`. Example:
  ```
  Napoleon died in 1821. A small piece of him, said to be his private part, then spent two centuries changing hands: a priest's family, a London bookshop, a Philadelphia book dealer, a New York exhibition, a failed London auction, and finally an American urologist in New Jersey.

  #history #napoleon #ushistory
  ```
- **Publish only after the owner says yes in chat for that specific video.** Then run `publish/stage_media.sh <slug> <final.mp4>`, set `"approved": true`, commit and push to main. Never approve a video on your own, and never edit `published.json` (the workflow writes it).
- Keys and tokens live only in the repository's GitHub secrets. Never put them in files, commits or chat.
- **How the first posting went (2026-11-22), for the next session:** (1) run Actions -> Publish videos -> mode `verify` and read which accounts are connected; (2) the YouTube channel id it prints must be in `publish/config.json` (done: Follow That Dollar); (3) `publish/stage_media.sh <slug> <final.mp4>`; (4) `post.json` with `"approved": true` on main. A video whose branch is not merged yet can be posted with a small commit on main that adds only its `post.json`. If `publish_at` is in the past the video goes public at once; otherwise YouTube holds it private until that time. Mode `uploads` lists what is really on the channel.
- **Only YouTube is connected (2026-11-22).** Instagram and TikTok have no keys. Their sections in the post files of videos already posted are still there, so the first run after those keys are added would post every such video at once: ask the owner before that happens.
- **Covers.** YouTube takes no custom thumbnail for Shorts through its API. Send the owner one frame per video from the first 2.5 seconds that does not show the reveal (it is also `instagram.thumb_offset_ms`); the owner picks it in the YouTube app.

## Video catalog (owner's standing instruction, 2026-11-21)
- `videos/CATALOG.md` on main is the channel's memory: one row per **posted** video, kept forever, so later sessions know what was made even after hundreds of videos and after their sessions are closed.
- **Only videos that were actually posted go in** (status `published`). Drafts, finished-but-unposted videos, ideas and abandoned work get no row, even if they have a folder in `videos/` (a folder alone means a session started something).
- **Before choosing a topic,** search the catalog (`grep -i <keyword> videos/CATALOG.md`): no repeats, and sequels build on what worked.
- **Close-out, when a video is posted:** add its row: date, slug, title, the topic in one line, status, links. Links for videos published through the hub come from `videos/<slug>/published.json`; for videos uploaded by hand, ask the owner.
- **When a branch is merged into main,** every posted video it brings gets a row, added in the merge commit (see "Merging a branch into main"). If unsure whether a video was posted, check the upload list or ask the owner.
- Rows are never deleted. If a published video is taken down, its row stays with a note.

## Merging a branch into main (owner's standing instruction, 2026-11-21)
- Merge only when the owner asks. Before committing a merge, show the owner which videos come in and which stay behind.
- **Videos: only the ones actually posted come to main.** A `videos/<slug>/` folder is merged only if that video is on the channel (check `videos/<slug>/published.json`, or the channel's upload list: Actions → Publish videos → mode `uploads`). Drafts, unfinished, rejected or not-yet-posted videos stay on their branch.
- **Never merged: final video files** (`*.mp4`, `final-videos/`, `releases/`). They stay on their branch or `media/<slug>`; the posted video is on the platforms.
- **Tools and rules are merged** (skills, `CLAUDE.md`, `engine/`, `pipeline/`, `publish/`, research scripts), so later sessions keep what was learned.
- How: `git merge --no-commit <branch>`, then `git rm -r --cached` every unposted `videos/<slug>/` folder and every video file, check `git diff --cached --stat`, add the catalog rows for the posted videos, commit.

## Retention: hold the reveal, end on the last word (owner's standing instruction, 2026-11-21)
Applies to every new Short, where feasible.
1. **Keep the main information for the end.** Open with the question or premise that promises it (frame 0 and the first line still state what the video is about), but hold back the main piece of information, or one key reveal, until the very end. The title, thumbnail, description and on-screen text must not give it away early. If a topic has no natural reveal, pick the most surprising fact and save it for last.
2. **End the video on the last spoken word.** The video stops as soon as the last word finishes (cut about 0.1-0.2 s after it): no outro, no hold on the final frame, no fade, no music or effects tail, no tease for another video after it. YouTube then starts the Short again straight away, which counts as a replay and lifts engagement. Where possible, make the last line flow back into the first, so the loop feels seamless.
3. **No closing question or call to action (owner's standing instruction, 2026-11-21).** Never end a Short with a filler question to the viewer ("What would you do?", "Would you survive?", "Did you know that?") or a call to action ("Follow for more", "Like and subscribe", "Comment below"). The last line is the fact itself: the reveal the video was building to. Where feasible, it is also the line that loops back into the opening.
- Check all three before showing the owner a draft: say in the draft message where the reveal is and the gap between the last word and the end of the video.

## What the owner asked for on the first videos (owner's feedback, 2026-11-22)
The owner watched the first drafts of four videos (Walmart, jackpot, printer ink, Ray-Ban and Oakley) and sent them back with the points below. Apply them to every new Short from the first draft on. The quotes are the owner's words; anything marked "reading" is Claude's interpretation of them.
1. **The title is the hook.** The first spoken line is the title, or the question the title asks. Owner: "you do good titles which would actually be the hook very often". Examples that were approved: "Nobody has ever won a billion-dollar jackpot", "How much does Walmart keep from your $100?", "Printer ink costs more than champagne". Rejected opening: "Ounce for ounce, the ink in your printer costs more than champagne" ("just say printer ink"). The headline on screen says the same thing as the title.
2. **The answer comes at the last moment and the video ends there.** Owner on the Walmart draft: "you should reveal that is only 3 dollars at the last moment, and end the video after that". Nothing follows the reveal: a second point (the first draft added "seven billion times a year" after the $3) moves in front of it or is cut. Do not give the number early and explain it afterwards: the first ink draft gave the price in its second line; the owner had it held back and shown at the end "by showing again the comparison with the champagne". Figures that let the viewer work the answer out early are left out too (reading; example: Walmart's $22 billion profit next to its $713 billion revenue).
3. **No small print on screen.** No source line, no "to scale" note, no attribution line. Owner: "remove source ..., useless text"; "remove the consumer report text". Sources stay in `script.json`. This replaces the earlier rule of one small source line per video. Not yet confirmed by the owner: whether a spoken source ("Consumer Reports found ...") should go too; it was kept so the number has a named source.
4. **One thing on screen at a time.** Owner on the Ray-Ban draft: "there are too many overlapping text appearing on the video, making it hard to follow". That draft had a receipt with five lines of repeated names under a stage with its own labels. The approved version shows one subject at a time, large, under one name, with a row of picture-only markers for progress. Reading: no tables or lists of text, no label that repeats the caption or the headline, at most a handful of words on screen besides the headline and the caption.
5. **Text is centred in its box.** Owner on the jackpot draft: "make sure all text is centered inside the square graph". Text inside a panel, chart or card is centred on it. If the character is in the way, move or shrink the character, not the text.
6. **Posting times are the owner's call per video.** The owner gave times in chat ("the first video now, the 2nd at 3 in the morning, the others 8 hours apart"); those override the standard slots above. If a time falls outside the US slots, say so once and do it.
- Before showing a first draft, check it against points 1 to 5 and say so in the draft message. All four first drafts of 2026-11-22 needed a second round for these reasons.

## Idea Board (owner's standing instruction, 2026-11-23)
- This channel's video ideas live on its Idea Board: [Idea Board Business](https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN). The owner keeps, stars or drops ideas there; sessions add ideas and make the kept ones.
- **Hooks are written like titles (owner's standing instruction, 2026-11-25):** the hook, the first spoken line, states the video's promise as one short, concrete, surprising claim, the way the title does: no teasers ("then this"), no names the viewer does not know ("this man"), never the reveal. Often the title said aloud is the best hook. Why and how: `ideas/IDEA_BOARD.md`, "Hooks".
- For anything about ideas (adding or generating them, making the next videos, updating where an idea stands), use the `idea-board` skill and `ideas/IDEA_BOARD.md`. New videos come from kept ideas on the board, unless the owner asks for a specific topic.
- Only the owner keeps, stars, drops or restores ideas. Sessions never delete ideas, and keep each idea's status current as they work.
- **Every idea is unambiguous and new:** each card carries a `summary` that explains the idea on its own (a title is never enough), and nothing already published comes back: check the board, `videos/CATALOG.md` and the channel's real YouTube upload list (`ideas/youtube_uploads.sh`) before adding ideas and again before making one.
