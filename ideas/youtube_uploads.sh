#!/usr/bin/env bash
# Print every video on this channel's YouTube: one line per video,
#   UPLOAD <tab> id <tab> date <tab> privacy <tab> length <tab> title
# It runs the publishing workflow in its read-only "uploads" mode (nothing is posted) and reads the log.
#   ideas/youtube_uploads.sh            (repository taken from the git remote)
#   ideas/youtube_uploads.sh owner/repo
set -euo pipefail
repo="${1:-$(git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')}"
wf=$(gh api "repos/$repo/actions/workflows" --jq '.workflows[] | select(.name=="Publish videos") | .id')
before=$(gh api "repos/$repo/actions/runs?event=workflow_dispatch&per_page=1" --jq '.workflow_runs[0].id // 0')
gh api -X POST "repos/$repo/actions/workflows/$wf/dispatches" -f ref=main -f 'inputs[mode]=uploads' >/dev/null
run=$before
for _ in $(seq 1 30); do sleep 4; run=$(gh api "repos/$repo/actions/runs?event=workflow_dispatch&per_page=1" --jq '.workflow_runs[0].id'); [ "$run" != "$before" ] && break; done
[ "$run" = "$before" ] && { echo "The uploads run did not start; try again in a minute." >&2; exit 1; }
for _ in $(seq 1 60); do [ "$(gh api "repos/$repo/actions/runs/$run" --jq .status)" = completed ] && break; sleep 5; done
job=$(gh api "repos/$repo/actions/runs/$run/jobs" --jq '.jobs[0].id')
gh api "repos/$repo/actions/jobs/$job/logs" | grep -E "UPLOAD|videos$|not set up|ERROR" | sed -E 's/^[0-9TZ:.-]+ //'
