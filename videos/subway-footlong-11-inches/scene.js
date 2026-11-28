// Subway's footlong was sometimes only 11 inches long (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Scale: the ruler is 12 inches at PPI px per inch; the loaf ends at inch 11 (the January 2013 photo; ABC News).
// How it works (beat 'how', owner's lesson 2026-11-26): a class action speaks for many customers; any money won is split among them.
// Story (7th Cir., In re Subway Footlong, Aug 25, 2017; E.D. Wis. final approval, Feb 25, 2016): raw dough sticks weigh the same,
// meat and cheese are standardized; the settlement gave the class only bread-measuring practices and no money;
// the district court approved $520,000 in fees for class counsel and $500 for each of ten named plaintiffs ($5,000);
// the appeals court reversed: 'no better than a racket'. $520,000 / $525,000 = 99.0% of the deal's cash ("nearly all").
// The customers' share is $0, drawn as nothing at all; the lawyers' $520,000 as a full briefcase (who got paid; one amount, no bar).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const A = require("./art");

const PPI = 76, RX0 = 540 - 6 * PPI; // 12-inch ruler, centred
const LANE = 1330;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    footlong: wt("hook", /footlong/), only: wt("hook", /only/), n11: wt("hook", /^11/), inches: wt("hook", /inches/),
    how0: B.how.start, customers: wt("how", /customers/), sue: wt("how", /sue/), together: wt("how", /together/), cls: wt("how", /class/), money: wt("how", /money/), split: wt("how", /split/), them: wt("how", /them/),
    photo0: B.photo.start, y2013: wt("photo", /2013/), customer: wt("photo", /customer/), posted: wt("photo", /posted/), photo: wt("photo", /photo/), tape: wt("photo", /tape/), viral: wt("photo", /viral/),
    suits0: B.suits.start, days: wt("suits", /days/), lawyers: wt("suits", /lawyers/), sued: wt("suits", /sued/), missing: wt("suits", /missing/), inch: wt("suits", /inch/),
    dough0: B.dough.start, raw: wt("dough", /raw/), doughw: wt("dough", /^dough/), weighed: wt("dough", /weighed/), same: wt("dough", /same/), meat: wt("dough", /meat/), cheese: wt("dough", /cheese/),
    settle0: B.settle.start, settled: wt("settle", /settled/), measure: wt("settle", /measure/), bread: wt("settle", /bread/), cust: wt("settle", /customers/), no: wt("settle", /^no/), moneyS: wt("settle", /money/),
    court0: B.court.start, y2017: wt("court", /2017/), court: wt("court", /court/), threw: wt("court", /threw/), out: wt("court", /out/), calling: wt("court", /calling/), racket: wt("court", /racket/),
    reveal: B.reveal.start, cash: wt("reveal", /cash/), law: wt("reveal", /lawyers/), n520: wt("reveal", /520/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;
  const fly = (t, t0, d, p0, p1, h = 120) => { if (t < t0) return null; const k = tw(t, t0, t0 + d, ease.easeCubicInOut); return [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - Math.sin(Math.PI * k) * h, k]; };

  // ---------- the loaf on the ruler (hook; back for "the missing inch" and "measure its bread") ----------
  function loaf(ctx, t, y, s, a, { hotK = 0, len = 11, label11 = 0 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, y); ctx.scale(s, s); ctx.translate(-540, -y);
    A.ruler(ctx, RX0, y + 70, PPI, 12, { hot: 11, hotK, label11 });
    A.sub(ctx, RX0 + (len * PPI) / 2, y + 12 + Math.sin(t * 2) * 3, len * PPI, { h: 210 });
    if (len < 12 && hotK > 0) { // the missing inch: a dashed outline where the bread should be
      ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.globalAlpha *= clamp(hotK);
      ctx.beginPath(); ctx.roundRect(RX0 + 11 * PPI + 4, y - 160, PPI - 8, 222, 18); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  function people(ctx, t, n, y, gap, k0, a = 1, s = 1) {
    for (let i = 0; i < n; i++) A.person(ctx, 540 + (i - (n - 1) / 2) * gap, y + Math.sin(t * 2 + i) * 3, s * pop(t, k0 + i * 0.06, 0.3), { a });
  }

  // ---------- Buck: goes where the money goes ----------
  function buck(ctx, t) {
    let x = 860, y = LANE, s = 0.27, run = false, look = [-0.6, -0.8], flip = false, a = 1;
    const hop = (t0, h = 50) => h * bump(t, t0, 0.4);
    if (t < T.how0) { const k = tw(t, 0, 1.3, out); x = lerp(-120, 860, k); run = k < 0.98; look = [0.4, -0.9]; y -= hop(T.n11, 70); }
    else if (t < T.photo0) { // to the middle of the crowd, a jump for each split
      const k = tw(t, T.how0, T.how0 + 0.7); x = lerp(860, 900, k); run = k > 0.02 && k < 0.98; look = [-0.9, -0.4];
      y -= hop(T.together, 40) + hop(T.split + 0.35, 70);
    } else if (t < T.suits0) { const k = tw(t, T.photo0, T.photo0 + 0.8); x = lerp(900, 190, k); run = k > 0.02 && k < 0.98; flip = k > 0.02 && k < 0.98; look = [0.6, -0.9]; y -= hop(T.viral, 80); }
    else if (t < T.dough0) { const k = tw(t, T.sued - 0.1, T.sued + 0.6); x = lerp(190, 880, k); run = k > 0.02 && k < 0.98; look = [-0.7, -0.7]; y -= hop(T.inch, 60); }
    else if (t < T.settle0) { x = 880; look = [-0.9, -0.5]; y -= hop(T.same, 60); }
    else if (t < T.court0) { const k = tw(t, T.cust - 0.2, T.cust + 0.4); x = lerp(880, 900, k); look = [-0.9, -0.2]; y -= hop(T.bread, 50); }
    else if (t < T.reveal) { x = 900; look = [-0.9, -0.6]; y -= hop(T.racket, 70); }
    else { // follows the cash into the briefcase
      const p = fly(t, T.law + 0.1, 0.8, [900, LANE], [560, 1040], 260);
      if (p) { x = p[0]; y = p[1]; run = p[2] < 0.98; s = lerp(0.27, 0.16, p[2]); a = 1 - tw(t, T.law + 0.75, T.law + 0.9); }
      look = [-0.9, -0.6];
    }
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; drawBuck(ctx, x, y, { s, t, run, look, flip }); ctx.restore();
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n11, 0.4) + 0.6 * bump(t, T.sued, 0.35) + 0.5 * bump(t, T.no, 0.35) + 0.8 * bump(t, T.racket, 0.4) + bump(t, T.n520, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n11, 0.5) + bump(t, T.cls, 0.35) + bump(t, T.split, 0.35) + bump(t, T.photo, 0.4) + bump(t, T.viral, 0.4) + bump(t, T.sued, 0.35) + bump(t, T.inch, 0.4) + bump(t, T.same, 0.4) + bump(t, T.settled, 0.35) + bump(t, T.bread, 0.35) + bump(t, T.no, 0.4) + bump(t, T.court, 0.35) + bump(t, T.out, 0.35) + bump(t, T.racket, 0.5) + bump(t, T.law, 0.4) + bump(t, T.n520, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "SUBWAY'S FOOTLONG", "WAS 11 INCHES", 1, { k2: 1 + 0.1 * bump(t, T.n11) });

    // ===== hook: the loaf on a 12-inch ruler, one inch short =====
    const hA = 1 - tw(t, T.how0 - 0.05, T.how0 + 0.3);
    if (hA > 0) loaf(ctx, t, 880, 1 + 0.04 * tw(t, 0, T.how0), hA, { hotK: lerp(0.45, 1, tw(t, T.n11 - 0.1, T.n11 + 0.2)) * (0.8 + 0.2 * Math.sin(t * 6)) + 0.5 * bump(t, T.n11, 0.5), label11: pop(t, T.n11 - 0.05, 0.3) });

    // ===== how a class action pays: customers sue together, money split among them =====
    const cA = win(t, T.how0 + 0.05, T.photo0 + 0.1, 0.25, 0.3);
    if (cA > 0) {
      ctx.save(); ctx.globalAlpha = cA;
      const gap = lerp(200, 150, tw(t, T.together - 0.1, T.together + 0.4));
      people(ctx, t, 5, 1110, gap, T.customers - 0.15, 1, 1.05);
      const dk = pop(t, T.cls - 0.08, 0.3) * (1 - tw(t, T.money - 0.1, T.money + 0.2));
      if (dk > 0) A.doc(ctx, 540, 740 + Math.sin(t * 1.6) * 5, 1.1 * dk, { title: "CLASS\nACTION", rot: -0.03 });
      // the money won: a pile, then two bundles to each person
      const mk = pop(t, T.money - 0.05, 0.3);
      if (mk > 0) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
        const p0 = [540 + (j ? 46 : -46), 800 - i * 32], px = 540 + (i - 2) * gap, p1 = [px, 950 - j * 34];
        const p = fly(t, T.split - 0.05 + i * 0.07, 0.55, p0, p1, 90) || [p0[0], p0[1], 0];
        A.bundle(ctx, p[0], p[1], 1.5 * (p[2] > 0 ? 1 : mk));
      }
      ctx.restore();
    }

    // ===== 2013: one customer's photo, next to a tape measure; it went viral =====
    const pA = win(t, T.photo0 + 0.05, T.suits0 + 0.15, 0.25, 0.3);
    if (pA > 0) {
      ctx.save(); ctx.globalAlpha = pA;
      chip(ctx, "2013", 540, 505, pop(t, T.y2013 - 0.05, 0.3), { size: 60, ...CHIP.gold });
      const ck = pop(t, T.photo0 + 0.15, 0.3) * (1 + 0.1 * bump(t, T.customer, 0.35)) * (1 - tw(t, T.photo - 0.2, T.photo + 0.1));
      if (ck > 0) A.person(ctx, 540, 1010, 1.7 * ck);
      const phk = tw(t, T.posted - 0.1, T.photo + 0.1, ease.easeBackOut);
      if (phk > 0) {
        const tk = tw(t, T.tape - 0.15, T.tape + 0.35), mark = pop(t, T.tape + 0.1, 0.3);
        A.phone(ctx, 540, lerp(1150, 985, phk) + Math.sin(t * 1.7) * 5, 0.95 * lerp(0.5, 1, phk) * (1 + 0.06 * bump(t, T.viral, 0.4)), (g) => {
          g.fillStyle = "#4A3B2C"; g.fillRect(-186, -340, 372, 690); // a counter top
          A.sub(g, -170 + (11 * 30) / 2, -30, 11 * 30, { h: 120 });
          A.tape(g, -170, -170 + 12 * 30 * tk, 60, 30, { mark: 11, markK: mark });
        }, { rot: 0.04 * Math.sin(t * 1.3) });
        for (let i = 0; i < 9; i++) { // hearts burst out
          const t0 = T.viral - 0.05 + i * 0.06, an = -Math.PI / 2 + (i - 4) * 0.33;
          const p = fly(t, t0, 0.9, [540 + Math.cos(an) * 200, 950 + Math.sin(an) * 250], [540 + Math.cos(an) * 470, 950 + Math.sin(an) * 380], 0);
          if (p && t < t0 + 2.5) A.heart(ctx, p[0], p[1], 34 + 10 * (i % 3), { a: 1 - tw(t, t0 + 1.6, t0 + 2.2) });
        }
      }
      ctx.restore();
    }

    // ===== within days, lawyers sued Subway over the missing inch =====
    const sA = win(t, T.suits0 + 0.05, T.dough0 + 0.1, 0.2, 0.3);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha = sA;
      const dA = 1 - tw(t, T.missing - 0.25, T.missing + 0.1);
      for (const i of [0, 4, 1, 3, 2]) { // the word once, on the front paper (never the same word on every sheet)
        const t0 = lerp(T.days - 0.1, T.sued + 0.15, [0, 2, 4, 3, 1][i] / 4), k = pop(t, t0, 0.25);
        A.doc(ctx, 540 + (i - 2) * 105, 860 - Math.abs(i - 2) * 12, (i === 2 ? 1.05 : 0.9) * k, { a: dA, title: i === 2 ? "LAWSUIT" : "", rot: (i - 2) * 0.12 });
      }
      const lk = tw(t, T.missing - 0.2, T.missing + 0.2);
      if (lk > 0) loaf(ctx, t, 880, lerp(0.85, 1.05, lk), lk, { hotK: 0.75 + 0.25 * Math.sin(t * 6) + bump(t, T.inch, 0.4), label11: 1 });
      ctx.restore();
    }

    // ===== the raw dough weighed the same, and so did the meat and cheese =====
    const gA = win(t, T.dough0 + 0.05, T.settle0 + 0.1, 0.25, 0.3);
    if (gA > 0) {
      ctx.save(); ctx.globalAlpha = gA;
      const tilt = 0.16 * tw(t, T.raw - 0.05, T.raw + 0.15) * (1 - tw(t, T.doughw, T.weighed + 0.2, ease.easeElasticOut.period(0.5))) + 0.015 * Math.sin(t * 2) * tw(t, T.weighed, T.same);
      const dl = pop(t, T.raw - 0.05, 0.3), dr = pop(t, T.doughw - 0.05, 0.3);
      const fl = pop(t, T.meat - 0.05, 0.3), fr = pop(t, T.cheese - 0.05, 0.3);
      const panL = (x, y) => { A.dough(ctx, x, y + 26, 230 * dl); A.fillings(ctx, x, y + 26, 0.9 * fl); };
      const panR = (x, y) => { A.dough(ctx, x, y + 26, 230 * dr); A.fillings(ctx, x, y + 26, 0.9 * fr); };
      A.scale(ctx, 540, 720, 0.95 * pop(t, T.dough0 + 0.02, 0.3), tilt, panL, panR);
      const ek = pop(t, T.same - 0.08, 0.3);
      if (ek > 0) text(ctx, "=", 540, 600, { font: FONT, size: 170 * (0.8 + 0.2 * ek) * (1 + 0.15 * bump(t, T.cheese, 0.4)), fill: C.green, stroke: C.ink, sw: 14, shadow: {} });
      ctx.restore();
    }

    // ===== the settlement: Subway measures its bread, customers get no money =====
    const eA = win(t, T.settle0 + 0.05, T.court0 + 0.1, 0.25, 0.3);
    if (eA > 0) {
      ctx.save(); ctx.globalAlpha = eA;
      const dk = pop(t, T.settle0 + 0.02, 0.3) * (1 - tw(t, T.measure - 0.25, T.measure));
      if (dk > 0) A.doc(ctx, 540, 860, 1.5 * dk, { title: "SETTLEMENT", band: C.gold, fg: C.ink, sign: tw(t, T.settled, T.settled + 0.5), rot: 0.03 });
      const bk = tw(t, T.measure - 0.25, T.measure) * (1 - tw(t, T.cust - 0.2, T.cust + 0.05));
      if (bk > 0) {
        loaf(ctx, t, 860, 1, bk, { len: 12 });
        const ck = pop(t, T.bread - 0.05, 0.3);
        if (ck > 0) { ctx.save(); ctx.globalAlpha *= bk; ctx.translate(540, 640); ctx.scale(ck, ck); ctx.strokeStyle = C.green; ctx.lineWidth = 30; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-15, 45); ctx.lineTo(70, -50); ctx.stroke(); ctx.restore(); }
      }
      const pk = tw(t, T.cust - 0.2, T.cust + 0.1);
      if (pk > 0) {
        people(ctx, t, 5, 1110, 170, T.cust - 0.2, pk, 1.05);
        const zk = pop(t, T.no - 0.05, 0.3);
        if (zk > 0) text(ctx, "$0", 540, 800, { font: FONT, size: 220 * (0.8 + 0.2 * zk) * (1 + 0.08 * bump(t, T.moneyS + 0.2, 0.4)), fill: C.red, stroke: C.ink, sw: 18, shadow: {} });
      }
      ctx.restore();
    }

    // ===== 2017: an appeals court throws the deal out, "no better than a racket" =====
    const kA = win(t, T.court0 + 0.05, T.reveal + 0.1, 0.25, 0.3);
    if (kA > 0) {
      ctx.save(); ctx.globalAlpha = kA;
      chip(ctx, "2017", 540, 560, pop(t, T.y2017 - 0.05, 0.3) * (1 - tw(t, T.threw - 0.1, T.threw + 0.2)), { size: 60, ...CHIP.gold });
      const hk = pop(t, T.court - 0.1, 0.3);
      ctx.save(); ctx.globalAlpha *= 1 - 0.6 * tw(t, T.threw - 0.1, T.threw + 0.3); A.courthouse(ctx, 540, 1250, 1.05 * hk); ctx.restore();
      const dk = tw(t, T.threw - 0.15, T.threw + 0.25, ease.easeBackOut);
      if (dk > 0) A.doc(ctx, 540, lerp(1150, 820, dk), 1.3 * dk, { title: "SETTLEMENT", band: C.gold, fg: C.ink, sign: 1, rot: 0.03, half: tw(t, T.out - 0.05, T.out + 0.3, out) });
      const gk = tw(t, T.calling - 0.1, T.racket - 0.05, ease.easeCubicIn), gup = 1 - tw(t, T.racket + 0.05, T.racket + 0.4);
      if (t > T.calling - 0.15) A.gavel(ctx, 820, 660, 0.8, lerp(-1.1, 0.25, gk) * gup + 0.25 * (1 - gup) * 0 + (1 - gup) * 0.1);
      A.stamp(ctx, "RACKET", 540, 860, pop(t, T.racket - 0.03, 0.3), -0.14, { size: 110 });
      ctx.restore();
    }

    // ===== the reveal: where the deal's cash was going =====
    const rA = clamp((t - T.reveal - 0.05) / 0.3);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha = rA;
      const bx = 540, by = 1060;
      const open = tw(t, T.law - 0.1, T.law + 0.2), fillK = tw(t, T.law, T.n520 - 0.1);
      A.briefcase(ctx, bx, by + Math.sin(t * 1.6) * 4, 1.25 * pop(t, T.cash - 0.1, 0.3) * (1 + 0.06 * bump(t, T.n520, 0.5)), { open, fill: fillK, glow: tw(t, T.n520 - 0.1, T.n520 + 0.3) });
      if (open <= 0) text(ctx, "?", bx, by + 6, { font: FONT, size: 130 * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold, alpha: pop(t, T.cash, 0.3) });
      // the deal's cash, a pile that flies into the briefcase
      for (let i = 0; i < 14; i++) {
        const p0 = [430 + (i % 3) * 110, 760 - Math.floor(i / 3) * 34], t0 = lerp(T.law - 0.05, T.n520 - 0.25, i / 13);
        const k = pop(t, T.reveal + 0.15 + i * 0.04, 0.25);
        const p = fly(t, t0, 0.45, p0, [bx, by - 20], 80);
        if (!p) A.bundle(ctx, p0[0], p0[1] + Math.sin(t * 2 + i) * 2, 1.6 * k);
        else if (p[2] < 0.98) A.bundle(ctx, p[0], p[1], 1.6 * (1 - 0.4 * p[2]), p[2] * 1.5);
      }
      const nk = pop(t, T.n520 - 0.05, 0.3);
      if (nk > 0) text(ctx, "$520,000", 540, 720, { font: FONT, size: 150 * (0.8 + 0.2 * nk) * (1 + 0.08 * bump(t, T.n520 + 0.35, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, shadow: {} });
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.n11 - 0.05, type: "thud" },
    { t: T.how0 - 0.05, type: "swish" }, { t: T.customers - 0.15, type: "pop" }, { t: T.cls - 0.08, type: "pop" }, { t: T.money - 0.05, type: "rise", dur: 0.5 }, { t: T.split - 0.05, type: "whoosh", dur: 0.6 },
    { t: T.photo0, type: "swish" }, { t: T.y2013 - 0.05, type: "pop" }, { t: T.posted - 0.1, type: "whoosh", dur: 0.5 }, { t: T.tape + 0.1, type: "pop" }, { t: T.viral - 0.05, type: "rise", dur: 0.6 },
    { t: T.days - 0.1, type: "thud" }, { t: T.sued, type: "thud" }, { t: T.missing - 0.2, type: "whoosh", dur: 0.4 }, { t: T.inch - 0.05, type: "pop" },
    { t: T.dough0, type: "swish" }, { t: T.raw - 0.05, type: "pop" }, { t: T.doughw - 0.05, type: "pop" }, { t: T.same - 0.08, type: "pop" }, { t: T.meat - 0.05, type: "pop" }, { t: T.cheese - 0.05, type: "pop" },
    { t: T.settle0, type: "swish" }, { t: T.settled, type: "swish" }, { t: T.measure - 0.25, type: "whoosh", dur: 0.4 }, { t: T.bread - 0.05, type: "pop" }, { t: T.no - 0.05, type: "thud" },
    { t: T.court0, type: "swish" }, { t: T.y2017 - 0.05, type: "pop" }, { t: T.court - 0.1, type: "pop" }, { t: T.threw - 0.15, type: "whoosh", dur: 0.4 }, { t: T.out - 0.05, type: "swish" }, { t: T.racket - 0.03, type: "thud" },
    { t: T.reveal, type: "whoosh", dur: 0.5 }, { t: T.cash - 0.1, type: "pop" }, { t: T.law - 0.05, type: "rise", dur: Math.max(0.6, T.n520 - T.law) }, { t: T.n520 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
