#!/usr/bin/env python3
"""Narration: script.json -> build/narration.wav + build/timing.json (beat and word times).

Usage: .venv/bin/python pipeline/tts.py videos/<slug>
script.json: {"voice": "am_michael", "target_wpm": 260, "gap": 0.07, "lead_in": 0.1, "tail": 0.8,
              "beats": [{"id": "hook", "text": "caption text", "say": "optional respelling for the voice", "gap": 0.2}]}

- target_wpm: the voice speed is adjusted until spoken words / narration minutes lands on the target
  (spoken words are counted from "say", so "2,688" counts as the seven words actually said).
- Pauses inside a beat are shortened, the way an editor cuts breaths.
- Timing comes from the audio itself, so visuals are always cut to the voice, never the reverse.
- Each beat is transcribed back; a low match score means the voice garbled it at this speed.
"""
import os
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # before any huggingface/faster_whisper/kokoro import: cloud sessions reach huggingface.co only without the Xet download backend
import json, os, re, sys, difflib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vdir = sys.argv[1]
script = json.load(open(os.path.join(vdir, "script.json")))
out = os.path.join(vdir, "build"); os.makedirs(out, exist_ok=True)
kokoro = Kokoro(os.path.join(ROOT, "assets/models/kokoro-v1.0.onnx"), os.path.join(ROOT, "assets/models/voices-v1.0.bin"))
SR = 24000
voice, gap = os.environ.get("VOICE") or script.get("voice", "am_michael"), script.get("gap", 0.16)  # VOICE=... auditions another voice without editing the script
target = script.get("target_wpm")
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower()).replace("metres", "meters")
spoken_words = sum(len([w for w in b.get("say", b["text"]).split() if norm(w)]) for b in script["beats"])

def resolve_voice(spec):
    """'am_michael' -> that voice; 'am_michael:0.6+bm_george:0.4' -> a weighted blend of voices."""
    if "+" not in spec and ":" not in spec: return spec
    parts = [(n, float(w or 1)) for n, _, w in (x.strip().partition(":") for x in spec.split("+"))]
    total = sum(w for _, w in parts)
    return sum(kokoro.get_voice_style(n) * (w / total) for n, w in parts)

def trim(x, thresh=0.004, pad=0.02):
    idx = np.where(np.abs(x) > thresh)[0]
    if not len(idx): return x
    return x[max(0, idx[0] - int(pad * SR)): min(len(x), idx[-1] + int(pad * SR))]

def tighten(x, max_pause, keep, thresh=0.006):
    """Shorten silent runs longer than max_pause down to `keep` seconds."""
    hop = int(0.01 * SR); n = len(x) // hop
    quiet = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) < thresh for i in range(n)])
    parts, i = [], 0
    while i < n:
        j = i
        while j < n and quiet[j] == quiet[i]: j += 1
        seg = x[i * hop:(j * hop if j < n else len(x))]
        if quiet[i] and (j - i) * 0.01 > max_pause:
            k = int(keep * SR / 2); seg = np.concatenate([seg[:k], seg[-k:]])
        parts.append(seg); i = j
    return np.concatenate(parts) if parts else x

def plain(s):
    """An ElevenLabs "say" line read by Kokoro: [tags] dropped, stressed CAPITALS back to lower case (Kokoro spells them out)."""
    s = re.sub(r"\[[^\]]*\]", " ", s)
    return re.sub(r"\b[A-Z][A-Z']+\b", lambda m: m.group(0).lower(), s).strip()

def synth(speed):
    clips = []
    for b in script["beats"]:
        audio, sr = kokoro.create(plain(b.get("say", b["text"])), voice=resolve_voice(b.get("voice", voice)), speed=min(2.0, speed * b.get("speed", 1.0)), lang="en-us")
        assert sr == SR
        clips.append(tighten(trim(audio.astype(np.float32)), script.get("max_pause", 0.12), script.get("keep_pause", 0.07)))
    total = sum(len(c) / SR + b.get("gap", gap) for c, b in zip(clips, script["beats"])) - script["beats"][-1].get("gap", gap)
    return clips, spoken_words / (total / 60)

speed = script.get("speed", 1.0)
clips, wpm = synth(speed)
if target:
    for _ in range(4):
        if abs(wpm - target) / target < 0.02 or speed >= 2.0: break
        speed = min(2.0, speed * target / wpm); clips, wpm = synth(speed)
print(f"voice speed {speed:.2f} -> {wpm:.0f} words per minute ({spoken_words} spoken words)")

whisper = WhisperModel("base.en", device="cpu", compute_type="int8")
chunks, beats, t = [np.zeros(int(script.get("lead_in", 0.0) * SR), dtype=np.float32)], [], script.get("lead_in", 0.0)
scores = []
for b, audio in zip(script["beats"], clips):
    dur = len(audio) / SR
    a16 = np.interp(np.arange(0, len(audio), SR / 16000), np.arange(len(audio)), audio).astype(np.float32)
    segs, _ = whisper.transcribe(a16, word_timestamps=True, language="en")
    heard = [w for s in segs for w in s.words if norm(w.word)]
    shown = b["text"].split()
    # intelligibility: does the transcript match what was meant to be said?
    said = [norm(w) for w in plain(b.get("say", b["text"])).split() if norm(w)]
    score = max(difflib.SequenceMatcher(None, said, [norm(w.word) for w in heard]).ratio(),
                difflib.SequenceMatcher(None, [norm(w) for w in shown], [norm(w.word) for w in heard]).ratio())
    scores.append(score)
    # caption timing: exact time for every caption word the transcript matched, interpolated in between
    starts = [None] * len(shown)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in shown], [norm(w.word) for w in heard], autojunk=False)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): starts[i + k] = heard[j + k].start
    known = [(-1, 0.0)] + [(i, s) for i, s in enumerate(starts) if s is not None] + [(len(shown), dur)]
    for (i0, s0), (i1, s1) in zip(known, known[1:]):
        for i in range(i0 + 1, i1): starts[i] = s0 + (s1 - s0) * (i - i0) / (i1 - i0)
    starts = np.maximum.accumulate(np.clip(starts, 0, dur)) if shown else []
    words = [{"w": w, "t": round(t + float(s), 3)} for w, s in zip(shown, starts)]
    for i, w in enumerate(words): w["end"] = round(words[i + 1]["t"] if i + 1 < len(words) else t + dur, 3)
    beats.append({"id": b["id"], "text": b["text"], "start": round(t, 3), "end": round(t + dur, 3), "match": round(score, 2), "words": words})
    g = b.get("gap", gap)
    chunks += [audio, np.zeros(int(g * SR), dtype=np.float32)]
    t += dur + g
chunks.append(np.zeros(int(script.get("tail", 0.6) * SR), dtype=np.float32))
full = np.concatenate(chunks)
sf.write(os.path.join(out, "narration.wav"), full, SR)
json.dump({"duration": round(len(full) / SR, 3), "wpm": round(wpm), "voice_speed": round(speed, 3), "beats": beats}, open(os.path.join(out, "timing.json"), "w"), indent=1)
print(f"narration {len(full)/SR:.2f}s, {len(beats)} beats, intelligibility {np.mean(scores):.2f} (lowest {min(scores):.2f})")
for b in beats: print(f"  {b['start']:6.2f}-{b['end']:6.2f}  {b['match']:.2f}  {b['id']:9} {b['text'][:64]}")
