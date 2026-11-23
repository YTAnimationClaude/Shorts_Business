# Idea Board

**This channel's board:** [Idea Board Business](https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN) — `https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN`

The Idea Board is a page where the owner reviews video ideas for this channel: one tap to **Keep**, **★ Priority** or **Drop**. Claude sessions fill it with ideas and produce the kept ones. The owner works on the page; sessions work on its database with the `ArtifactData` tool (load it with ToolSearch: `select:ArtifactData`). The `idea-board` skill (`.claude/skills/idea-board/`) walks through each job step by step.

## The data

One collection, `ideas`, one document per idea. The document id is the idea's **slug** (lowercase letters, digits and dashes, e.g. `einstein-brain`), and it is the same slug as the video's folder `videos/<slug>/` and branch once it is made.

| Field | Who writes it | Meaning |
|---|---|---|
| `title` | Claude | Working title, as it could appear on YouTube |
| `summary` | Claude | **Required.** 2-4 plain sentences that make the idea unambiguous on their own: who or what, where, when, what happens, and the key number. The owner decides from the card alone, so a title is never enough. |
| `hook` | Claude | The first spoken line |
| `reveal` | Claude | The fact held back for the last line (CLAUDE.md, "Retention") |
| `why` | Claude | Why it can go viral: the proven pattern or comparable hit |
| `source`, `source_url` | Claude | Where the main fact can be checked |
| `seconds` | Claude | Expected length |
| `rank` | Claude | Optional: lower = more promising; the board shows ideas to review in this order |
| `added`, `added_by` | Claude | ISO time; the session that added it |
| `status` | see below | `new`, `kept`, `dropped`, `in_production`, `draft`, `published` |
| `priority` | owner | `true` when starred |
| `note` | owner | Free text for Claude: an angle, a change, why it was dropped. **Read it before making the video.** |
| `decided`, `updated` | page / Claude | ISO times |
| `claimed_by`, `claimed_at`, `branch` | Claude | Which session is making it, since when, on which branch |
| `draft_url`, `video_url` | Claude | Link to the draft for review; the published video |

**Status flow:** `new` → owner: `kept` or `dropped` → Claude: `in_production` → `draft` → `published`.
- Only the owner moves an idea out of `new`, and only the owner drops or restores ideas. Claude never keeps, stars or drops an idea itself.
- Claude sets `new` (when adding) and `in_production`, `draft`, `published`. If the owner rejects a draft or the video cannot be made, write `note` and ask the owner; do not delete the idea.
- Never delete documents: the board is the record of what was considered.

## Rules for every session
- **Writes need the version.** Read an idea (`get`, `list` or `query`) and pass its `version` as `if_version` on every `update`. Creating a new idea needs none. Write up to 50 ideas per `batch`.
- **No repeats, and never anything already published.** Before adding ideas, read the whole board (`list`, paging with `query.cursor`), `videos/CATALOG.md`, and the channel's real YouTube upload list: `ideas/youtube_uploads.sh` prints every video on the channel (it runs the publishing workflow's read-only `uploads` mode; videos uploaded by hand are often missing from the catalog). Skip anything that covers the same story or fact, in any status, including dropped ideas, even if the title is different. Check the upload list again right before making a video.
- **Ideas follow the channel's rules:** one surprising, checkable fact; a reveal that can be held for the end; US-first wording (CLAUDE.md). Each needs a real source.
- **Claim before you make.** Set `in_production` with `claimed_by` before starting a video, so two sessions never make the same idea. Skip ideas another session claimed.
- **Keep the board current.** Update the status the moment it changes, so the owner always sees where every idea is.

## Making a new board (new channel)
`ideas/idea-board.html` is the page. Publish it with the Artifact tool as a new artifact titled `Idea Board <Channel>` (replace `__CHANNEL__`, `__REPO__` in the file; publish; then put the new link in `__URL__` and in this file's first line, and publish again), `icon: "lightbulb"`, `capabilities: {"db": {}}`. Then add the link to `CLAUDE.md`, "Idea Board".
