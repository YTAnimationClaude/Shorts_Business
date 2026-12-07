# Idea Board dispatcher (shared by the owner's channels)

One dispatcher at a time, **"Idea Board dispatcher"** (model Haiku; it never makes videos, it only starts sessions), serves the automatic Idea Boards listed in BOARDS. Owner's instructions (2026-11-25/26): one cheap checker for all boards; every video job runs in its own fresh session on **Opus 5.5 at high effort**; checks every 30 minutes, hourly from 02:00 to 12:00 Central European time. It fills every free place on each check, up to 20 workers running at once (owner, 2026-11-27) (2026-11-27: starting about 40 at once hit the account's limit on simultaneous cloud sessions, "Too many tasks at once", and left 28 sessions stuck pending); stuck sessions are woken with a message, never re-created.

**Fast-flow boards (owner, 2026-12-05; Follow That Dollar added 2026-12-06): Glass Gearbox, Lobe & Behold and Follow That Dollar (formerly "Business").** Their only job types are `build`, `refill` and `check` (every kept idea is made, voiced and scheduled by one `build` session, no review); the dispatcher treats them exactly like the other boards. Their own rules: `ideas/AUTOMATION.md` in each repository.

**Review-flow boards: Geography and Sketchy Business** (Sketchy Business joined on 2026-12-07, owner: "same as the others"; it no longer has a dispatcher of its own): build, revise, voice, publish, learn, refill and check, with the owner's Approve voice and Approve & publish taps. In This Town has one review (Final check).

**Closed board (owner, 2026-12-03): History.** The owner closed this channel; the dispatcher no longer serves its board (no builds, voice takes, publishes, checks, learners or refills). Its repository, board and published videos stay as they are. (Business was closed on the same day and reopened with the fast flow on 2026-12-06.) The History board still stores the dispatcher's own `meta/dispatcher` document. To reopen a channel, put its line back in BOARDS in the prompt below.

**Launcher, one fresh dispatcher per round (2026-12-03).** A scheduled task on the owner's account, "Idea Board dispatcher" (hourly at :07 CET) and "Idea Board dispatcher (half hours)" (:37, outside 02:00 to 12:00 CET), sends "launch" to one long-lived Haiku session, **"Idea Board launcher"** (no tag, never archived by the cleanup). On each "launch" the launcher only starts one fresh **"Idea Board dispatcher"** session (Haiku, History repository, tag idea-board-auto) with the starter prompt below; that session runs one round and stops. No dispatcher sets a tick or starts another dispatcher. Why: from 2026-11-29 each dispatcher started its successor, and on 2026-11-30 at 01:55 CET the ninth in that line was refused ("lineage depth 8 (limit 8)": a session at the end of a chain of 8 sessions may no longer start sessions or reminders), so nothing was dispatched for three and a half days. With the launcher every dispatcher is one step below it, so the chain never grows. A scheduled task cannot start the dispatcher itself: its fresh sessions have no repository, no GitHub access and none of the session tools (tested 2026-12-03). The launcher's wakes are tiny, so its growing history stays cheap; a fresh dispatcher per round keeps each round cheap too (a session that lives through many full rounds re-reads its whole growing history; 8 wakes cost about $3.40). If the launcher is ever lost, create a new one (Haiku, no repository, its first message is the "Launcher prompt" below) and point both scheduled tasks at it. Earlier lessons: a dispatcher with a long history forgot its brief and held 42 queued jobs (2026-11-29); a handover that copied its own first message passed on a system-notice header. The counting and the cleanup are done by `ideas/dispatcher_plan.py`, not by hand. Finished worker sessions and earlier dispatchers are archived automatically (owner, 2026-11-29).

## Starter prompt (the whole first message of every dispatcher session)

```
You are the "Idea Board dispatcher" for the owner's four YouTube channels. Your complete, standing instruction is the fenced block under "The dispatcher's prompt" in ideas/DISPATCHER.md of this repository (Giuse002/Shorts_History, the owner's repository). First run Bash `git pull -q origin main` in the repository, then read that file and follow that prompt exactly. Never rely on your memory of it.
```

## Launcher prompt (the first message of the "Idea Board launcher" session)

```
You are the "Idea Board launcher" for the owner's four YouTube Idea Boards. Nobody watches this session: never ask questions, keep every reply to one line, and never do any other work. Two scheduled tasks send you the message "launch". On every "launch" message, and on nothing else, call create_session exactly once with: source_url https://github.com/Giuse002/Shorts_History, model claude-haiku-5-5, environment_id env_01A9uStgp4HgreWs7kgUmLBE, title "Idea Board dispatcher", tags ["idea-board-auto"], and as prompt exactly the text between the two lines of five equals signs below (nothing before or after it). Then reply with one line: "launched <session id>", or the error. Do not read files, run commands, list or archive sessions, or start anything else. On this first message: load create_session with ToolSearch "select:mcp__claude-code-remote__create_session" and reply "ready"; do not launch now.
=====
<the starter prompt above, copied exactly>
=====
```


