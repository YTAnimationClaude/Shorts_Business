#!/usr/bin/env python3
"""Change the pace of an existing narration without re-generating it (no voice credits used).
Usage: .venv/bin/python pipeline/retime.py videos/<slug> 0.9     # 0.9 = 10% slower, 1.1 = 10% faster
Pitch is preserved. timing.json is scaled to match, so a rebuild with --no-tts re-times the visuals to the voice.
"""
import json, os, subprocess, sys
vdir, f = sys.argv[1], float(sys.argv[2]); b = os.path.join(vdir, "build")
src, tmp = os.path.join(b, "narration.wav"), os.path.join(b, "_retimed.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", f"rubberband=tempo={f:.4f}:pitchq=quality", "-ar", "24000", tmp], check=True)
os.replace(tmp, src)
t = json.load(open(os.path.join(b, "timing.json")))
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout)
for beat in t["beats"]:
    beat["start"], beat["end"] = round(beat["start"] / f, 3), round(beat["end"] / f, 3)
    for w in beat["words"]: w["t"], w["end"] = round(w["t"] / f, 3), round(w["end"] / f, 3)
t["duration"], t["wpm"] = round(dur, 3), round(t.get("wpm", 0) * f)
json.dump(t, open(os.path.join(b, "timing.json"), "w"), indent=1)
print(f"narration now {dur:.2f}s at {t['wpm']} words per minute")
