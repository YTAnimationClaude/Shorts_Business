# Reference-channel findings (snapshot 2026-11-16, from the first channel)

_General lessons from the research done for Map Says So across geography, history and science channels. The raw data is not included here; a new channel writes its own `research/FINDINGS.md` with `fetch_channels.sh` and `analyze.py`._

Source: public metadata (title, views, length) for the most recent ~80 uploads per tab of 35 channels, about 3,700 videos, pulled with `fetch_channels.sh` and summarised by `analyze.py`. No videos were downloaded or watched.

Limits: view counts are rounded and are a single snapshot; older uploads have had longer to collect views; every channel here is already a winner, so this shows what success looks like, not what causes it. Retention and click-through rates are private and are not in this data.

## Median views per upload

| Channel | Format | Median views | Median length |
|---|---|---|---|
| OverSimplified | Comedic stick-figure history | 40.0M | 18 min |
| Kurzgesagt | Flat-design science explainers | 8.5M | 12 min |
| Zack D. Films | 3D "what happens if" Shorts | 8.3M | Shorts |
| fern | Motion-graphics documentaries | 4.3M | 25 min |
| CGP Grey | Stick-figure explainers | 4.2M | 7 min |
| neo | 3D/motion-graphics explainers | 2.4M long, 3.7M Shorts | 12 min |
| Johnny Harris | Maps plus presenter | 3.6M | 31 min |
| BlueJay | Comedic illustrated history | 2.3M | 16 min |
| Historia Civilis | Minimal squares-on-maps history | 1.7M | 17 min |
| Wendover Productions | Logistics explainers | 1.5M | 22 min |
| RealLifeLore | Map-driven geopolitics | 1.4M | 39 min |
| MrSpherical | Countryball comedy | 1.1M long, 1.1M Shorts | 9 min |
| History Matters | 3-4 minute "why didn't X" | 0.9M | 4 min |
| Geography By Geoff | "Why nobody lives in X" | 0.65M | 17 min |
| Knowledgia | Animated-map history | 0.16M long, **1.8M Shorts** | 19 min |
| Extra History | Illustrated history | 0.33M long, **1.75M Shorts** | 18 min |
| Kings and Generals | Battle maps | 0.23M | 20 min |
| Simple History | Short animated explainers | 0.20M | 10 min |

## What the data says

1. **Topic beats title wording.** Inside a channel, title style ("Why…", "How…", numbers, questions, superlatives) moves views by roughly ±10-20%. Topic selection is the real lever.
2. **One repeatable question frame per channel.** Geography By Geoff's top five are all "Why nobody lives in X". History Matters is "Why didn't X do Y?". neo and fern are "How X found/caught Y". The frame is a promise the audience learns to expect.
3. **Map Shorts can outperform the same channel's long videos by about ten times** (Knowledgia 1.8M vs 155k; Extra History 1.75M vs 334k). Top map Shorts are single questions: "Why wasn't Portugal conquered by Spain?" (11M).
4. **Length is not penalised.** Videos under 5 minutes do slightly worse than their channel's median (0.86x); 45 minutes and over slightly better (1.18x). Long-form in these niches is typically 12-40 minutes.
5. **Series work in Shorts.** Extra History's best Shorts are named series ("Recently Deleted History", "Worst Dads in History").
6. **Comedy and character have the highest ceiling** (OverSimplified, BlueJay, MrSpherical), and are the hardest to do well with synthetic voice.
7. **Audiences are hostile to AI-made educational video.** BlueJay's "I am not AI" has 2.9M views; fern's "The Death of Educational Content on YouTube" has 11M. Accuracy, visible craft and cited sources are the defence; hiding AI use is not.

## What this means for us

- Lead with map-driven Shorts built on one checkable, surprising question each; use them to find topics that deserve a long video.
- Give each channel one question frame and its own visual identity.
- Every factual claim is sourced and, where possible, recomputed from data.
