#!/usr/bin/env python3
"""Audition reel: the same lines in several voices, at the channel's narration pace.
Usage: .venv/bin/python pipeline/voice_samples.py [voice_or_blend ...]   -> output/voice-samples.mp3
A blend is written like am_michael:0.5+bm_george:0.5
"""
import os, sys, subprocess
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
k = Kokoro(os.path.join(ROOT, "assets/models/kokoro-v1.0.onnx"), os.path.join(ROOT, "assets/models/voices-v1.0.bin"))
SR = 24000
LINE = "This is the loneliest place on Earth, and the closest people to it are usually in space. It's called Point Nemo, the spot in the ocean farthest from any land."
DEFAULT = ["am_michael", "am_fenrir", "am_puck", "am_onyx", "am_echo", "am_liam", "bm_george", "bm_fable", "bm_daniel", "af_heart", "af_bella", "bf_emma",
           "am_michael:0.5+bm_george:0.5", "am_fenrir:0.6+am_onyx:0.4"]
def style(spec):
    if "+" not in spec and ":" not in spec: return spec
    parts = [(n, float(w or 1)) for n, _, w in (x.strip().partition(":") for x in spec.split("+"))]
    tot = sum(w for _, w in parts); return sum(k.get_voice_style(n) * (w / tot) for n, w in parts)
out, gap = [], np.zeros(int(0.45 * SR), dtype=np.float32)
for i, spec in enumerate(sys.argv[1:] or DEFAULT, 1):
    tag, _ = k.create(f"Voice {i}.", voice="af_heart", speed=1.0, lang="en-us")
    a, _ = k.create(LINE, voice=style(spec), speed=1.36, lang="en-us")
    out += [tag.astype(np.float32), gap[: SR // 4], a.astype(np.float32), gap]
    print(f"Voice {i}: {spec}")
os.makedirs(os.path.join(ROOT, "output"), exist_ok=True)
wav = os.path.join(ROOT, "output/voice-samples.wav"); sf.write(wav, np.concatenate(out), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "loudnorm=I=-16:TP=-1.5", "-b:a", "128k", wav[:-4] + ".mp3"], check=True); os.remove(wav)
