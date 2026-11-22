# Findings: business and finance Shorts (snapshot 2026-11-22)

## The answer in short

1. **The Shorts that win in this niche are about one thing the viewer already knows (a Big Mac, a Costco hot dog, a movie ticket, a famous founder) plus one number that does not add up.** Advice, news and market commentary lose, almost without exception.
2. **The best format for us is "Follow the dollar":** every video takes one familiar price, company or deal, follows the money on screen, drawn to scale, and ends on where it really goes. That last line is the reveal, so the format fits the channel's retention rule by construction.
3. **A flat 2D channel can win from a standing start.** Monkey Economics (flat cartoon, started 2025, 41 Shorts) has a median of 927,000 views per Short. The pure chart-and-map explainers have left Shorts; the 2D channels that work have a recurring character and a story.
4. **Story, not advice.** Since July 2026 YouTube does not monetise templated videos or AI narrators that give financial tips. A narrator who tells a sourced business story with a different picture every time is on the safe side of both rules.
5. **Shorts will not pay by themselves.** Finance Shorts earn a few cents per thousand views, and from February 2027 YouTube requires 10 million Shorts views every 90 days for any Shorts revenue. Shorts are how the channel finds its audience and its topics; the money is in long videos, sponsors and affiliates built on the Shorts that hit.

## What was studied

