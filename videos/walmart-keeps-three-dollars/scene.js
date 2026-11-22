// What Walmart keeps from your $100 (Where Your Money Goes, idea 18).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one $100 bill, cut to true scale into who gets what. Each piece keeps its width as it drops into the ledger.
// Arithmetic (Walmart income statement, fiscal year ended January 31, 2026, $ millions):
//   total revenues                 713,163  -> $100.00
//   cost of sales                  535,395  -> 535,395 / 713,163 = 75.07%  -> $75.07
//   operating, selling, G&A        147,943  -> 147,943 / 713,163 = 20.74%  -> $20.74
//   net income attributable         21,893  ->  21,893 / 713,163 =  3.07%  ->  $3.07
//   everything in between (interest, net 2,431; income taxes 7,199; minority share 377; less other gains 2,075)
//                                            -> 100 - 75.07 - 20.74 - 3.07 =  $1.12
//   75.07 + 20.74 + 1.12 + 3.07 = 100.00
//   "seven billion times": 713,163 million / $100 = 7.13 billion baskets of $100.
//   The stack at the end is the same picture a year wide: its gold strip is 21,893 / 713,163 = 3.07% of the width.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const REV = 713163, COGS = 535395, OPEX = 147943, NET = 21893;
const cents = (v) => Math.round(v / REV * 10000) / 100;
const GOODS = cents(COGS), OPS = cents(OPEX), KEEP = cents(NET), TAX = Math.round((100 - GOODS - OPS - KEEP) * 100) / 100; // 75.07, 20.74, 3.07, 1.12
const TIMES = REV / 100 / 1000; // 7.13 billion baskets of $100

