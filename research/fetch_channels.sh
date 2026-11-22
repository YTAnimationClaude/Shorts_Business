#!/usr/bin/env bash
# Pull public title / view / duration metadata for reference channels (no video downloads).
# Usage: research/fetch_channels.sh  -> writes research/data/<handle>.<tab>.tsv
# Channels to study: research/channels.txt, one YouTube handle (without @) per line.
set -u
cd "$(dirname "$0")/data"
CHANNELS="$(grep -v '^#' ../channels.txt | tr '\n' ' ')"
fetch() {
  h="$1"; tab="$2"
  timeout 120 "${YTDLP:-yt-dlp}" --flat-playlist --playlist-end 80 \
    --print "%(id)s	%(title)s	%(view_count)s	%(duration)s" \
    "https://www.youtube.com/@$h/$tab" > "$h.$tab.tsv" 2>/dev/null
  [ -s "$h.$tab.tsv" ] || rm -f "$h.$tab.tsv"
}
export -f fetch
for c in $CHANNELS; do echo "$c videos"; echo "$c shorts"; done | xargs -P 6 -L 1 bash -c 'fetch "$0" "$1"'