- **Channel data:** public titles, view counts and lengths for the most recent uploads (up to 80 per tab) of 76 business, finance and style-reference channels: about 9,000 videos, of which about 4,100 are Shorts. Pulled with `fetch_channels.sh`; summarised with `analyze.py` and `topics.py`. No videos were downloaded or watched.
- **Niche study:** a web study of who wins business Shorts in 2025-26 and with which titles (channel pages and vidIQ's public pages, read 2026-11-22).
- **Platform study:** what YouTube, TikTok and Instagram have said officially about ranking, view counting, monetisation and AI content, plus the larger third-party datasets.

**Limits.** View counts are rounded and are one snapshot; older uploads have had longer to collect views; every channel here is already a winner. Retention and "viewed vs swiped away" are private. YouTube publishes no numeric targets for Shorts, so every percentage quoted online is a creator's or a vendor's figure. Two official posts (the October 2026 originality change and the 2027 monetisation thresholds) were read through news coverage and the YouTube blog links below, not re-verified line by line.

## Median views per Short, by format

| Channel | Format | Median views | Top 10% reach |
|---|---|---|---|
| Zack D. Films | 3D animation, one question per Short (style reference) | 5.7M | 12.0M |
| Mark Tilbury | Presenter with props: everyday prices made concrete | 3.5M | 11.0M |
| Dylan Jardon | Presenter: the economics behind familiar things | 2.1M | 8.7M |
| Kurzgesagt | Flat-design animation (science; style reference) | 1.4M | 3.6M |
| **Monkey Economics** | **Flat 2D cartoon, recurring characters act out economics** | **927k** | **2.6M** |
| Noah Kagan | Street interviews with rich people | 645k | 3.7M |
| School of Hard Knocks | Street interviews with rich people | 585k | 2.3M |
| Caleb Hammer | Clips from a debt-audit show | 575k | 1.5M |
| Bob the Caveman | 2D cartoon: "the invention of ..." | 197k | 692k |
| Kyla Scanlon | Talking head: markets explained | 172k | 385k |
| How Money Works | Narrated money stories, one odd case each | 126k | 2.2M |
| Corporate Tom | Green-screen skits: "... Explained!" | 124k | 621k |
| Humphrey Yang | Presenter: personal finance | 84k | 252k |
| MagnatesMedia | Cut-downs of business documentaries | 68k | 214k |
| Graham Stephan | Talking head: personal finance | 50k | 362k |
| Economics Explained | Cut-downs of animated economics videos | 47k | 317k |
| Alex Hormozi | Talking head: business advice | 35k | 71k |
| Wall Street Journal | News clips | 33k | 197k |
| Codie Sanchez | Talking head: business advice | 21k | 66k |
| Your Rich BFF | Talking head: personal finance and news | 18k | 146k |
| CNBC | News clips | 16k | 51k |
| Bloomberg | News clips | 13k | 204k |
| Business Insider | News clips | 12k | 49k |
| GaryVee | Talking head: motivation | 6k | 20k |
| Forbes | News clips | 3k | 45k |

Full table: `python3 research/analyze.py`. Top titles per channel: add `--titles`.

## What the data says

1. **Format decides the floor.** Three groups sit a hundred times apart: one-question explainers built around a concrete object (0.9M to 5.7M median), people-and-money interviews (about 0.6M), and everything that looks like advice or news (3k to 80k), even from channels with millions of subscribers. Forbes, CNBC, Bloomberg, the Wall Street Journal and Business Insider all have medians under 35,000.
2. **The biggest business Shorts are about things people hold in their hands.** Mark Tilbury's top Shorts: "Cost vs Price: McDonald's Big Mac" (30M), "Cost vs Price: Nutella Jar" (18M), "1990 vs 2026 McDonald's Prices" (15M), "Cost vs Price: Movie Popcorn" (8.9M). Zack D. Films: "How Food Companies Make You Eat More" (16M), "The Reason The McFlurry Spoon Looks Weird" (167M all-time). Dylan Jardon: "Why company logos are boring" (21M), "Economics of Cruise Ships" (11M).
3. **"It's not what you think" is the strongest promise.** "How gas stations really make money (spoiler: it's not from gas)" 9.7M; "How Banks Make Money With Your Savings" 9.4M; "How Costco REALLY Makes Money" 4M and 8.3M on two channels; "Do YouTubers Still Make Money If You Skip The Ads?" 4.4M.
4. **One named person plus an absurd amount.** "How This Vandal Made $200 Million by Spray Painting An Office Building" 5.4M; "How This Man Used His American Express To Make an Infinite Money Machine" 3.5M; "The Founder of Patron Tequila Was Once Homeless" 5.8M; "His Business Did $80 Million in a Single Day" 31.5M.
5. **Topic buckets** (3,379 Shorts from 47 business channels, each measured against its own channel's median; `topics.py`):

   | Title contains | Share of titles | Median vs channel | Share over 1M views |
   |---|---|---|---|
   | (all titles) | 100% | 1.00x | 10% |
   | How X makes or made money | 4% | 1.11x | 25% |
   | Rich people, billionaires | 4% | 1.34x | 24% |
   | A household brand | 6% | 1.20x | 18% |
   | Macro economy, markets | 7% | 1.08x | 17% |
   | Scam, fraud, crime | 2% | 1.03x | 16% |
   | Price, cost, a dollar amount | 14% | 1.05x | 14% |
   | Failure, bankruptcy | 3% | 1.02x | 7% |
   | Personal-finance advice | 7% | 1.00x | 7% |

   Household brands and "how it makes money" lift a Short inside its own channel and are over-represented among the million-view Shorts. Advice does neither.
6. **Title wording barely matters.** "Why", "How", numbers, questions and superlatives all land within a few percent of the channel median (0.97x to 1.10x). Same lesson as the first channel's research: the topic is the lever.
7. **Money made visible works, but generic versions are everywhere.** "Stacking A Billion Dollars In Singles" 48M, "How Long Does It Take These Companies To Make $1 Million?" 24M, "Spending $40 Million in 30 sec" 5.6M. Most of the rest are interchangeable "what a trillion looks like" renders with a median of 59,000.
8. **"How X makes money" is in demand and clogged.** A search for "How McDonald's makes money" Shorts shows about 20 near-identical uploads from the past few days with around 1,000 views each, next to two winners. The winners add a twist and a picture the copies do not have.
9. **The long-form business animators have left Shorts.** Company Man, Modern MBA, Wendover, fern and Business Casual post none; PolyMatter, ColdFusion and Half as Interesting a handful; How Money Works stopped in 2022. Sourced, animated business Shorts have little direct competition.
10. **A recurring character carries a flat 2D channel.** Monkey Economics (monkeys act out banking, inflation, tariffs) and Bob the Caveman (a caveman invents Coke, ketchup, debt) reached millions of views per hit within about a year. Zack D. Films uses the same recurring 3D figures in every video.

## What the platforms say

- **How a Short is tested** (YouTube, official): it is shown to a small audience likely to enjoy it, then gets more or less traffic depending on whether they watch or swipe away. There is no hard first-hour cutoff.
- **Views** (YouTube, official): since March 31, 2025 every play and replay of a Short counts as a view. Since August 2026 a stricter "engaged views" count is what matters for monetisation. Replays count, so a loop is rewarded by the mechanism; the size of the lift is only anecdotal.
- **Length:** the largest recent dataset (16,537 Shorts, OverseerOS, October 2026) has 16-30 seconds with the highest median views, though the lead is weak. Average Shorts view duration fell to about 16 seconds in 2026 (Metricool, 800,000 videos). No evidence favours stretching past 40 seconds.
- **New channels** (vidIQ, 367,000 new Shorts channels): the median Short gets about 1,300 views in its first 30 days and that baseline does not climb over the first ten uploads; the best of the first ten averages 6.5 times the first. 48% of channels pass 10,000 views on a Short within ten uploads. Volume buys chances at an outlier.
- **Originality** (YouTube, October 2026): Shorts recommendations favour original video; re-upload channels get less distribution.
- **Monetisation rules** (YouTube Help, effective July 16, 2026): not monetisable are (a) templated videos with little variation, including "AI-generated content built on generic or unoriginal templates", (b) formats copied until videos feel interchangeable, and (c) AI personas presented as human experts on sensitive topics, with finance named explicitly ("AI podcast hosts giving financial guidance or investment tips"). Enforcement is per channel. A shared look, a recurring series and a recurring intro are allowed when each video has its own concept.
- **AI disclosure** (YouTube, official): required only for realistic synthetic content. Fully animated video is exempt. Disclosing does not reduce reach.
- **Music** (YouTube, official): a licensed track in a Short diverts part of that Short's revenue to the music pool. Our synthesised sound effects avoid this.
- **Money:** Shorts ad revenue is pooled by country and split by share of engaged views; the creator keeps 45%. Reported finance Shorts revenue is roughly $0.03 to $0.35 per thousand views; one documented case earned $107 from 4.1 million views. A long video in the same niche earns $5 to $17 per thousand. From February 1, 2027 the YouTube Partner Programme requires 20 million Shorts views in 90 days to join on Shorts alone and 10 million per 90 days to keep earning from Shorts (YouTube blog, August 10, 2026).
- **Instagram** rewards watch time and sends, and does not recommend watermarked or duplicate video. **TikTok** pays only for videos longer than one minute.

Sources for this section: [YouTube Shorts monetisation policies](https://support.google.com/youtube/answer/12504220), [YouTube channel monetisation policies](https://support.google.com/youtube/answer/1311392), [engaged views explained](https://blog.youtube/inside-youtube/engaged-views-youtube-explained/), [Partner Programme changes for 2027](https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/), [altered or synthetic content](https://support.google.com/youtube/answer/14328491), [TechCrunch on the July 2026 clarification](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/), [OverseerOS length study](https://www.overseeros.com/blog/best-youtube-shorts-length), [vidIQ first-ten-videos study](https://vidiq.com/research/youtube-first-10-videos-study/), [Metricool YouTube trends](https://metricool.com/youtube-trends/), [Instagram recommendations and originality](https://creators.instagram.com/recommendations-and-originality), [Entrepreneur on Shorts earnings](https://www.entrepreneur.com/business-news/heres-how-much-popular-influencer-erika-kullberg-makes/474686).

## The format: "Follow the dollar"

**The promise every video keeps:** one thing you already know, one number that does not add up, and where the money really goes.

**Shape of a video (33 to 40 seconds, 100 to 120 words at 184 words per minute, the pace the owner chose on 2026-11-22):**

| Part | Seconds | What happens |
|---|---|---|
| Hook | 0-5 | Frame 0 shows the object, its price and a 3-5 word headline. The first line states the thing that does not add up: "This hot dog cost $1.50 in 1985. It costs $1.50 today." |
| Follow | 5-30 | Four to six beats. The money moves on screen: a bill is cut to scale, coins stack, a receipt prints line by line. One new picture per beat, each on its key word. |
| Reveal | last line | The slice that was hidden (a "?" on screen until now) is named. The video ends on that word and the line runs into the opening. |

**Five recurring series** (each a named YouTube Shorts series; the storyboard is new every time):

| Series | The question | Example |
|---|---|---|
| The real business | What does this company actually earn its money from? | Costco, movie theaters, airlines |
| Where your money goes | Who gets each cent of this price? | A lottery jackpot, a gallon of gas, a pair of glasses |
| The deal | One decision, one price: what did it turn into? | Blockbuster and Netflix, the $35 logo |
| The scheme | A scam, loophole or blunder, and the exact amount | The Pepsi jet, the $340 million typo |
| To scale | How big is this number really? | All the gold ever mined, the $100 bill |

**Style rules**

- One household name or one named person per video. Exact dollar amounts on screen, with the year.
- The signature device is money drawn to true scale (a bill cut in proportion, a stack, a receipt) with the reveal slice hidden until the last line. It is a device, not a template: the scene around it is designed fresh for each video.
- One recurring character (see "Open decisions") walks through each story, which gives the channel a face without a presenter and makes each video a story with an arc.
- The narrator tells what happened and how the money moved. Never "you should", never a product, stock, coin or strategy recommendation, never a prediction.
- Dry and exact. The number is the punchline; no outrage, no "they don't want you to know".
- A small source line on screen for the key number; all sources in `script.json`.
- Titles name the brand or person and the puzzle, never the answer: "Costco's hot dog has cost $1.50 since 1985", not "Costco's real product is the membership card".
- Synthesised sound effects only, no licensed music.

The first 50 ideas in this format, each checked against a source, are in `research/IDEAS.md`.

## What to avoid

- **Advice and tips** ("how to save", "3 habits", "best credit cards"): 7% of million-view Shorts, driven by a host's personality, and the category YouTube now names for AI narrators.
- **News and market commentary:** short shelf life, and news organisations with millions of subscribers get medians under 35,000.
- **Generic scale renders** ("what a trillion dollars looks like") and **template "How X makes money"** videos: both saturated.
- **Country GDP rankings and data races:** the views come mostly from low-ad-rate regions (the niche study's inference from titles and comments).
- **Reused footage** (movie, interview and Shark Tank clips): large numbers on other channels, but penalised by the originality change and outside our pipeline.
- **Myths.** Popular business stories are often embellished (the "sixth-largest navy", the "$24 for Manhattan"). A wrong number in a finance video is what gets a channel called AI slop; every figure is checked against a primary source before the script is written.

## Money plan

Shorts are the top of the funnel. Each Short that clearly beats the channel's median becomes a candidate for an 8 to 12 minute video on the same story, where finance ad rates are fifty times higher and sponsors buy. Review after 20 posted Shorts: which series hit, which to drop.

## Open decisions for the owner

1. Channel name and handle.
2. The look: three rendered options in `channels/style-options/options.png` (A Ledger, B Vault, C Price Tag).
3. The recurring character: yes or no, and which (a dollar bill with legs is the natural one for "Follow the dollar").
4. The voice: the same as another channel or a new one.
