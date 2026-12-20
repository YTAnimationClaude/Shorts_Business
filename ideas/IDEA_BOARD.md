# Idea Board

**This channel's board:** [Idea Board Follow That Dollar](https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN) — `https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN`

The Idea Board is a page where the owner reviews video ideas for this channel: one tap to **Keep**, **★ Priority** or **Drop**. Claude sessions fill it with ideas and produce the kept ones. The owner works on the page; sessions work on its database with the `ArtifactData` tool (load it with ToolSearch: `select:ArtifactData`). The `idea-board` skill (`.claude/skills/idea-board/`) walks through each job step by step.

**Automatic production, the fast flow (owner, 2026-12-06):** every kept idea is made automatically, voiced with one ElevenLabs take and scheduled on YouTube at the next free slot (03:00, 11:00 or 19:00 Central European time, one every 8 hours), with no review: the owner's **Keep** is the consent for the take and the yes to publish. The statuses and fields are in `ideas/AUTOMATION.md`, the complete instruction for those sessions; the daily round (once a day at 07:13 CET since 2026-12-17, replacing the hourly dispatcher; `ideas/AUTOMATION.md`, job `round`) starts one worker session per job, and a learner every 3 days (job `learn`). (Until 2026-12-03 the channel had the review flow: free-voice draft, Approve voice, one take, Final check, Approve & publish.) A chat request such as "make the next 5" also queues builds through the board (the `idea-board` skill, Job 2), never the old manual draft flow. The board's page source is `ideas/idea-board.html`.

## The data

One collection, `ideas`, one document per idea. The document id is the idea's **slug** (lowercase letters, digits and dashes, e.g. `einstein-brain`), and it is the same slug as the video's folder `videos/<slug>/` and branch once it is made.

| Field | Who writes it | Meaning |
|---|---|---|
| `title` | Claude | Working title, as it could appear on YouTube |
| `summary` | Claude | **Required.** 2-4 plain sentences that make the idea unambiguous on their own: who or what, where, when, what happens, and the key number. The owner decides from the card alone, so a title is never enough. |
| `hook` | Claude | The first spoken line, written like a title (see "Hooks" below) |
| `reveal` | Claude | The fact held back for the last line (CLAUDE.md, "Retention") |
| `why` | Claude | Why it can go viral: the proven pattern or comparable hit |
| `source`, `source_url` | Claude | Where the main fact can be checked |
| `series` | Claude | Which of the five series in `BRAND.md` it belongs to |
| `checked`, `careful` | Claude | What was checked when the idea was added, and what to be careful with when the script is written |
| `seconds` | Claude | Expected length |
| `rank` | Claude | 1 = most promising; the board shows To review in this order, and the automatic keep (from 2026-12-12) takes the lowest |
| `added`, `added_by` | Claude | ISO time; the session that added it |
| `status` | see below | `new`, `kept`, `dropped`, `in_production`, `published` (`ideas/AUTOMATION.md`); `voice_review`, `voicing`, `final_review`, `revising`, `publishing` and `draft` are from the old flows and no longer used |
| `priority` | owner | `true` when starred |
| `note`, `note_at` | owner | Free text for Claude: an angle, a change, why it was dropped. **Read it before making the video.** The board records when it was saved in `note_at`; every build reads it and follows it. Messages for the owner go in `error`, not here. |
| `decided`, `updated` | page / Claude | ISO times |
| `branch` | Claude | The video's branch (`short-<slug>`) |
| `yt_description`, `pinned_comment`, `episode` | Claude | The video's description and pinned comment; `episode` = the video folder when it differs from the slug |
| `publish_when` | owner / Claude | A time the owner named for this one video (`"now"` or "YYYY-MM-DD HH:MM"); it wins over the next free slot |
| `video_url`, `youtube_id`, `yt_title`, `publish_at`, `publish_at_utc` | Claude | The published video and when it went public (Central European time and UTC) |
| `kept_by` | Claude | `"auto"` when the automation kept it (from 2026-12-12; the `check` job until 2026-12-17, the daily round since); absent when the owner did |
| `error` | Claude | Anything the owner must read or decide, in plain words (shown on the card) |
| `job`, `job_requested`, `worker`, `worker_started`, `heartbeat`, `progress`, `restarts`, `queue_failed`, `voice_take_started`, `upload_note`, `thumbnail_note` | board / Claude | The automatic job and the session doing it (`ideas/AUTOMATION.md`) |
| `claimed_by`, `claimed_at`, `draft_url` | legacy | The earlier manual flow; the pipeline uses `worker`, `worker_started` and `preview_url` (`ideas/AUTOMATION.md`) |

