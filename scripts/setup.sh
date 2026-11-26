#!/usr/bin/env bash
# Rebuild the toolchain in a fresh container. Needs: node 22+, python 3.11+, ffmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."
export HF_HUB_DISABLE_XET=1   # model downloads from huggingface.co work in cloud sessions only without Xet (pipeline/tts.py sets it too)
(cd engine && npm install --silent)
[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip -q install kokoro-onnx soundfile faster-whisper numpy yt-dlp
mkdir -p assets/models
REL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s assets/models/kokoro-v1.0.onnx ] || curl -sSL -o assets/models/kokoro-v1.0.onnx $REL/kokoro-v1.0.onnx
[ -s assets/models/voices-v1.0.bin ] || curl -sSL -o assets/models/voices-v1.0.bin $REL/voices-v1.0.bin
echo "setup ok"
