#!/usr/bin/env python3
"""Capacity and cleanup plan for the shared Idea Board dispatcher (ideas/DISPATCHER.md).

Usage: python3 ideas/dispatcher_plan.py            (reads this session's last list_sessions result)
       python3 ideas/dispatcher_plan.py <file>     (a file holding that result)

With no argument the script finds the newest list_sessions result in this session's own
transcript (~/.claude/projects/*/*.jsonl), whether the tool showed it inline or saved it to a
file, so the dispatcher never copies the list by hand (2026-12-03: copying 100 rows by hand
stopped rounds). Prints one JSON object:
  active      worker sessions running now (tag idea-board-auto, bucket WORKING, not PENDING)
  stuck       ids of worker sessions PENDING for over 3 minutes, oldest first
  budget      20 - active, never below 0 (owner, 2026-11-27: up to 20 workers at once)
  archive     ids to archive now, oldest updated first, at most 40 (owner, 2026-11-29)
  rows        how many rows the file held
Rules for "archive": tagged idea-board-auto (or titled "Idea Board dispatcher"); not RUNNING, PENDING or already ARCHIVED, bucket not WORKING;
untouched for over 2 hours (workers) or 20 minutes (earlier dispatchers); never the newest
"Idea Board dispatcher" row (that is the session running this script).
"""
import glob
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone

MAX_WORKERS = 20
MAX_ARCHIVE = 40
TAG = "idea-board-auto"
DISPATCHER = "Idea Board dispatcher"


def last_list_result():
    """Text of the newest list_sessions tool result in this session's transcript."""
    files = [f for f in glob.glob(os.path.expanduser("~/.claude/projects/*/*.jsonl"))]
    if not files:
        sys.exit("no session transcript found; pass the file with the list_sessions result")
    path = max(files, key=os.path.getmtime)
    uses, text = set(), None
    for line in open(path, encoding="utf-8"):
        try:
            content = (json.loads(line).get("message") or {}).get("content")
        except (ValueError, AttributeError):
            continue
        if not isinstance(content, list):
            continue
        for b in content:
            if not isinstance(b, dict):
                continue
            if b.get("type") == "tool_use" and "list_sessions" in b.get("name", ""):
                uses.add(b.get("id"))
            elif b.get("type") == "tool_result" and b.get("tool_use_id") in uses:
                c = b.get("content")
                text = c if isinstance(c, str) else "".join(
                    x.get("text", "") for x in (c or []) if isinstance(x, dict))
    if not text:
        sys.exit("no list_sessions result in this session yet; call list_sessions first")
    return text


def parse(raw):
    start = raw.find('{"ccr"')
    if start < 0:
        start = raw.find("{")
    end = raw.rfind("}")
    try:
        if start < 0 or end < start:
            raise ValueError("no JSON")
        data = json.loads(raw[start:end + 1])
    except ValueError:
        # Saved to a file (the result names it, perhaps after a cut-off preview).
        for cand in re.findall(r"(/[^\s'\"`<>]+)", raw):
            cand = cand.rstrip(".,;:)")
            if os.path.isfile(cand):
                return parse(open(cand, encoding="utf-8").read())
        sys.exit("could not read the list_sessions result")
    data = data.get("ccr", data)
    return data.get("data", data if isinstance(data, list) else [])


def is_dispatcher(r):
    # Scheduled-task sessions get a marker before the task name ("\u26a1 Idea Board dispatcher").
    return (r.get("title") or "").strip().lstrip("\u26a1 ").startswith(DISPATCHER)


def when(value):
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None


def main():
    if len(sys.argv) > 1:
        rows = parse(open(sys.argv[1], encoding="utf-8").read())
    else:
        rows = parse(last_list_result())
    now = datetime.now(timezone.utc)
    # Dispatcher rounds are started by a scheduled task and may carry no tag; their title marks them.
    mine = [r for r in rows if TAG in (r.get("tags") or []) or is_dispatcher(r)]
    workers = [r for r in mine if not is_dispatcher(r)]
    dispatchers = sorted((r for r in mine if is_dispatcher(r)),
                         key=lambda r: r.get("created_at", ""))
    newest_dispatcher = dispatchers[-1]["id"] if dispatchers else None

    def status(r):
        return r.get("session_status", "")

    def bucket(r):
        return r.get("status_bucket", "")

    active = [r for r in workers if bucket(r).endswith("WORKING") and not status(r).endswith("PENDING")]
    stuck = sorted((r for r in workers if status(r).endswith("PENDING")
                    and (when(r.get("created_at")) or now) < now - timedelta(minutes=3)),
                   key=lambda r: r.get("created_at", ""))

    archive = []
    for r in mine:
        if r["id"] == newest_dispatcher:
            continue
        if status(r).endswith(("RUNNING", "PENDING", "ARCHIVED")) or bucket(r).endswith("WORKING"):
            continue
        idle = timedelta(minutes=20) if is_dispatcher(r) else timedelta(hours=2)
        updated = when(r.get("updated_at"))
        if updated and updated < now - idle:
            archive.append(r)
    archive.sort(key=lambda r: r.get("updated_at", ""))

    print(json.dumps({
        "active": len(active),
        "stuck": [r["id"] for r in stuck],
        "budget": max(0, MAX_WORKERS - len(active)),
        "archive": [r["id"] for r in archive[:MAX_ARCHIVE]],
        "rows": len(rows),
    }))


if __name__ == "__main__":
    main()
