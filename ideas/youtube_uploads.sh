#!/usr/bin/env bash
# Print every video on this channel's YouTube: one line per video,
#   UPLOAD <tab> id <tab> date <tab> privacy <tab> length <tab> title
# The date is UTC (e.g. 2026-11-27T18:00:00Z, the release time of a scheduled video): convert it to
# Europe/Berlin before comparing it with publish_at or the posting slots.
# It runs the publishing workflow in its read-only "uploads" mode (nothing is posted) and reads the log.
# If that run does not start or finish, it tries once more with a longer wait.
#   ideas/youtube_uploads.sh            (repository taken from the git remote)
#   ideas/youtube_uploads.sh owner/repo
set -euo pipefail
repo="${1:-$(git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')}"
wf=$(gh api "repos/$repo/actions/workflows" --jq '.workflows[] | select(.name=="Publish videos") | .id')
runs="repos/$repo/actions/workflows/$wf/runs?event=workflow_dispatch&per_page=1"

attempt() {   # $1 = how many 5-second checks to wait for the run to finish
  local before run job out
  before=$(gh api "$runs" --jq '.workflow_runs[0].id // 0') || return 1
  gh api -X POST "repos/$repo/actions/workflows/$wf/dispatches" -f ref=main -f 'inputs[mode]=uploads' >/dev/null || return 1
  run=$before
  for _ in $(seq 1 30); do sleep 4; run=$(gh api "$runs" --jq '.workflow_runs[0].id // 0') || run=$before; [ "$run" != "$before" ] && break; done
  [ "$run" = "$before" ] && { echo "The uploads run did not start." >&2; return 1; }
  for _ in $(seq 1 "$1"); do [ "$(gh api "repos/$repo/actions/runs/$run" --jq .status)" = completed ] && break; sleep 5; done
  [ "$(gh api "repos/$repo/actions/runs/$run" --jq .conclusion)" = success ] || { echo "The uploads run did not finish." >&2; return 1; }
  job=$(gh api "repos/$repo/actions/runs/$run/jobs" --jq '.jobs[0].id') || return 1
  out=$(gh api "repos/$repo/actions/jobs/$job/logs" | grep -E "UPLOAD|videos$|not set up|ERROR" | sed -E 's/^[0-9TZ:.-]+ //') || true
  [ -n "$out" ] || { echo "The uploads run printed no list." >&2; return 1; }
  printf '%s\n' "$out"
}

attempt 60 || { echo "Trying once more in 60 seconds ..." >&2; sleep 60; attempt 180; } || {
  echo "Could not read the upload list; try again later." >&2; exit 1; }
