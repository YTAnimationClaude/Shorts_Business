"""ElevenLabs text-to-speech client. The API key is injected by the session's network proxy,
so no key is read or stored here; the header below is a placeholder that the proxy replaces."""
import base64, json, os, subprocess, tempfile
import numpy as np, soundfile as sf

API = "https://api.elevenlabs.io"
HDR = ["-H", "xi-api-key: " + os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"), "-H", "Content-Type: application/json"]

def _curl(args):
    r = subprocess.run(["curl", "-sS", "-m", "180", *args], capture_output=True)
    if r.returncode: raise RuntimeError(r.stderr.decode()[:400])
    return r.stdout

def get(path): return json.loads(_curl([*HDR, API + path]))

def speak(text, voice_id, model="eleven_v4", settings=None, sr=24000, seed=None):
    """Returns (mono float32 audio at `sr`, words) where words = [(word, start_s, end_s)] as spoken, tags excluded."""
    if os.environ.get("ELEVENLABS_CONSENT") != "yes":
        raise RuntimeError("Generating speech spends ElevenLabs credits. Ask the owner for explicit consent in chat first "
                           f"(this request is about {len(text)} characters), then rerun with ELEVENLABS_CONSENT=yes.")
    body = {"text": text, "model_id": model}
    if settings: body["voice_settings"] = settings
    if seed is not None: body["seed"] = seed
    raw = _curl([*HDR, "-X", "POST", "-d", json.dumps(body), f"{API}/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_192"])
    d = json.loads(raw)
    if "audio_base64" not in d: raise RuntimeError(json.dumps(d)[:600])
    with tempfile.TemporaryDirectory() as tmp:
        mp3, wav = os.path.join(tmp, "a.mp3"), os.path.join(tmp, "a.wav")
        open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", str(sr), wav], check=True)
        audio, _ = sf.read(wav, dtype="float32")
    return audio, _words(d.get("normalized_alignment") or d.get("alignment") or {}), d

def _words(al):
    """Character timings from the service -> [(word, start_s, end_s)], with [tags] left out."""
    words, cur, t0, t1, depth = [], "", None, None, 0
    for ch, a, b in zip(al.get("characters", []), al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])):
        if ch == "[": depth += 1
        if depth == 0 and not ch.isspace():
            if not cur: t0 = a
            cur += ch; t1 = b
        elif cur: words.append((cur, t0, t1)); cur = ""
        if ch == "]": depth = max(0, depth - 1)
    if cur: words.append((cur, t0, t1))
    return words

def from_history(history_id, sr=24000):
    """Fetch a take that was already generated (free: no credits, no consent needed). Returns (audio, words, item)."""
    item = get(f"/v1/history/{history_id}")
    al = (item.get("alignments") or {}); al = dict(al.get("normalized_alignment") or al.get("alignment") or {})
    st, en = al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
    if any(e < s for s, e in zip(st, en)):      # the history stores each character's duration in the "end" field
        al["character_end_times_seconds"] = [s + e for s, e in zip(st, en)]
    with tempfile.TemporaryDirectory() as tmp:
        mp3, wav = os.path.join(tmp, "a.mp3"), os.path.join(tmp, "a.wav")
        open(mp3, "wb").write(_curl([HDR[0], HDR[1], f"{API}/v1/history/{history_id}/audio"]))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", str(sr), wav], check=True)
        audio, _ = sf.read(wav, dtype="float32")
    return audio, _words(al), item