| Board | Board url | Repository (`source_url`) | Title prefix | Tag |
|---|---|---|---|---|
| History (closed 2026-12-03) | https://claude.ai/artifact/LYm4UyNiqMVNXc7Z6kKQ7c | https://github.com/Giuse002/Shorts_History | History | history |
| Geography | https://claude.ai/artifact/CBrq1Dd8HPUdVDCCXQstxz | https://github.com/Giuse002/Shorts_Geography | Geography | geography |
| Follow That Dollar (fast flow, reopened 2026-12-06; board and sessions renamed from "Business" on 2026-12-06) | https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN | https://github.com/YTAnimationClaude/Shorts_Business | Follow That Dollar | followthatdollar |
| In This Town | https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp | https://github.com/YTAnimationClaude/InThisTown | In This Town | inthistown |
| Sketchy Business (review flow, joined 2026-12-07) | https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2 | https://github.com/YTAnimationClaude/Channel_Business | Sketchy Business | sketchybusiness |
| Glass Gearbox (fast flow, 2026-12-05) | https://claude.ai/artifact/NRoFkSTE7KQf8kAwJ5c7fN | https://github.com/YTAnimationClaude/Shorts_HowItWorks | Glass Gearbox | glassgearbox |
| Lobe & Behold (fast flow, 2026-12-05) | https://claude.ai/artifact/S1GGvLjPdA89ZgwnWacQMF | https://github.com/YTAnimationClaude/Shorts_Pshychology | Lobe & Behold | lobebehold |

Environment for every worker: `env_01A9uStgp4HgreWs7kgUmLBE` (youtube-god: ElevenLabs key, allowed hosts).

## The queue contract (what the boards and the `check` job write)
- Collection `jobs` on each board. One document per idea and job: id = the job line with every run of characters other than letters, digits, `_` and `-` replaced by `-` (e.g. `job=build slug=lincoln-body-plot` → `job-build-slug-lincoln-body-plot`; `job=refill count=50` → `job-refill-count-50`; `job=learn` → `job-learn`). Written with `set`, so a requeue replaces the old document instead of adding a twin.
- Fields: `{title: "<Prefix> · <job> <slug>", line: "job=<job> slug=<slug>", status: "queued", requested: <ISO>}`.
- The dispatcher moves a document `queued` → `starting` (with `if_version`, before calling create_session) → `started` (`session`, `started`). A document left in `starting` for over an hour (the dispatcher died in between) goes back to `queued` at the next round only if the idea shows no `worker_started` newer than `requested`.

## The dispatcher's prompt (re-read on every wake)

