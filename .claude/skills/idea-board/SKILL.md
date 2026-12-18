---
name: idea-board
description: Work with this channel's Idea Board (the page where the owner keeps or drops video ideas). Use when asked to add or generate ideas for the board, fill it, make the next videos from it, update an idea's status, or report what is on it.
---

# Idea Board

Read `ideas/IDEA_BOARD.md` first: it has this channel's board link, the fields and the status rules. Load the database tool with ToolSearch `select:ArtifactData`; every call takes the board's `url`.

**Automatic production, the fast flow (owner, 2026-12-06):** on this channel every kept idea is made by one automatic `build` session: made, voiced with one ElevenLabs take (the owner's Keep is the consent) and scheduled at the next free slot (03:00, 11:00, 19:00 CET), with no review; plus the data-based refill of new ideas and a learner every 3 days, all started by the daily round (once a day at 07:13 CET since 2026-12-17, replacing the hourly dispatcher and the daily check; `ideas/AUTOMATION.md`, job `round`). A session started with a `job=` line follows `ideas/AUTOMATION.md`. A chat request to make videos also goes through the board (Job 2).

## Job 1: add ideas ("fill the board with N ideas")
1. Read everything already there: `ArtifactData list` on `ideas` with `query.limit: 1000`, paging with `query.cursor` until there is no `next_cursor`. Also read `videos/CATALOG.md`, and run `ideas/youtube_uploads.sh` for every video actually on the channel (videos uploaded by hand are often missing from the catalog). Note every slug and topic, whatever its status: nothing already published or already on the board may come back, even under a different title.
2. Research and write the ideas. Each one: `title`, `summary` (2-4 plain sentences: who or what, where, when, what happens, the key number, so the owner can judge it without opening the source; a title alone is never enough), `hook` (written like a title: `ideas/IDEA_BOARD.md`, "Hooks"), `reveal` (held for the last line), `why` (the proven viral pattern, e.g. a comparable hit and its views), `source` and `source_url`, `seconds`, and a `rank` if you can order them. One surprising, checkable fact per idea, a real source, US-first wording, nothing that repeats the board or the catalog. Research subagents run on Opus 5.5 at high effort (CLAUDE.md, "Models").
3. Write them as new documents with `status: "new"`, `added` (now, ISO), `added_by` (this session's title), in `batch` calls of up to 50 (`op: "set"`, `collection: "ideas"`, `doc_id: <slug>`, no `if_version` for new documents).
4. Tell the owner how many were added, and give the board link.

For large numbers (hundreds), work in rounds of about 50-100, so the owner can start reviewing early and the quality stays even.

## Job 2: make the next videos ("make the next 5")
On this channel videos are made by the automatic pipeline, also when the owner asks in chat: queue the builds on the board instead of making the drafts in the chat session.
1. `ArtifactData list` the board. Take `kept` ideas without a `job`: starred ones (`priority: true`) first, then the oldest `decided`, as many as asked. At most 6 are made at once by the automatic starts (`ideas/AUTOMATION.md`); when the owner asks for specific videos in chat, queue them anyway and say how many are being made.
2. Check each was not published in the meantime (`ideas/youtube_uploads.sh`, `videos/CATALOG.md`); if it was, put that in `error` and tell the owner instead of queueing it.
3. Queue each one: `update` (with `if_version`) `{status: "in_production", job: "build", job_requested: <now>, updated: <now>}` with `worker`, `worker_started`, `progress` and `error` removed (`{"__delete__": true}`), then `set` its document in collection `jobs` with the fixed id `job-build-slug-<slug>`: `{title: "Follow That Dollar · build <slug>", line: "job=build slug=<slug>", status: "queued", requested: <now>}` (the queue contract in `ideas/DISPATCHER.md` in Shorts_History). The next daily round (07:13 CET, up to 24 hours later) starts one Opus 5.5 high worker per job; when the owner wants them started now, this chat session starts each one itself exactly as `ideas/AUTOMATION.md`, round, "Starting a session" says (marking its `jobs` document `started`). Each finished video is scheduled at the next free slot (no review).
4. Tell the owner which ideas were queued and give the board link.
- Legacy: the statuses `draft` and the fields `claimed_by`, `claimed_at` and `draft_url` belong to the earlier manual flow (a chat session made the draft and set `draft`). Older ideas may still carry them; new work does not use them.
- If an idea turns out wrong (the fact does not hold, no good source): put the reason in `error`, set it back to `kept` with `job` removed, and tell the owner. Never drop it yourself.

## Job 3: report
`list` the board and count by status; say how many are waiting for review, kept, in production, being made, with an `error`, and published, and give the link.
