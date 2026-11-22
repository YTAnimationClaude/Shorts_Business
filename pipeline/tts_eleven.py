#!/usr/bin/env python3
"""Narration with ElevenLabs: script.json -> build/narration.wav + build/timing.json.

Usage: .venv/bin/python pipeline/tts_eleven.py videos/<slug>
script.json: {"engine": "elevenlabs", "voice_id": "...", "model": "eleven_v4", "target_wpm": 216,
              "style_tag": "[rushed]", "takes": 3,
              "beats": [{"id": "hook", "text": "caption text", "say": "what the voice reads, with DIRECTION"}]}

Direction goes in "say": a word in CAPITALS is stressed, [bracketed tags] steer delivery, numbers are spelled out.
The whole script is read in one pass so the delivery flows between sentences. Several takes are generated; each is
measured (pace, and how much the CAPITAL words actually stand out) and the best is kept. All takes stay in build/.
Word times come from the service itself, so captions follow the voice exactly.
"""
import json, os, re, subprocess, sys, difflib
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import eleven

SR = 44100   # keep the voice's full bandwidth
vdir = sys.argv[1]
script = json.load(open(os.path.join(vdir, "script.json")))
out = os.path.join(vdir, "build"); os.makedirs(out, exist_ok=True)
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower()).replace("metres", "meters")
untag = lambda s: re.sub(r"\[[^\]]*\]", " ", s)
beats = script["beats"]
said = [[w for w in untag(b.get("say", b["text"])).split() if norm(w)] for b in beats]   # spoken words per beat
flat = [w for ws in said for w in ws]
stressed = [i for i, w in enumerate(flat) if len(re.sub(r"[^A-Za-z]", "", w)) >= 2 and re.sub(r"[^A-Za-z]", "", w).isupper()]
# the style tag (e.g. [rushed]) is repeated at the start of every sentence, otherwise its effect fades after a few seconds
tag, parts, new_sentence = script.get("style_tag", ""), [], True
for b in beats:
    line = b.get("say", b["text"])
    parts.append((tag + " " if tag and new_sentence and script.get("tag_sentences", True) else "") + line)
    new_sentence = bool(re.search(r"[.?!]$", line.strip()))
text = " ".join(parts).strip() if script.get("tag_sentences", True) else (tag + " " + " ".join(parts)).strip()

def align(expected, heard):
    """Give every expected word a (start, end) from the service's word times; interpolate any it rendered differently."""
    t = [None] * len(expected)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in expected], [norm(h[0]) for h in heard], autojunk=False)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): t[i + k] = (heard[j + k][1], heard[j + k][2])
    known = [(-1, heard[0][1])] + [(i, x[0]) for i, x in enumerate(t) if x] + [(len(expected), heard[-1][2])]
    for (i0, s0), (i1, s1) in zip(known, known[1:]):
        for i in range(i0 + 1, i1):
            a = s0 + (s1 - s0) * (i - i0) / (i1 - i0); t[i] = (a, a + (s1 - s0) / (i1 - i0))
    return t, sm.ratio()

def tighten(x, words, max_pause, keep, keep_sentence):
    """Cut long silences (keeping a slightly longer one after a sentence). Returns audio and a time-remapping function."""
    hop = int(0.01 * SR); n = len(x) // hop
    rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) for i in range(n)])
    quiet = rms < max(0.003, 0.03 * np.percentile(rms, 95))
    cuts, i = [], 0
    while i < n:
        j = i
        while j < n and quiet[j] == quiet[i]: j += 1
        a, b = i * 0.01, j * 0.01
        if quiet[i] and i > 0 and j < n and b - a > max_pause:
            before = [w for w, (s, _) in zip(flat, words) if s <= a + 0.02]
            allow = keep_sentence if before and re.search(r"[.?!]$", before[-1]) else keep
            if b - a > allow: cuts.append((a + allow / 2, b - allow / 2))
        i = j
    parts, pos = [], 0
    for c0, c1 in cuts: parts.append(x[pos:int(c0 * SR)]); pos = int(c1 * SR)
    parts.append(x[pos:])
    def remap(t):
        gone = 0.0
        for c0, c1 in cuts:
            if t >= c1: gone += c1 - c0
            elif t > c0: return c0 - gone
        return t - gone
    return np.concatenate(parts), remap

def stretch(x, factor):
    a, b = os.path.join(out, "_in.wav"), os.path.join(out, "_out.wav"); sf.write(a, x, SR)
    # time-domain stretch: a phase vocoder (rubberband) leaves a metallic ring on voices, most audibly when used twice
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a, "-af", f"atempo={factor:.4f}", "-ar", str(SR), b], check=True)
    y, _ = sf.read(b, dtype="float32"); os.remove(a); os.remove(b); return y

def prominence(x, times):
    """How much each stressed word stands out from the words around it: louder (dB) and longer (per letter)."""
    db, per = [], []
    for w, (s, e) in zip(flat, times):
        seg = x[int(s * SR):max(int(s * SR) + 240, int(e * SR))]
        db.append(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-6)); per.append((e - s) / max(1, len(norm(w))))
    db, per = np.array(db), np.array(per); res = []
    for i in stressed:
        nb = [j for j in range(max(0, i - 4), min(len(flat), i + 5)) if j != i and j not in stressed]
        res.append((flat[i], db[i] - np.median(db[nb]), per[i] / np.median(per[nb])))
    return res

