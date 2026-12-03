#!/usr/bin/env python3
"""Capacity and cleanup plan for the shared Idea Board dispatcher (ideas/DISPATCHER.md).

Usage: python3 ideas/dispatcher_plan.py <file with the list_sessions result>

The file is the one the list_sessions tool saved its result to (the tool result names it),
or any file holding that JSON. Prints one JSON object:
  active      worker sessions running now (tag idea-board-auto, bucket WORKING, not PENDING)
  stuck       ids of worker sessions PENDING for over 3 minutes, oldest first
  budget      20 - active, never below 0 (owner, 2026-11-27: up to 20 workers at once)
  archive     ids to archive now, oldest updated first, at most 40 (owner, 2026-11-29)
  rows        how many rows the file held
Rules for "archive": tagged idea-board-auto (or titled "Idea Board dispatcher"); not RUNNING, not PENDING, bucket not WORKING;
untouched for over 2 hours (workers) or 20 minutes (earlier dispatchers); never the newest
"Idea Board dispatcher" row (that is the session running this script).
"""
import json
import sys
from datetime import datetime, timedelta, timezone

MAX_WORKERS = 20
MAX_ARCHIVE = 40
TAG = "idea-board-auto"
DISPATCHER = "Idea Board dispatcher"


def load(path):
    raw = open(path, encoding="utf-8").read()
    start = raw.find('{"ccr"')
    if start < 0:
        start = raw.find("{")
    end = raw.rfind("}")
    data = json.loads(raw[start:end + 1])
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
    rows = load(sys.argv[1])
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
        if status(r).endswith(("RUNNING", "PENDING")) or bucket(r).endswith("WORKING"):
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
