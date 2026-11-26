---
name: idea-board
description: Work with this channel's Idea Board (the page where the owner keeps or drops video ideas). Use when asked to add or generate ideas for the board, fill it, make the next videos from it, update an idea's status, or report what is on it.
---

# Idea Board

Read `ideas/IDEA_BOARD.md` first: it has this channel's board link, the fields and the status rules. Load the database tool with ToolSearch `select:ArtifactData`; every call takes the board's `url`.

**Automatic production (2026-11-26):** on this channel kept ideas are made by the automatic pipeline: build, Approve voice, one ElevenLabs take, Final check, publish, plus the feedback learner and the refill of new ideas. A session started with a `job=` line follows `ideas/AUTOMATION.md`, not Job 2 below; Job 2 is for a session the owner asks directly in chat.

## Job 1: add ideas ("fill the board with N ideas")
1. Read everything already there: `ArtifactData list` on `ideas` with `query.limit: 1000`, paging with `query.cursor` until there is no `next_cursor`. Also read `videos/CATALOG.md`, and run `ideas/youtube_uploads.sh` for every video actually on the channel (videos uploaded by hand are often missing from the catalog). Note every slug and topic, whatever its status: nothing already published or already on the board may come back, even under a different title.
2. Research and write the ideas. Each one: `title`, `summary` (2-4 plain sentences: who or what, where, when, what happens, the key number, so the owner can judge it without opening the source; a title alone is never enough), `hook` (written like a title: `ideas/IDEA_BOARD.md`, "Hooks"), `reveal` (held for the last line), `why` (the proven viral pattern, e.g. a comparable hit and its views), `source` and `source_url`, `seconds`, and a `rank` if you can order them. One surprising, checkable fact per idea, a real source, US-first wording, nothing that repeats the board or the catalog. Research subagents run on Opus 5.5 at high effort (CLAUDE.md, "Models").
3. Write them as new documents with `status: "new"`, `added` (now, ISO), `added_by` (this session's title), in `batch` calls of up to 50 (`op: "set"`, `collection: "ideas"`, `doc_id: <slug>`, no `if_version` for new documents).
4. Tell the owner how many were added, and give the board link.

For large numbers (hundreds), work in rounds of about 50-100, so the owner can start reviewing early and the quality stays even.

## Job 2: make the next videos ("make the next 5")
1. `ArtifactData query` on `ideas` with `where: [["status", "==", "kept"]]`. Take starred ones (`priority: true`) first, then the oldest `decided`. Skip anything with a `claimed_by`.
2. Check it was not published in the meantime (`ideas/youtube_uploads.sh`); if it was, put that in `note` and tell the owner instead of making it. Claim each one before starting: `update` with `if_version`, `{status: "in_production", claimed_by: <this session's title>, claimed_at: <now>, branch: <branch>, updated: <now>}`. If the version check fails, re-read; if someone else claimed it, take the next idea.
3. Read the owner's `note` on each idea and follow it.
4. Make each video with the `make-short` skill and every CLAUDE.md rule, one branch per video, slug = the idea's id.
5. When a draft is ready for review: `update` to `status: "draft"` with `draft_url` (where the owner can watch it) and `updated`. Stop and show the owner the drafts.
6. After the owner approves and it is posted: `status: "published"`, `video_url`, and the catalog row (CLAUDE.md, "Video catalog").
7. If an idea turns out wrong (the fact does not hold, no good source): put the reason in `note`, set it back to `kept` with `claimed_by` removed (`{"__delete__": true}`), and tell the owner. Never drop it yourself.

## Job 3: report
`list` the board and count by status; say how many are waiting for review, kept, in production, drafts and published, and give the link.