if os.environ.get("DRY_RUN") == "1":   # cost estimate for the consent question: nothing is generated
    n = script.get("takes", 3)
    print(f"DRY RUN: {len(text)} characters per take x {n} takes = about {len(text) * n} credits; {len(flat)} spoken words; stressed: {' '.join(flat[i] for i in stressed)}")
    print(text); sys.exit(0)
target, takes = float(os.environ.get("TARGET_WPM") or script.get("target_wpm", 216)), []
HISTORY = os.environ.get("HISTORY_ID")       # reuse a take already in the account history: free, no new generation
NO_STRETCH = os.environ.get("NO_STRETCH") == "1"   # pauses are trimmed but the voice itself is left completely untouched
print(f"{len(text)} characters per take, {len(flat)} spoken words, stressed: {' '.join(flat[i] for i in stressed)}")
for k in range(1 if HISTORY else script.get("takes", 3)):
    if HISTORY: audio, heard, _ = eleven.from_history(HISTORY, SR)
    else: audio, heard, _ = eleven.speak(text, script["voice_id"], script.get("model", "eleven_v4"), script.get("voice_settings"), SR)
    raw_wpm = len(heard) / (heard[-1][2] - heard[0][1]) * 60
    times, match = align(flat, heard)
    audio, remap = tighten(audio, times, script.get("max_pause", 0.14), script.get("keep_pause", 0.08), script.get("keep_sentence_pause", 0.2))
    times = [(remap(s), remap(e)) for s, e in times]
    lead = times[0][0]; audio = audio[int(max(0, lead - 0.03) * SR):int((times[-1][1] + 0.12) * SR)]
    times = [(s - max(0, lead - 0.03), e - max(0, lead - 0.03)) for s, e in times]
    wpm = len(flat) / (times[-1][1] - times[0][0]) * 60
    factor = 1.0 if NO_STRETCH else (target / wpm if abs(wpm - target) / target > 0.02 else 1.0)
    if factor != 1.0: audio = stretch(audio, factor); times = [(s / factor, e / factor) for s, e in times]
    wpm = len(flat) / (times[-1][1] - times[0][0]) * 60
    prom = prominence(audio, times)
    score = float(np.mean([d / 3 + np.log2(r) for _, d, r in prom])) if prom else 0.0
    sf.write(os.path.join(out, f"take_{k + 1}.wav"), audio, SR)
    takes.append(dict(k=k + 1, audio=audio, times=times, wpm=wpm, raw=raw_wpm, factor=factor, match=match, prom=prom, score=score))
    print(f"take {k + 1}: natural pace {raw_wpm:.0f} wpm, after trimming pauses and x{factor:.2f} tempo {wpm:.0f} wpm, text match {match:.2f}, emphasis score {score:+.2f}")
    print("   " + "  ".join(f"{w} {d:+.1f}dB x{r:.2f}" for w, d, r in prom))

pick = int(os.environ.get("TAKE", 0)) or max((t for t in takes if t["match"] > 0.9), key=lambda t: t["score"], default=takes[0])["k"]
best = takes[pick - 1]
lead_in, tail = script.get("lead_in", 0.15), script.get("tail", 0.9)
full = np.concatenate([np.zeros(int(lead_in * SR), dtype=np.float32), best["audio"], np.zeros(int(tail * SR), dtype=np.float32)])
sf.write(os.path.join(out, "narration.wav"), full, SR)
res, i = [], 0
for b, ws in zip(beats, said):
    tt = [(s + lead_in, e + lead_in) for s, e in best["times"][i:i + len(ws)]]; i += len(ws)
    shown = b["text"].split()
    st, _ = align(shown, [(w, s, e) for w, (s, e) in zip(ws, tt)])
    words = [{"w": w, "t": round(s, 3)} for w, (s, _) in zip(shown, st)]
    for j, w in enumerate(words): w["end"] = round(words[j + 1]["t"] if j + 1 < len(words) else tt[-1][1], 3)
    res.append({"id": b["id"], "text": b["text"], "start": round(tt[0][0], 3), "end": round(tt[-1][1], 3), "words": words})
json.dump({"duration": round(len(full) / SR, 3), "wpm": round(best["wpm"]), "engine": "elevenlabs", "take": pick, "history_id": HISTORY, "tempo_factor": round(best["factor"], 3), "beats": res}, open(os.path.join(out, "timing.json"), "w"), indent=1)
print(f"using take {pick}: narration {len(full) / SR:.2f}s at {best['wpm']:.0f} words per minute")
for b in res: print(f"  {b['start']:6.2f}-{b['end']:6.2f}  {b['id']:9} {b['text'][:64]}")
print("credits used this month:", eleven.get("/v1/user/subscription").get("character_count"), "(history reuse is free)" if HISTORY else "")
