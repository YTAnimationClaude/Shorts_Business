#!/usr/bin/env python3
"""Topic buckets for Shorts titles in research/data: share of titles, median of (views / own channel median),
and share of each bucket's titles that beat 3x their channel's median (breakout rate)."""
import csv, glob, os, re, statistics as st, collections
SKIP = {"kurzgesagt", "ZackDFilms", "TheInfographicsShow", "CasualScholar", "Vox", "Sambucha", "maxklymenko", "SmartNonsense", "johnnyharris", "Newsthink"}
rows = []
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "data", "*.shorts.tsv"))):
    ch = os.path.basename(f).rsplit(".", 2)[0]
    if ch in SKIP: continue
    for r in csv.reader(open(f, encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        try: rows.append((ch, r[1], float(r[2])))
        except (ValueError, IndexError): pass
by = collections.defaultdict(list)
for r in rows: by[r[0]].append(r[2])
med = {k: st.median(v) for k, v in by.items() if len(v) >= 20}
rel = [(t, v / med[ch], v) for ch, t, v in rows if ch in med and med[ch] > 0]
B = {
 "household brand named": r"\b(mcdonald|costco|amazon|apple|nike|coca|coke|pepsi|walmart|tesla|disney|netflix|starbucks|nutella|ikea|lego|google|nvidia|microsoft|toyota|ford|boeing|uber|airbnb|chipotle|target|rolex|ferrari|gopro|nintendo|sony|samsung|spotify|youtube|tiktok|wendy|subway|kfc|red bull|monopoly|visa|amex|american express|iphone|big mac|oreo|heinz|nestle|shein|temu)",
 "price / cost / $ amount": r"(\$|\bprice|\bcost|expensive|cheap|\bworth\b|\bfree\b)",
 "how X makes/made money": r"\b(makes?|made|making|earns?|earning|profits?)\b.*(\$|money|million|billion|rich)|how .* (makes?|made) ",
 "rich people / billionaires": r"\b(billionaire|millionaire|richest|rich|wealthy|fortune)\b",
 "failure / bankrupt / dying": r"\b(bankrupt|collaps|dying|dead|fail|lost|disaster|crisis|doomed|killed|crash|scandal|fired)\w*",
 "scam / fraud / crime": r"\b(scam|fraud|ponzi|stole|steal|heist|illegal|evil|fake|con\b|criminal|arrest)\w*",
 "why-question about everyday thing": r"^why (do|does|did|is|are|was|were|the|this|there|nobody|everyone|you)\b",
 "personal-finance advice": r"\b(how to|tips?|should you|invest|saving|save|budget|retire|credit card|debt|habit|financial freedom|side hustle|passive income)\b",
 "macro economy / markets": r"\b(inflation|recession|interest rate|economy|economic|fed\b|tariff|stock market|stocks?|bonds?|gdp|dollar|treasury)\w*",
 "country named": r"\b(china|chinese|japan|russia|india|germany|switzerland|swiss|norway|dubai|america|us\b|u\.s\.|uk\b|britain|europe|saudi|korea)",
 "superlative": r"\b(most|worst|biggest|largest|richest|craziest|weirdest|greatest|best|only)\b",
 "number in title": r"\d",
}
print(f"Shorts from {len(med)} business/finance channels, n={len(rel)}")
print(f"{'bucket':36}{'share':>7}{'median x':>10}{'>=3x':>7}{'>=1M views':>12}")
base3 = sum(1 for _, x, _ in rel if x >= 3) / len(rel); baseM = sum(1 for _, _, v in rel if v >= 1e6) / len(rel)
print(f"{'(all titles)':36}{'100%':>7}{1.0:>9.2f}x{base3:>7.0%}{baseM:>12.0%}")
for name, p in B.items():
    hit = [(x, v) for t, x, v in rel if re.search(p, t, re.I)]
    if len(hit) < 15: continue
    xs = [x for x, _ in hit]
    print(f"{name:36}{len(hit)/len(rel):>7.0%}{st.median(xs):>9.2f}x{sum(1 for x in xs if x>=3)/len(xs):>7.0%}{sum(1 for _, v in hit if v>=1e6)/len(hit):>12.0%}")
