# Follow That Dollar

Animated Shorts about business and money: one thing you already know, one number that does not add up, and where the money really goes. Channel bible: `channels/follow-that-dollar/BRAND.md`. This repository was made from the Shorts template: script -> voice -> code-rendered animation -> sound -> finished MP4 -> posted to YouTube, Instagram and TikTok.

## Start a new channel
1. On GitHub: this repository -> **Use this template -> Create a new repository**, name it `Shorts_<Niche>`, **Private**.
2. Give Claude access to the new repository (https://github.com/settings/installations -> Claude -> Configure -> Repository access).
3. Start a Claude session on the new repository in the **youtube-god** environment (it has the ElevenLabs key and the video tools) and say: *"Set up this channel: <niche>."* The `new-channel` skill takes it from there.

## What's inside

| Path | What it is |
|---|---|
| `CLAUDE.md` | Standing rules for every channel: models, voice and credit consent, 216 wpm narration, US-first audience and posting times, publishing only on the owner's yes |
| `.claude/skills/make-short/` | How to make one Short, topic to post file, with the rules learned so far |
| `.claude/skills/new-channel/` | How to turn this template into a channel |
| `engine/` | Renderer: a scene is `draw(ctx, t)`; frames are piped to ffmpeg. `lib/style.js` channel look, `lib/captions.js` word-synced captions, `lib/globe.js` and `lib/flags.js` maps |
| `pipeline/` | `tts.py` free local voice, `tts_eleven.py` ElevenLabs voice with word timing, `sfx.py` sound design, `build.sh` runs everything |
| `publish/` | Publishing hub (GitHub Actions): YouTube, Instagram Reels, TikTok drafts. Setup in `publish/README.md` |
| `research/` | `fetch_channels.sh` + `analyze.py` study reference channels listed in `channels.txt`; general lessons in `FINDINGS-reference-2026-11.md` |
| `channels/_template/BRAND.md` | Channel bible to copy and fill in |
| `assets/fonts/` | Fonts (SIL Open Font License) |
| `scripts/setup.sh` | Rebuilds the toolchain on a fresh machine (node, Python venv, voice model) |

```bash
scripts/setup.sh                                 # once per fresh machine
node engine/render.js videos/<slug> --sheet 18   # contact sheet for visual review
pipeline/build.sh videos/<slug>                  # script.json + scene.js -> build/<slug>.mp4
python3 -m unittest publish/test_publish.py      # publishing tests
```

Licences: map data is Natural Earth (public domain); fonts are SIL OFL; the free voice model is Kokoro-82M (Apache-2.0); all sound is synthesised in `pipeline/sfx.py`.

Improving the template: changes made in a channel repository do not flow back by themselves. When something proves itself in one channel (a rule, a fix), copy it here too so new channels start with it.