const BX = 80, BW = 920, BY = 486, BH = 260, RH = 96; // the bill; RH = height of a ledger row
const px = (v) => BW * v / 100;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n100: wt("hook", /\$100/), guess: wt("hook", /Walmart/), keep: wt("hook", /keep/),
    not: B.mean.start, price: wt("mean", /price/), left1: wt("mean", /left/), everyone: wt("mean", /everyone/),
    n75: wt("goods", /\$75/), out: wt("goods", /out/), companies: wt("goods", /companies/), cart: wt("goods", /cart/),
    n21: wt("ops", /\$21/), workers: wt("ops", /2\.1/), stores: wt("ops", /stores/), trucks: wt("ops", /trucks/), lights: wt("ops", /lights/),
    interest: wt("tax", /interest/), taxes: wt("tax", /taxes/),
    scale: B.scale.start, seven: wt("scale", /seven/), times: wt("scale", /times/), n713: wt("scale", /\$713/),
    leftB: B.reveal.start, three: wt("reveal", /\$3/), // the answer is the last thing said, and the video ends on it
    trick: D + 9, n22: D + 9, // nothing happens after the reveal
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // The bill from left to right: what Walmart keeps, interest and taxes, running the place, the goods. Cut from the right.
  const P = {
    keep: { v: KEEP, x: BX, row: 1225, cut: T.three - 0.5, land: T.three - 0.04 },
    tax: { v: TAX, x: BX + px(KEEP), row: 1096, cut: T.interest, land: T.taxes + 0.1 },
    ops: { v: OPS, x: BX + px(KEEP + TAX), row: 974, cut: T.n21 + 0.1, land: T.n21 + 0.85 },
    goods: { v: GOODS, x: BX + px(KEEP + TAX + OPS), row: 852, cut: T.n75 + 0.1, land: T.n75 + 0.9 },
  };
  const back = (t) => tw(t, T.trick + 0.05, T.trick + 0.7);
  const kOf = (p, t) => tw(t, p.cut, p.land) * (1 - back(t)); // 0 = in the bill, 1 = in the ledger

  // ---------- props ----------
  /** A generic banknote (no portrait, no real design), drawn at 0,0 with size BW x BH. */
  function billFace(ctx) {
    rrect(ctx, 0, 0, BW, BH, 20); ctx.fillStyle = C.green; ctx.fill();
    rrect(ctx, 14, 14, BW - 28, BH - 28, 10); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.16)"; ctx.lineWidth = 4;
    for (let i = 0; i < 7; i++) { const y = 62 + i * 23; ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(300, y); ctx.moveTo(BW - 300, y); ctx.lineTo(BW - 150, y); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(BW / 2, BH / 2, 170, 96, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "$100", BW / 2, BH / 2 + 4, { font: FONT, size: 104, fill: C.paper });
    [[84, 52], [BW - 84, 52], [84, BH - 48], [BW - 84, BH - 48]].forEach(([x, y]) => text(ctx, "100", x, y, { font: FONT, size: 40, fill: C.ink }));
  }
  /** One piece of the bill. k = 0: in place in the bill. k = 1: in its ledger row, same width, flat colour. */
  function piece(ctx, p, k, t, gold = 0) {
    const w = px(p.v), x = lerp(p.x, BX, k), y = lerp(BY, p.row - RH / 2, k) - Math.sin(k * Math.PI) * 26, h = lerp(BH, RH, k);
    ctx.save();
    ctx.shadowColor = gold ? `rgba(255,197,61,${0.9 * gold})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = gold ? 46 + 22 * Math.sin(t * 6) : 22; ctx.shadowOffsetY = gold ? 0 : 10;
    rrect(ctx, x, y, w, h, Math.min(14, w / 2)); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, x, y, w, h, Math.min(14, w / 2)); ctx.clip();
    if (k < 1) { ctx.save(); ctx.translate(x - (p.x - BX), y); ctx.scale(1, h / BH); billFace(ctx); ctx.restore(); }
    if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = C.green; ctx.fillRect(x, y, w, h); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 5; if (w > 40) { rrect(ctx, x + 10, y + 10, w - 20, h - 20, 8); ctx.stroke(); } ctx.globalAlpha = 1; }
    if (gold > 0) { ctx.globalAlpha = gold; ctx.fillStyle = C.gold; ctx.fillRect(x, y, w, h); }
    ctx.restore();
  }
  const icon = {
    box(ctx) { rrect(ctx, -22, -22, 44, 44, 6); ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(-4, -22, 8, 44); },
    person(ctx) { ctx.beginPath(); ctx.arc(0, -17, 12, 0, 7); ctx.fill(); rrect(ctx, -18, -2, 36, 30, 13); ctx.fill(); },
    store(ctx) { ctx.fillRect(-26, -10, 52, 38); ctx.fillStyle = C.gold; ctx.fillRect(-31, -26, 62, 16); ctx.fillStyle = C.ink; ctx.fillRect(-8, 6, 16, 22); },
    truck(ctx) { rrect(ctx, -32, -22, 40, 36, 4); ctx.fill(); rrect(ctx, 10, -8, 22, 22, 4); ctx.fill(); ctx.fillStyle = C.ink; [-18, 18].forEach((x) => { ctx.beginPath(); ctx.arc(x, 18, 9, 0, 7); ctx.fill(); }); },
    bulb(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, -8, 17, 0, 7); ctx.fill(); ctx.fillStyle = C.paper; rrect(ctx, -8, 9, 16, 14, 3); ctx.fill(); },
  };
  function glyph(ctx, name, x, y, k, fill = C.paper, s = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.fillStyle = fill; icon[name](ctx); ctx.restore();
  }
  /** A plain shopping cart full of plain boxes. */
  function cartProp(ctx, x, y, s, a, t) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    [[-120, -150, 96, 110, C.paper], [-14, -196, 110, 156, C.gold], [104, -128, 86, 88, C.red], [-70, -232, 74, 80, C.white]].forEach(([bx, by, bw, bh, c]) => { rrect(ctx, bx, by, bw, bh, 10); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); });
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.paper; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-250, -150); ctx.lineTo(-190, -150); ctx.lineTo(-150, 70); ctx.lineTo(180, 70); ctx.lineTo(222, -70); ctx.lineTo(-175, -70); ctx.stroke();
    ctx.lineWidth = 8; for (let i = 0; i < 5; i++) { const gx = -110 + i * 66; ctx.beginPath(); ctx.moveTo(gx, -70); ctx.lineTo(gx + 6, 70); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-164, 0); ctx.lineTo(200, 0); ctx.stroke();
    ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-150, 70); ctx.lineTo(-130, 128); ctx.lineTo(160, 128); ctx.stroke();
    [-110, 140].forEach((wx) => { ctx.save(); ctx.translate(wx, 160); ctx.rotate(t * 7); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.paper; ctx.stroke(); ctx.fillStyle = C.paper; ctx.fillRect(-4, -26, 8, 52); ctx.restore(); });
    ctx.restore();
  }
  const usd = (v) => `$${v.toFixed(2)}`;

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const hop = (t0) => 46 * Math.sin(Math.PI * clamp((t - t0) / 0.5));
    let x, y, s = 0.26, run = false, look = [-0.7, 0.1], flip = false;
    if (t < T.everyone) { // pushes the cart in, then watches the bill
      x = lerp(40, 190, tw(t, 0, 1.2, ease.easeCubicOut)); y = 1130; s = 0.42; run = t < 1.2; look = t < T.guess ? [0.6, 0.1] : [0.5, -0.9];
    } else if (t < P.goods.land) { const k = tw(t, T.everyone, T.everyone + 0.6); x = lerp(190, 905, k); y = lerp(1130, 830, k); s = lerp(0.42, 0.26, k); run = k < 1; look = [-0.6, -0.8];
    } else if (t < T.trick) { // hops down the ledger, one row per payment
      const rows = [[P.goods, 830], [P.ops, 952], [P.tax, 1074], [P.keep, 1196]]; let i = 0;
      for (let j = 1; j < rows.length; j++) if (t >= rows[j][0].land - 0.35) i = j;
      const t0 = rows[i][0].land - 0.35, k = i ? tw(t, t0, t0 + 0.5) : 1; x = 905; y = lerp(rows[Math.max(0, i - 1)][1], rows[i][1], k) - (i ? hop(t0) : 0) - 40 * bump(t, T.three, 0.5); look = [-0.8, 0.2];
    } else { x = 905; y = 1196; }
    y -= 30 * bump(t, T.seven, 0.4);
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.three, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.03 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.045 * (bump(t, T.n75 + 0.1) + bump(t, T.n21 + 0.1) + bump(t, T.three, 0.5) + bump(t, T.n22, 0.5))
      + 0.03 * win(t, T.leftB, T.trick, 0.6, 0.4);
    const camY = 14 * win(t, T.n75, T.trick, 0.8, 0.6) - 14 * win(t, T.leftB, T.three, 0.5, 0.2); // drifts down to the ledger, back up to the last sliver
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy - camY); ctx.scale(z, z); ctx.translate(-540, -960);

    // ----- headline: the "?" is answered only when the narrator says it -----
    const solved = t >= T.three;
    headline(ctx, "YOU SPEND $100", solved ? `WALMART KEEPS ${usd(KEEP)}` : "WALMART KEEPS ?", 1, { k2: 1 + 0.08 * bump(t, T.keep) + 0.04 * bump(t, T.three, 0.5) });

    // ----- the cart: "not the price of what you bought" -----
    const cA = 1 - tw(t, T.everyone - 0.1, T.everyone + 0.45), cx = lerp(120, 610, tw(t, 0, 1.2, ease.easeCubicOut)) - 900 * ease.easeCubicIn(clamp((t - T.everyone + 0.1) / 0.55));
    cartProp(ctx, cx, 1110 + Math.sin(t * 2.2) * 5, 1, cA, t < 1.2 || t > T.everyone - 0.1 ? t : 1.2);
    const tagA = win(t, T.not, T.left1 - 0.1, 0.15, 0.2);
    if (tagA > 0) {
      const k = 0.8 + 0.2 * pop(t, T.not, 0.25);
      ctx.save(); ctx.globalAlpha = tagA; ctx.translate(cx - 20, 880); ctx.rotate(-0.05); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rrect(ctx, -220, -52, 440, 104, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, "WHAT YOU BOUGHT", 0, 3, { font: FONT, size: 38, fill: C.ink });
      const s = tw(t, T.price - 0.1, T.price + 0.25); if (s > 0) { ctx.strokeStyle = "#D8362C"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-200 + 400 * s, 0); ctx.stroke(); }
      ctx.restore();
    }

    // ----- the ledger tracks: four payments, widths not known yet -----
    const rows = [P.goods, P.ops, P.tax, P.keep], trA = win(t, T.everyone, T.trick + 0.3, 0.4, 0.3);
    if (trA > 0) rows.forEach((p, i) => {
      const a = trA * clamp((t - T.everyone - i * 0.12) / 0.25) * (1 - 0.7 * clamp(kOf(p, t) * 2));
      ctx.save(); ctx.globalAlpha = a * 0.5; ctx.setLineDash([16, 14]); ctx.lineWidth = 4; ctx.strokeStyle = p === P.keep ? C.gold : C.white;
      rrect(ctx, BX, p.row - RH / 2, BW - 70, RH, 14); ctx.stroke(); ctx.restore();
    });
    // the hidden slice: a gold "?" waits in the last row from the moment the question is asked
    const qA = win(t, T.left1 - 0.05, P.keep.land - 0.1, 0.15, 0.12);
    if (qA > 0) {
      const settle = tw(t, T.everyone, T.everyone + 0.5), qy = lerp(812, P.keep.row, settle), qs = lerp(1.25, 1, settle) * (0.7 + 0.3 * pop(t, T.left1 - 0.05, 0.3)) * (1 + 0.05 * Math.sin(t * 5));
      text(ctx, "?", lerp(540, 150, settle) - lerp(250, 0, settle), qy, { font: FONT, size: 104 * qs, fill: C.gold, alpha: qA, stroke: C.ink, sw: 14 });
      text(ctx, "LEFT FOR WALMART", lerp(600, 210, settle) - lerp(170, 0, settle), qy + 2, { font: FONT, size: lerp(52, 44, settle), fill: C.gold, alpha: qA, align: "left", stroke: C.ink, sw: 12 });
    }

    // ----- the bill and its pieces -----
    const intro = 1 - tw(t, 0, 0.9, ease.easeCubicOut), float = Math.sin(t * 1.5) * 5;
    if (t > P.goods.cut && back(t) < 1) { // the outline the pieces leave behind
      ctx.save(); ctx.globalAlpha = 0.4 * (1 - back(t)); ctx.setLineDash([18, 14]); ctx.lineWidth = 4; ctx.strokeStyle = C.white; rrect(ctx, BX, BY + float, BW, BH, 20); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.translate(540, BY + BH / 2 + float); ctx.rotate(-0.06 * intro + 0.008 * Math.sin(t * 1.1)); ctx.scale(1 + 0.12 * intro + 0.03 * bump(t, T.n100, 0.35), 1 + 0.12 * intro + 0.03 * bump(t, T.n100, 0.35)); ctx.translate(-540, -(BY + BH / 2));
    const goldK = clamp((t - T.leftB) / 0.5);
    [P.goods, P.ops, P.tax, P.keep].forEach((p) => piece(ctx, p, kOf(p, t), t, p === P.keep ? goldK : 0));
    // the cut: a bright line where the piece comes off
    [P.goods, P.ops, P.tax].forEach((p) => {
      const f = bump(t, p.cut - 0.12, 0.45); if (f <= 0 || t < p.cut - 0.12) return;
      ctx.save(); ctx.globalAlpha = f; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.shadowColor = C.gold; ctx.shadowBlur = 30; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(p.x, BY - 34); ctx.lineTo(p.x, BY - 34 + (BH + 68) * clamp((t - p.cut + 0.12) / 0.12)); ctx.stroke(); ctx.restore();
    });
    if (back(t) >= 1) { ctx.save(); ctx.strokeStyle = "rgba(3,16,11,.7)"; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); [P.tax, P.ops, P.goods].forEach((p) => { ctx.beginPath(); ctx.moveTo(p.x, BY + 4); ctx.lineTo(p.x, BY + BH - 4); ctx.stroke(); }); ctx.restore(); }
    ctx.restore();

    // ----- the ledger: each piece lands with its amount -----
    const led = (p) => clamp((kOf(p, t) - 0.75) / 0.25), cnt = (p) => usd(p.v * tw(t, p.cut, p.land + 0.1, ease.easeCubicOut));
    const dim = (p) => 1 - 0.5 * win(t, T.leftB + 0.2, T.trick, 0.4, 0.2) * (p === P.keep ? 0 : 1);
    // goods: the label sits on the piece
    let a = led(P.goods) * dim(P.goods);
    if (a > 0) {
      text(ctx, cnt(P.goods), BX + 26, P.goods.row - 11, { font: FONT, size: 50, fill: C.ink, align: "left", alpha: a });
      text(ctx, "COST OF THE GOODS", BX + 28, P.goods.row + 27, { font: FONT, size: 24, fill: C.ink, align: "left", alpha: a, ls: 1 });
      for (let i = 0; i < 5; i++) glyph(ctx, "box", BX + 392 + i * 62, P.goods.row, pop(t, lerp(T.companies, T.cart, i / 4), 0.25) * a, C.ink);
    }
    a = led(P.ops) * dim(P.ops);
    if (a > 0) {
      const lx = BX + px(OPS) + 22;
      text(ctx, cnt(P.ops), lx, P.ops.row - 14, { font: FONT, size: 58, align: "left", alpha: a, stroke: C.ink, sw: 10 });
      text(ctx, "RUNNING THE PLACE", lx + 2, P.ops.row + 30, { font: FONT, size: 24, fill: C.paper, align: "left", alpha: a, ls: 1 });
      [["person", T.workers], ["store", T.stores], ["truck", T.trucks], ["bulb", T.lights]].forEach(([n, tt], i) => glyph(ctx, n, 650 + i * 56, P.ops.row - 2, pop(t, tt, 0.25) * a * (1 + 0.25 * bump(t, tt, 0.3)), C.paper, 0.86));
    }
    a = led(P.tax) * dim(P.tax);
    if (a > 0) {
      const lx = BX + px(TAX) + 22;
      text(ctx, cnt(P.tax), lx, P.tax.row - 14, { font: FONT, size: 58, align: "left", alpha: a, stroke: C.ink, sw: 10 });
      text(ctx, "INTEREST, TAXES AND THE REST", lx + 2, P.tax.row + 30, { font: FONT, size: 27, fill: C.paper, align: "left", alpha: a, ls: 1 });
    }
    a = led(P.keep);
    if (a > 0) {
      const lx = BX + px(KEEP) + 24, k = 0.7 + 0.3 * pop(t, P.keep.land - 0.1, 0.32);
      ctx.save(); ctx.translate(lx, P.keep.row); ctx.scale(k, k);
      text(ctx, usd(KEEP), 0, 2, { font: FONT, size: 128, fill: C.gold, align: "left", alpha: a, stroke: C.ink, sw: 18 });
      const nw = measure(ctx, usd(KEEP), FONT, 128);
      text(ctx, "LEFT FOR", nw + 26, -24, { font: FONT, size: 40, align: "left", alpha: a, stroke: C.ink, sw: 10 });
      text(ctx, "WALMART", nw + 26, 26, { font: FONT, size: 40, align: "left", alpha: a, stroke: C.ink, sw: 10 });
      ctx.restore();
    }
    // ----- seven billion times a year: written in the space the paid-out pieces left (713,163 million / $100 = 7.13 billion) -----
    const scA = clamp((t - T.seven + 0.1) / 0.15);
    if (scA > 0) {
      const n = (TIMES * tw(t, T.seven - 0.1, T.times + 0.3, ease.easeCubicOut)).toFixed(2), cx = BX + px(KEEP) + (BW - px(KEEP)) / 2 + 10, cy = BY + BH / 2 + float;
      const k1 = 0.8 + 0.2 * pop(t, T.seven - 0.1, 0.28), rA = clamp((t - T.n713 + 0.05) / 0.15), k2 = 0.8 + 0.2 * pop(t, T.n713 - 0.05, 0.28);
      ctx.save(); ctx.translate(cx, cy - 58); ctx.scale(k1, k1); text(ctx, `× ${n} BILLION`, 0, 0, { font: FONT, size: 80, alpha: scA, stroke: C.ink, sw: 14 }); ctx.restore();
      text(ctx, "TIMES A YEAR", cx, cy + 4, { font: FONT, size: 34, fill: C.paper, alpha: scA, stroke: C.ink, sw: 9, ls: 2 });
      ctx.save(); ctx.translate(cx, cy + 70); ctx.scale(k2, k2); text(ctx, "= $713 BILLION", 0, 0, { font: FONT, size: 64, fill: C.green, alpha: scA * rA, stroke: C.ink, sw: 13 }); ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n100, type: "pop" }, { t: T.keep, type: "ding" }, { t: T.price - 0.1, type: "swish" }, { t: T.left1 - 0.05, type: "pop" },
    { t: T.everyone - 0.1, type: "whoosh", dur: 0.5 },
    { t: P.goods.cut - 0.12, type: "swish" }, { t: P.goods.land - 0.05, type: "thud" }, { t: T.companies, type: "pop" },
    { t: P.ops.cut - 0.12, type: "swish" }, { t: P.ops.land - 0.05, type: "thud" }, { t: T.workers, type: "pop" }, { t: T.stores, type: "pop" }, { t: T.trucks, type: "pop" }, { t: T.lights, type: "beep" },
    { t: P.tax.cut - 0.12, type: "swish" }, { t: P.tax.land - 0.05, type: "pop" },
    { t: T.leftB, type: "rise", dur: Math.max(0.4, T.three - T.leftB - 0.1) }, { t: T.three, type: "thud" }, { t: T.three + 0.08, type: "ding" },
    { t: T.seven - 0.1, type: "swish" }, { t: T.seven, type: "rise", dur: Math.max(0.5, T.n713 - T.seven) }, { t: T.n713 - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