**Status flow:** `new` → owner: Keep (the consent for the video's one ElevenLabs take and the yes to publish it) or Drop → `kept` → automatic: `in_production` (made, voiced, handed to the hub) → `published` (shown as Scheduled until `publish_at_utc`) (details: `ideas/AUTOMATION.md`).
- Only the owner moves an idea out of `new`, and only the owner drops or restores ideas, except the automatic keep from 2026-12-12 (the `check` job until 2026-12-17, the daily round since) (owner, 2026-12-06, as on Glass Gearbox and Lobe & Behold), and the learner (job `learn`; owner, 2026-12-17: "whatever they want full power"), which may keep, drop with a written reason (`dropped_by: "learn"`, `drop_reason`), restore, rewrite, re-rank or add ideas. No other session stars or drops an idea.
- Claude sets `new` (when adding); the pipeline statuses are set by the board and the worker sessions as `ideas/AUTOMATION.md` says. If a video cannot be made, write the reason in `error` (the owner sees it on the card); do not delete the idea.
- Never delete documents: the board is the record of what was considered.

## Hooks: write them like titles (owner's standing instruction, 2026-11-25)
The owner found that the titles on the Idea Board work better as openings than the hooks did. Why: a good title states the whole promise of the video in one short, concrete, surprising claim ("The CIA turned a cat into a spy"), so the viewer knows at once what they will get and wants it. Many hooks were teasers that promise nothing ("Then this.", "Worse followed.", "He kept going."), or opened on a name nobody knows ("Betty Lou Oliver survived the plane..."). The owner's own fixes show the target: "he lost two fingers, then hung from a clock"; "the Civil War started and ended at his house"; "don't say his name, say this man". So the hook, the first spoken line, is written like a title:
1. **State the promise as a claim.** The single most surprising thing the video is about, the thing the title promises, said as a plain statement of fact. A question only when the question itself is the surprise ("Why is Greenland covered in ice?").
2. **Concrete and complete.** Who or what, plus the astonishing thing, with the number or detail that makes it land. No vague teasers ("then this", "it gets worse", "you won't believe what happened").
3. **No unknown names.** "This man", "a 15-year-old", "a baker", "this town" until the name means something to the viewer. Famous names (Lincoln, Einstein, the CIA, Texas) stay: they are part of the surprise.
4. **Short and sayable:** about 5 to 12 words, two or three seconds aloud, easy to say.
5. **Often the title itself, said aloud, is the best hook**: then use it. When the title is a label or a question, turn it into the claim it promises. The hook may say more than the title, never less.
6. **Never the reveal.** The answer stays for the last line (CLAUDE.md, Retention). When the answer goes against what viewers assume, the hook says that surprise outright as a claim, and only the exact figure is held back: "Most of the money on the Las Vegas Strip doesn't come from gambling", not "How much of Las Vegas's money comes from gambling?"; the last line then gives the number ("Only 26 cents of every dollar came from gambling"). Owner's note on vegas-strip-gambling-share (2026-11-26): "Say in the hook, most las vegas money do not come from gambling". When a session rewrites the hook in the script, it also writes the new hook into the idea's `hook` field (old one in `hook_previous`), so the card shows what is spoken.

7. **On Follow That Dollar, the household name comes first** (learn, 2026-12-18: every video over 1,000 views opened its title on a brand or name everyone knows: "Pepsi went bankrupt ...", "Subway's footlong ...", "Hasbro's toys ...", "Sony was offered ...", "Disney doesn't make ..."; titles that hid the subject behind "One food ...", "This island ...", "Thieves stole ...", "One line in your iPhone's settings ..." or named no brand at all got 5 to 386 views in the same weeks). The title and the hook name the company, product or famous person in their first three words, and that name is one an American viewer knows without help. Never hide the subject to make a riddle: the puzzle is the twist about the brand, not which brand it is. Point 3 still holds for people nobody knows. **The brand should be something the viewer buys, eats, uses or watches** (learn, 2026-12-20: in the same week AriZona's 99-cent can, Costco's $1.50 hot dog, the Super Bowl halftime, Pepsi and Nike's sneaker got 871 to 1,078 views, while Microsoft's and EA's revenue mix, Sega and Nvidia, Excite, Google.com's domain and George Lucas's contract got 80 to 453): open on the product or price itself when it is the famous part ("AriZona iced tea has cost 99 cents for 30 years"), and prefer a claim to a question ("DoorDash keeps how much of your $40 order?" got 250).

The first spoken line of the video is the idea's hook, so this rule also applies when a session writes the script. When a hook was rewritten under this rule, the old one is kept in the field `hook_previous`.

## Rules for every session
- **Writes need the version.** Read an idea (`get`, `list` or `query`) and pass its `version` as `if_version` on every `update`. Creating a new idea needs none. Write up to 50 ideas per `batch`.
- **No repeats, and never anything already published.** Before adding ideas, read the whole board (`list`, paging with `query.cursor`), `videos/CATALOG.md`, and the channel's real YouTube upload list: `ideas/youtube_uploads.sh` prints every video on the channel (it runs the publishing workflow's read-only `uploads` mode; videos uploaded by hand are often missing from the catalog). Skip anything that covers the same story or fact, in any status, including dropped ideas, even if the title is different. Check the upload list again right before making a video.
- **Ideas follow the channel's rules:** one surprising, checkable fact; a reveal that can be held for the end; US-first wording (CLAUDE.md). Each needs a real source.
- **One worker per job.** Videos are started through the board's job queue (`ideas/AUTOMATION.md`, "How a worker starts"): a worker marks the idea with `worker` and `worker_started` before it works, so two sessions never make the same idea.
- **Keep the board current.** Update the status the moment it changes, so the owner always sees where every idea is.

## Making a new board (new channel)
`ideas/idea-board.html` is the page. Publish it with the Artifact tool as a new artifact titled `Idea Board <Channel>` (replace `__CHANNEL__`, `__REPO__` in the file; publish; then put the new link in `__URL__` and in this file's first line, and publish again), `icon: "lightbulb"`, `capabilities: {"db": {}}`. Then add the link to `CLAUDE.md`, "Idea Board".
