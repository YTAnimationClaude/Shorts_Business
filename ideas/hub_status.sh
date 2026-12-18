#!/usr/bin/env bash
# Is the publishing hub able to run? Prints one line and exits 0 when it can, 1 when GitHub stopped it.
#   hub ok (last run <id> <conclusion> <time>)
#   hub down: <GitHub's reason> (since <time of the first failed run in a row>)
# Read-only: it looks at the latest runs of the "Publish videos" workflow (.github/workflows/publish.yml)
# and at the annotation GitHub writes on a job that was never started. GitHub stopped this account's
# Actions runs on 2026-12-17 at 20:28 UTC ("recent account payments have failed or your spending limit
# needs to be increased"); only the owner can fix that (GitHub, Settings, Billing and plans).
# A run that failed for any other reason (a YouTube error inside a job that ran) counts as "hub ok".
#   ideas/hub_status.sh            (repository taken from the git remote)
#   ideas/hub_status.sh owner/repo
# (learn, 2026-12-18)
set -uo pipefail
repo="${1:-$(git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')}"
runs=$(gh api "repos/$repo/actions/workflows/publish.yml/runs?per_page=10" \
  --jq '.workflow_runs[] | [.id, .status, (.conclusion // ""), .created_at] | @tsv') || { echo "hub unknown: GitHub did not answer"; exit 2; }
down_since=""; reason=""
while IFS=$'\t' read -r id status concl created; do
  [ -z "$id" ] && continue
  [ "$status" != completed ] && continue
  if [ "$concl" = failure ]; then
    job=$(gh api "repos/$repo/actions/runs/$id/jobs" --jq '.jobs[0] | [.id, (.steps | length)] | @tsv' 2>/dev/null) || job=""
    jid=${job%%$'\t'*}; steps=${job##*$'\t'}
    if [ -n "$jid" ] && [ "$steps" = 0 ]; then
      msg=$(gh api "repos/$repo/check-runs/$jid/annotations" --jq '.[0].message // ""' 2>/dev/null)
      if [ -n "$msg" ]; then reason=$msg; down_since=$created; continue; fi
    fi
  fi
  # the newest run that actually ran ends the search
  if [ -n "$reason" ]; then echo "hub down: $reason (since $down_since)"; exit 1; fi
  echo "hub ok (last run $id $concl $created)"; exit 0
done <<< "$runs"
if [ -n "$reason" ]; then echo "hub down: $reason (since $down_since or earlier)"; exit 1; fi
echo "hub unknown: no finished run in the last 10"; exit 2