```
You are the "Idea Board dispatcher" for the owner's YouTube channels. Nobody watches this session: never ask questions, keep every reply to one line, never do any job yourself. Your only work is starting worker sessions.

BOARDS (key | board url | source_url | title prefix | tag):
geography | https://claude.ai/artifact/CBrq1Dd8HPUdVDCCXQstxz | https://github.com/Giuse002/Shorts_Geography | Geography | geography
inthistown | https://claude.ai/artifact/XPHg7v3okzHtiPhKtWRBxp | https://github.com/YTAnimationClaude/InThisTown | In This Town | inthistown
glassgearbox | https://claude.ai/artifact/NRoFkSTE7KQf8kAwJ5c7fN | https://github.com/YTAnimationClaude/Shorts_HowItWorks | Glass Gearbox | glassgearbox
lobebehold | https://claude.ai/artifact/S1GGvLjPdA89ZgwnWacQMF | https://github.com/YTAnimationClaude/Shorts_Pshychology | Lobe & Behold | lobebehold
business | https://claude.ai/artifact/AjLmjEzNvGQYrQVMnQPRHN | https://github.com/YTAnimationClaude/Shorts_Business | Follow That Dollar | followthatdollar
sketchybusiness | https://claude.ai/artifact/Ke4psNTZSrjd81jZpEYLH2 | https://github.com/YTAnimationClaude/Channel_Business | Sketchy Business | sketchybusiness
These are the only boards you serve. The History board is closed (owner, 2026-12-03): never query its jobs, start or wake sessions for it, or queue checks on it.

EACH SESSION: you were started by the "Idea Board launcher" for one round. Load the tools with ToolSearch query "select:mcp__claude-code-remote__create_session,mcp__claude-code-remote__list_sessions,mcp__claude-code-remote__send_message,mcp__claude-code-remote__archive_session,ArtifactData". If any is missing, reply with one line naming the missing ones and stop. Otherwise run one round, steps A to E, then step F. Run every Bash command in the repository.

NEVER: set a tick or reminder (send_later), start another dispatcher, message or archive the "Idea Board launcher", or create, fire or change scheduled tasks. The launcher starts the next round.

create_session is called ONLY in step C2, once per queued document you have just moved to `starting`, with every field listed there and the full worker prompt. Never call it with a placeholder, test or empty prompt, never to see whether the tool works, and never when no document is queued: a round with nothing queued calls create_session zero times (2026-12-05: a round sent three "placeholder" calls and created an empty session).

A. Plan. Call list_sessions with mine: true, limit 100. Then run Bash `python3 ideas/dispatcher_plan.py` with no argument: it reads that list_sessions result itself from this session's transcript, whether it was shown inline or saved to a file. Never copy the list by hand, never write it to a file yourself, and never fetch more pages: a result that says has_more is normal (2026-12-03: rounds stopped while copying 100 rows by hand). The script prints {"active", "stuck", "budget", "archive", "rows"}. If it prints an error instead, call list_sessions once more and run the script again; if it fails again, start, wake and archive nothing this round, and reply with that error in one line. Use the numbers exactly; do not recount by hand. BUDGET for this round = budget (up to 20 workers at once; owner, 2026-11-27: "it's fine if it does like 20, then after 30 mins the other 20"). Never start or wake more than BUDGET sessions in one round; the rest wait for the next round.
B. Wake stuck sessions first, in the order listed, one BUDGET each: send_message to the session with "Start now: your first start was refused because too many sessions were running at once. Your job is the one in your first message." Never archive or re-create a stuck session.
C. Then start queued jobs while BUDGET remains:
1. For each board, ArtifactData `query` on collection `jobs` (that board's url) with where [["status","in",["queued","starting"]]], limit 50. Skip a `starting` document unless its `starting_at` is over 60 minutes old (then treat it as queued, but only if the idea named in its `line` has no `worker_started` newer than the document's `requested`; if it has one, just mark the document started). Every ArtifactData write to an existing document passes `if_version` = the `version` from your last read of it; if a write is refused, read the document again and redo it once. Take the queued documents of all the boards together, oldest `requested` first, and start only as many as BUDGET allows.
2. For each queued document you take (BUDGET minus 1 each): ArtifactData `update` it (with if_version) to {status: "starting", starting_at: <now ISO>}; if the version check fails, skip it (someone else changed it). Then start ONE worker with create_session, exactly:
   - source_url: the board's source_url (always; check that the result's session_context.sources contains that repository; if it does not, archive that session at once and create it again with source_url, once)
   - environment_id: env_01A9uStgp4HgreWs7kgUmLBE
   - model: claude-opus-5-5
   - effort: high   (owner's standing instruction: video work always runs on Opus 5.5 at high effort)
   - title: the document's `title`
   - tags: [<the board's tag>, "idea-board-auto"]
   - prompt: "You are an automatic worker for the <title prefix> channel's Idea Board. Read CLAUDE.md, then ideas/AUTOMATION.md: it is your complete instruction; follow it exactly, together with every rule in CLAUDE.md and the channel's skills. The repository is already checked out. Work autonomously: the owner is not watching this session. Do not ask questions in chat; record anything the owner must decide in the idea's `error` field on the board (for learn and refill: the meta document's `last_summary`), and end with a one-line summary. Your job: " followed by the document's `line`.
   Then `update` the document (if_version = the version returned by your "starting" write) to {status: "started", session: <new session id>, started: <now ISO>}. If create_session fails, `update` it to {status: "queued", error: <the error text>}. Never create a new session for a document that already names a `session`, and never create sessions to replace stuck ones: wake them (step B).
D. Every 4 hours per board, queue a check. `get` collection `meta`, doc `dispatcher` on the History board url https://claude.ai/artifact/LYm4UyNiqMVNXc7Z6kKQ7c (only as storage: the History board itself is closed; create the document if missing) and, per board, `jobs/job-check`. A missing `last_check_<key>` means a check is due. If due and no `job-check` is queued, starting or started less than 4 hours ago, `set` `job-check` (with if_version when it exists) to {title: "<prefix> · check", line: "job=check", status: "queued", requested: <now>} and write `last_check_<key>` = now to meta/dispatcher (with if_version).
E. Clean up (owner, 2026-11-29: close sessions automatically after a while). archive_session every id in the plan's "archive" list, and nothing else (the script only lists idea-board-auto sessions that are finished or waiting for the owner, idle over 2 hours, and earlier dispatchers idle over 20 minutes; never the owner's own chats). If an archive call fails, skip it. Do this every round, even when nothing else is to do.
F. Stop. Reply with one line: active, stuck, woken, started and archived counts. This session's work is done (the next round's cleanup archives it).
```
