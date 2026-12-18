#!/usr/bin/env bash
# One command from script to finished video.
#   pipeline/build.sh videos/<slug>            full quality
#   pipeline/build.sh videos/<slug> --draft    half resolution, for checking timing
#   pipeline/build.sh videos/<slug> --no-tts   keep the existing narration (only visuals changed)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; V="$(cd "$1" && pwd)"; shift || true
DRAFT=""; TTS=1
for a in "$@"; do case "$a" in --draft) DRAFT="--draft";; --no-tts) TTS=0;; esac; done
cd "$ROOT"
ENGINE=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]+'/script.json')).get('engine','kokoro'))" "$V")
TTS_SCRIPT=pipeline/tts.py; [ "$ENGINE" = elevenlabs ] && TTS_SCRIPT=pipeline/tts_eleven.py
# an approved narration saved next to the script is reused when --no-tts is given and build/ is empty
if [ "$TTS" = 0 ] && [ ! -f "$V/build/timing.json" ] && [ -f "$V/narration/timing.json" ]; then mkdir -p "$V/build"; cp "$V/narration/narration.wav" "$V/narration/timing.json" "$V/build/"; fi
if [ "$TTS" = 1 ] || [ ! -f "$V/build/timing.json" ]; then .venv/bin/python "$TTS_SCRIPT" "$V" 2>&1 | grep -v -i warning; fi
# Stutter check (owner, 2026-12-08): no short piece of a word left alone before a pause. It stops the build;
# fix by re-cutting the same take (HISTORY_ID=<id>, free), never a new take. STUTTER_OK=1 only to rebuild a video already published.
.venv/bin/python pipeline/stray_check.py "$V/build/narration.wav" "$V/build/timing.json" || [ "${STUTTER_OK:-}" = 1 ] || { echo "STOP: the narration stutters (see above): re-cut the same take so no word is split by a pause; never a new take" >&2; exit 1; }
node engine/render.js "$V" $DRAFT --jobs "$(nproc)"
.venv/bin/python pipeline/sfx.py "$V"
OUT="$V/build/$(basename "$V")${DRAFT:+.draft}.mp4"
# narration sits on top; sound effects and bed underneath; whole mix normalised to -14 LUFS (YouTube's reference level)
ffmpeg -y -loglevel error -i "$V/build/video_silent.mp4" -i "$V/build/narration.wav" -i "$V/build/sfx.wav" \
  -filter_complex "[1:a]aresample=48000,highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,pan=stereo|c0=c0|c1=c0[v];[2:a]volume=0.9[s];[v][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
echo "DONE $OUT"; ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$OUT"
