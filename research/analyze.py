#!/usr/bin/env python3
"""Summarise research/data/*.tsv: median views, median length, title patterns per channel."""
import csv, glob, os, re, statistics as st, collections, sys
rows = []
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "data", "*.tsv"))):
    ch, tab, _ = os.path.basename(f).rsplit(".", 2)
    for r in csv.reader(open(f, encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE):
        if len(r) < 4: continue
        try: v = float(r[2])
        except ValueError: continue
        try: d = float(r[3])
        except ValueError: d = None
        rows.append((ch, tab, r[1], v, d))
by = collections.defaultdict(list)
for r in rows: by[(r[0], r[1])].append(r)
print(f"{'channel':22}{'tab':8}{'n':>4}{'median views':>14}{'p90 views':>12}{'med min':>9}")
out = []
for (ch, tab), rs in by.items():
    vs = sorted(x[3] for x in rs); ds = [x[4] for x in rs if x[4]]
    out.append((st.median(vs), ch, tab, len(rs), vs[int(len(vs)*.9)-1 if len(vs)>1 else 0], st.median(ds)/60 if ds else 0))
for m, ch, tab, n, p90, dm in sorted(out, reverse=True):
    print(f"{ch:22}{tab:8}{n:>4}{m:>14,.0f}{p90:>12,.0f}{dm:>9.1f}")
if "--titles" in sys.argv:
    for (ch, tab), rs in sorted(by.items()):
        print(f"\n## {ch} / {tab} — top 8 of last {len(rs)}")
        for r in sorted(rs, key=lambda x: -x[3])[:8]:
            print(f"  {r[3]:>12,.0f}  {r[2]}")
if "--patterns" in sys.argv:
    pats = {"Why …": r"^why\b", "How …": r"^how\b", "What if …": r"^what if", "The … (noun phrase)": r"^the\b",
            "question mark": r"\?", "number": r"\d", "superlative/extreme": r"\b(most|worst|biggest|largest|deadliest|insane|craziest|smallest|weirdest|strangest)\b",
            "negative/threat": r"\b(collaps|dying|doomed|problem|crisis|fail|disaster|war|destroy|terrifying|dead|kill)\w*", "secret/unknown": r"\b(secret|hidden|nobody|no one|never|forgotten|mystery|unknown|actually|really)\b"}
    for tab in ("videos", "shorts"):
        rs = [r for r in rows if r[1] == tab]; print(f"\nTitle patterns, {tab} (n={len(rs)}): share of titles, median of (views / own channel median)")
        # normalise each video by its own channel's median so big channels don't dominate
        med = {k: st.median(x[3] for x in v) for k, v in by.items()}
        rel = [(r[2], r[3] / med[(r[0], r[1])]) for r in rs if med[(r[0], r[1])] > 0]
        for name, p in pats.items():
            hit = [x for t, x in rel if re.search(p, t, re.I)]
            if hit: print(f"  {name:24}{len(hit)/len(rel):>6.0%}  {st.median(hit):>5.2f}x")
        for lo, hi in ((0, 5), (5, 10), (10, 20), (20, 30), (30, 45), (45, 999)):
            if tab != "videos": break
            hit = [r[3] / med[(r[0], r[1])] for r in rs if r[4] and lo <= r[4] / 60 < hi]
            if hit: print(f"  length {lo:>2}-{hi:<3} min        {len(hit)/len(rs):>6.0%}  {st.median(hit):>5.2f}x")
