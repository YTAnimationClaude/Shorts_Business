#!/usr/bin/env python3
"""Sound design: build/sfx.json (events emitted by the scene) -> build/sfx.wav, plus a quiet ambient bed.
All sounds are synthesised here, so there is nothing to license. Usage: .venv/bin/python pipeline/sfx.py videos/<slug>
"""
import json, os, sys
import numpy as np, soundfile as sf
SR = 48000
vdir = sys.argv[1]; build = os.path.join(vdir, "build")
spec = json.load(open(os.path.join(build, "sfx.json")))
N = int(spec["duration"] * SR) + SR
out = np.zeros((N, 2), dtype=np.float64)
rng = np.random.default_rng(3)

def env(n, a, r):  # attack / release in samples, smooth
    e = np.ones(n); a, r = min(a, n // 2), min(r, n // 2)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2; e[n - r:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2; return e
def sweep_noise(dur, f0, f1, q=2.0):
    """Noise through a band-pass whose centre sweeps f0->f1 (state-variable filter)."""
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); lo = bp = 0.0
    fc = np.geomspace(f0, f1, n)
    for i in range(n):
        f = 2 * np.sin(np.pi * fc[i] / SR); hi = x[i] - lo - bp / q; bp += f * hi; lo += f * bp; y[i] = bp
    return y / (np.abs(y).max() + 1e-9)
def tone(dur, f0, f1, shape=1.0):
    n = int(dur * SR); f = np.geomspace(f0, f1, n) if shape else np.full(n, f0); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def place(sig, t, gain, pan=0.0):
    i = int(t * SR); n = min(len(sig), N - i)
    if n <= 0: return
    out[i:i + n, 0] += sig[:n] * gain * (1 - max(0, pan)); out[i:i + n, 1] += sig[:n] * gain * (1 + min(0, pan))

# No dings (owner, 2026-11-26, apple-third-founder-800: "Remove dings"): a scene's "ding" events are dropped here,
# so no video gets the bell-like chime. Mark a number with a pop, thud or rise instead.
dropped = [e for e in spec["events"] if e["type"] == "ding"]
if dropped: print(f"sfx: {len(dropped)} 'ding' event(s) dropped (owner: no dings); use pop, thud or rise")
spec["events"] = [e for e in spec["events"] if e["type"] != "ding"]

for k, e in enumerate(spec["events"]):
    t, typ, dur = e["t"], e["type"], e.get("dur", 0.5); pan = 0.25 * (-1) ** k
    if typ == "whoosh":
        s = sweep_noise(dur + 0.3, 250, 2600) * env(int((dur + 0.3) * SR), int(dur * 0.7 * SR), int(0.3 * SR)); place(s, t, 0.20, pan)
    elif typ == "swish":
        s = sweep_noise(0.4, 900, 4200) * env(int(0.4 * SR), int(0.22 * SR), int(0.15 * SR)); place(s, t, 0.13, pan)
    elif typ == "pop":
        n = int(0.09 * SR); s = tone(0.09, 880, 420) * np.exp(-np.linspace(0, 7, n)); place(s, t, 0.22, pan)
    elif typ == "thud":
        n = int(0.32 * SR); s = tone(0.32, 120, 46) * np.exp(-np.linspace(0, 6, n)); s[:400] += rng.standard_normal(400) * 0.25 * np.linspace(1, 0, 400); place(s, t, 0.5)
    elif typ == "rise":
        n = int(dur * SR); s = (tone(dur, 330, 990) + 0.5 * tone(dur, 495, 1485)) * env(n, int(0.5 * n), int(0.12 * SR)); place(s, t, 0.07)
    elif typ == "beep":
        n = int(0.07 * SR); s = tone(0.07, 1760, 1760, 0) * env(n, 200, 600); place(s, t, 0.09, pan); place(s, t + 0.11, 0.09, pan)
    elif typ == "burn":
        s = sweep_noise(dur, 3000, 300, q=1.2) * env(int(dur * SR), int(0.1 * SR), int(0.5 * dur * SR)); place(s, t, 0.16, pan)

# ambient bed: slow evolving low chord + soft pulse. Reads as atmosphere, not as a song.
tt = np.arange(N) / SR; bed = np.zeros(N)
for f, a in [(73.42, 1.0), (110.0, 0.7), (146.83, 0.55), (220.0, 0.3), (329.63, 0.16), (440.0, 0.08)]:
    bed += a * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6)) * (0.75 + 0.25 * np.sin(2 * np.pi * rng.uniform(0.05, 0.16) * tt + rng.uniform(0, 6)))
pulse = np.zeros(N); step = int(SR * 60 / 104 / 2); pn = int(0.22 * SR)
for j, i in enumerate(range(0, N - pn, step)):
    f = [146.83, 220.0, 293.66, 220.0][j % 4]
    pulse[i:i + pn] += np.sin(2 * np.pi * f * np.arange(pn) / SR) * np.exp(-np.linspace(0, 9, pn)) * (1.0 if j % 4 == 0 else 0.6)
bed = bed / np.abs(bed).max() * 0.085 + pulse * 0.05
bed *= env(N, int(0.4 * SR), int(1.2 * SR))
out[:, 0] += bed; out[:, 1] += bed
out = out[: int(spec["duration"] * SR)]
sf.write(os.path.join(build, "sfx.wav"), np.clip(out, -1, 1).astype(np.float32), SR)
print(f"sfx: {len(spec['events'])} events, {len(out)/SR:.2f}s")
