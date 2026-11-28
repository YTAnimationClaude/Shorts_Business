// Your credit card rewards are paid by people who pay cash (Where Your Money Goes)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a card and its reward coins; a $100 purchase drawn as a strip to true scale (900 px for $100, 9 px per dollar),
// whose last 2% ($2 = 18 px) is the card fee. The fee goes to the bank, part of it comes back as rewards, then the store
// builds it into its prices, so every tag on the shelf carries a gold sliver of it. Then the two houses: the cash-or-debit
// household on the left paying it too, money flying to the credit card household on the right; the 2010 Federal Reserve
// study; and on the last line, only the exact figure: $1,133 a year (the hook already says who pays; owner's lesson 2026-11-26).
// Figures (Schuh, Shy and Stavins, Boston Fed Public Policy Discussion Paper 10-3, 2010, final version; sources in script.json):
//   merchant fee about 2%, reward about 1% (the paper's calibration): 2% of $100 = $2 -> 18 px of 900; half of it comes back as coins
//   each card-using household receives $1,133 a year from cash users; each cash-using household pays $149 (not shown)
//   'cash' in the paper = every instrument other than credit cards, so the payer is "cash or debit"
// Props are generic: a plain card (no network or bank mark), a plain bank, store, shelf and houses.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PRICE = 100, FEE = 2, GAIN = 1133;
const BX = 90, BW = 900, BY = 1150, BH = 130; // the $100 strip
const px = (v) => BW * v / PRICE; // 9 px per dollar
const FEEX = BX + px(PRICE - FEE), FEEW = px(FEE); // the last $2: x 972, 18 px wide
const SX = 540, SY = 760; // the stage
const HL = [280, 1010], HR = [800, 1010]; // the two houses (centre of the body)

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    card0: wt("hook", /card/), rewards0: wt("hook", /rewards/), paid0: wt("hook", /paid/), cash0: wt("hook", /cash/),
    swipe: B.swipe.start, swipeW: wt("swipe", /swipe/), costs: wt("swipe", /costs/), fee: wt("swipe", /fee/), pct: wt("swipe", /2%/),
    bank: wt("swipe", /bank/), back: wt("swipe", /back/), you: wt("swipe", /you/), rewards1: wt("swipe", /rewards/),
    store: B.store.start, storeW: wt("store", /store/), notq: wt("store", /Not/), builds: wt("store", /builds/), prices: wt("store", /prices/),
    shelf: B.shelf.start, every: wt("shelf", /every/), shelfW: wt("shelf", /shelf/), milk: wt("shelf", /milk/), gas: wt("shelf", /gas/), carries: wt("shelf", /carries/), fee2: wt("shelf", /fee/),
    cashB: B.cash.start, cashW: wt("cash", /cash/), debitW: wt("cash", /debit/), too: wt("cash", /too/), without: wt("cash", /without/),
    study: B.study.start, y2010: wt("study", /2010/), fed: wt("study", /Federal/), added: wt("study", /added/), up: wt("study", /up/),
    gain: B.gain.start, household: wt("gain", /household/), credit: wt("gain", /credit/), collected: wt("gain", /collected/), n1133: wt("gain", /\$1,133/),
    year: wt("gain", /year/), // the figure is the last line, and the video ends on it
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  function card(ctx, x, y, s, rot = 0, { fill = C.gold } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const w = 420, h = 265;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 28); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 28); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.beginPath(); ctx.moveTo(40, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, 30); ctx.closePath(); ctx.fill();
    ctx.restore();
    rrect(ctx, -w / 2 + 40, -50, 76, 58, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w / 2 + 40, -21); ctx.lineTo(-w / 2 + 116, -21); ctx.moveTo(-w / 2 + 78, -50); ctx.lineTo(-w / 2 + 78, 8); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = C.ink; for (let g = 0; g < 4; g++) for (let d = 0; d < 4; d++) { ctx.beginPath(); ctx.arc(-w / 2 + 52 + g * 90 + d * 17, 62, 6.5, 0, 7); ctx.fill(); }
    rrect(ctx, -w / 2 + 40, 92, 150, 16, 8); ctx.fill();
    ctx.restore();
  }
  /** A reward coin: gold with a star. */
  function coin(ctx, x, y, r, a = 1, spin = 0) {
    if (a <= 0 || r <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(spin))), 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.16); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.25 : r * 0.58; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
    ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function terminal(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrect(ctx, -120, -190, 240, 380, 30); ctx.fillStyle = "#1E3D33"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -88, -160, 176, 110, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    text(ctx, "$100", 0, -103, { font: FONT, size: 56, fill: C.ink });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { rrect(ctx, -78 + c * 56, -20 + r * 48, 44, 34, 8); ctx.fillStyle = r === 2 && c === 2 ? C.green : "#3C6656"; ctx.fill(); }
    rrect(ctx, -100, 150, 200, 18, 9); ctx.fillStyle = C.ink; ctx.fill(); // the slot
    ctx.restore();
  }
  function bank(ctx, x, y, k, t, { x: cross = 0 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.moveTo(-200, -80); ctx.lineTo(0, -180); ctx.lineTo(200, -80); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -185, -80, 370, 34, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.paper; for (let i = 0; i < 4; i++) { rrect(ctx, -160 + i * 96, -40, 46, 170, 6); ctx.fill(); ctx.stroke(); }
    rrect(ctx, -210, 130, 420, 34, 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    text(ctx, "BANK", 0, -112, { font: FONT, size: 44, fill: C.ink });
    if (cross > 0) redX(ctx, 0, 0, 150, cross);
    ctx.restore();
  }
  function store(ctx, x, y, k, t, { x: cross = 0 } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -210, -150, 420, 300, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -230, -210, 460, 70, 10); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "STORE", 0, -173, { font: FONT, size: 50, fill: C.gold });
    // awning: red and white stripes, gently waving
    for (let i = 0; i < 7; i++) {
      const x0 = -230 + i * (460 / 7), w = 460 / 7, dip = 6 * Math.sin(t * 4 + i);
      ctx.beginPath(); ctx.moveTo(x0, -140); ctx.lineTo(x0 + w, -140); ctx.lineTo(x0 + w, -90 + dip); ctx.arc(x0 + w / 2, -90 + dip, w / 2, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = i % 2 ? C.white : C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    rrect(ctx, -170, -40, 150, 110, 8); ctx.fillStyle = "#1E3D33"; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    rrect(ctx, 40, -40, 120, 190, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(140, 60, 8, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    if (cross > 0) redX(ctx, 0, -10, 150, cross);
    ctx.restore();
  }
  function redX(ctx, cx, cy, r, c) {
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 30; ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 12;
    const a = clamp(c * 2), b = clamp(c * 2 - 1);
    ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx - r + 2 * r * a, cy - r + 2 * r * a); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx + r - 2 * r * b, cy - r + 2 * r * b); ctx.stroke(); }
    ctx.restore();
  }
  /** Small price tag with the fee as a gold sliver at its end (true share: 2% of the tag's money part, widened to stay visible). */
  function miniTag(ctx, x, y, k, glow) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-60, -28); ctx.lineTo(70, -28); ctx.lineTo(70, 28); ctx.lineTo(-60, 28); ctx.lineTo(-84, 0); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 30 * glow;
    rrect(ctx, 52, -28, 18, 56, 3); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = C.ink; rrect(ctx, 52, -28, 18, 56, 3); ctx.stroke();
    ctx.beginPath(); ctx.arc(-62, 0, 7, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.ink; rrect(ctx, -38, -6, 72, 12, 6); ctx.fill();
    ctx.restore();
  }
  function milk(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-60, -90); ctx.lineTo(0, -150); ctx.lineTo(60, -90); ctx.lineTo(60, 100); ctx.lineTo(-60, 100); ctx.closePath();
    ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -60, -20, 120, 60, 4); ctx.fillStyle = "#3D8BD9"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function gasCan(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -70, -90, 140, 190, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, -90); ctx.lineTo(70, -150); ctx.lineWidth = 22; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = C.paper; ctx.stroke();
    rrect(ctx, -50, -128, 60, 38, 12); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(40, 60); ctx.moveTo(40, -50); ctx.lineTo(-40, 60); ctx.lineWidth = 8; ctx.strokeStyle = "rgba(3,16,11,.4)"; ctx.stroke();
    ctx.restore();
  }
  function cereal(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -70, -130, 140, 230, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 10, 44, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#B5762E"; [[-14, 0], [12, -8], [4, 20], [-18, 24], [20, 18]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b + 4, 9, 0, 7); ctx.fill(); });
    ctx.fillStyle = C.red; rrect(ctx, -56, -110, 112, 40, 8); ctx.fill();
    ctx.restore();
  }
  function bread(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-75, 100); ctx.lineTo(-75, -40); ctx.arc(-35, -40, 40, Math.PI, 0); ctx.arc(35, -40, 40, Math.PI, 0); ctx.lineTo(75, 100); ctx.closePath();
    ctx.fillStyle = "#D9A15B"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; rrect(ctx, -50, 0, 100, 60, 10); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** The study: a paper sheet with ruled lines, a "2010" stamp and a sum at the bottom. */
  function study(ctx, x, y, k, t, stampK, sumK) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    rrect(ctx, -250, -310, 500, 620, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "FEDERAL RESERVE", 0, -240, { font: FONT, size: 42, fill: C.ink });
    ctx.fillStyle = "rgba(3,16,11,.28)"; for (let i = 0; i < 6; i++) { rrect(ctx, -200, -170 + i * 50, i % 3 === 2 ? 260 : 400, 18, 9); ctx.fill(); }
    // the sum: a line, then a gold bar that fills
    if (sumK > 0) {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-200, 160); ctx.lineTo(-200 + 400 * clamp(sumK * 2), 160); ctx.stroke();
      rrect(ctx, -200, 190, 400 * clamp(sumK * 1.5 - 0.5), 60, 12); ctx.fillStyle = C.gold; ctx.fill();
    }
    if (stampK > 0) {
      ctx.save(); ctx.translate(120, 120); ctx.rotate(-0.22); const s = 1.6 - 0.6 * stampK; ctx.scale(s, s); ctx.globalAlpha *= clamp(stampK * 1.5);
      rrect(ctx, -120, -56, 240, 112, 16); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke();
      text(ctx, "2010", 0, 4, { font: FONT, size: 76, fill: C.red });
      ctx.restore();
    }
    ctx.restore();
  }
  /** A house. who: "card" (a card on the door) or "payer" (dark with a "?" sign until lit). */
  function house(ctx, x, y, k, t, who, lit = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const dark = who === "payer" && lit <= 0, body = dark ? "#24493C" : C.paper, trim = dark ? "#2F5C4C" : C.green;
    ctx.shadowColor = lit > 0 ? `rgba(255,197,61,${0.8 * lit})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = lit > 0 ? 50 + 20 * Math.sin(t * 6) : 24;
    ctx.beginPath(); ctx.moveTo(-200, -60); ctx.lineTo(0, -230); ctx.lineTo(200, -60); ctx.closePath(); ctx.fillStyle = who === "card" ? C.red : dark ? "#2F5C4C" : C.red; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -170, -60, 340, 230, 6); ctx.fillStyle = body; ctx.fill(); ctx.stroke();
    rrect(ctx, -40, 50, 80, 120, 6); ctx.fillStyle = trim; ctx.fill(); ctx.stroke();
    // sign over the door: the card household shows a card; the payer a "?" until the answer
    rrect(ctx, -130, -40, 260, 80, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = dark ? "rgba(255,197,61,.6)" : C.gold; ctx.stroke();
    if (who === "card") card(ctx, 0, 0, 0.26, -0.08);
    else if (lit <= 0) text(ctx, "?", 0, 4, { font: FONT, size: 78 * (1 + 0.06 * Math.sin(t * 5)), fill: C.gold });
    else {
      const kc = pop(t, T.cashW - 0.05, 0.3), kd = pop(t, T.debitW - 0.05, 0.3);
      if (kc > 0) { ctx.save(); ctx.translate(-55, 0); ctx.scale(kc, kc); rrect(ctx, -48, -26, 96, 52, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
      if (kd > 0) card(ctx, 60, 0, 0.23 * kd, 0.06, { fill: "#3D8BD9" });
    }
    ctx.restore();
  }
  function flyBill(ctx, x, y, rot, a, fill = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -34, -18, 68, 36, 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 10, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  /** Money along an arc from one point to another; n pieces, each `dur` long. kind: "bill" or "coin". */
  function flow(ctx, t, t0, t1, from, to, { kind = "bill", fill = C.green, every = 0.12, dur = 0.8, arcH = 160, a = 1 } = {}) {
    for (let s = t0; s < t1; s += every) {
      const k = clamp((t - s) / dur); if (k <= 0 || k >= 1) continue;
      const i = Math.round((s - t0) / every), e = ease.easeCubicInOut(k);
      const x = lerp(from[0] + ((i % 5) - 2) * 10, to[0], e), y = lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * arcH;
      const al = Math.sin(Math.PI * k) * 1.4 * a;
      if (kind === "coin") coin(ctx, x, y, 26, al, t * 8 + i); else flyBill(ctx, x, y, ((i % 7) - 3) * 0.3 + e * 3, al, fill);
    }
  }

  // ---------- the $100 strip (swipe to shelf) ----------
  const stripA = (t) => win(t, T.costs - 0.15, T.cashB + 0.15, 0.3, 0.35);
  const feeLift = (t) => tw(t, T.fee - 0.15, T.fee + 0.25, ease.easeBackOut.overshoot(1.6));
  function strip(ctx, t) {
    const a = stripA(t); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const grow = tw(t, T.costs - 0.15, T.costs + 0.35, ease.easeCubicOut);
    const back = tw(t, T.builds, T.prices + 0.1); // the store builds the fee back into the price
    const lift = feeLift(t) * (1 - back);
    const glow = t >= T.builds ? 0.55 + 0.35 * Math.sin(t * 6) + 0.6 * (bump(t, T.every, 0.5) + bump(t, T.fee2, 0.6)) : 0;
    // the $100 of goods: green, cut at $98 once the fee is named
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    const wMain = px(PRICE - FEE) * grow;
    rrect(ctx, BX, BY, Math.max(30, wMain + (feeLift(t) > 0 || back > 0 ? 0 : FEEW * grow)), BH, 16); ctx.fillStyle = C.green; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // dashed dividers every $10
    ctx.save(); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
    for (let d = 10; d < 100; d += 10) { const xx = BX + px(d); if (xx > BX + wMain - 10) continue; ctx.beginPath(); ctx.moveTo(xx, BY + 14); ctx.lineTo(xx, BY + BH - 14); ctx.stroke(); }
    ctx.restore();
    // the fee: the last $2, gold, lifted off while the bank has it, back in the price from "builds"
    const fk = Math.max(feeLift(t), back);
    if (fk > 0 && grow >= 1) {
      const fy = BY - 70 * lift, fa = t >= T.bank + 0.2 && t < T.builds ? 0.35 : 1;
      ctx.save(); ctx.globalAlpha *= fa;
      ctx.shadowColor = glow ? `rgba(255,197,61,${clamp(glow)})` : "rgba(0,0,0,.4)"; ctx.shadowBlur = glow ? 40 : 16;
      rrect(ctx, FEEX + 3, fy, FEEW, BH, 5); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    // "$100" on the strip, centred on the money
    const tA = clamp((grow - 0.6) / 0.4);
    if (tA > 0) {
      const k = 1 + 0.12 * bump(t, T.costs + 0.2, 0.4);
      ctx.save(); ctx.translate(BX + px(49), BY + BH / 2 + 4); ctx.scale(k, k);
      text(ctx, "$100", 0, 0, { font: FONT, size: 80, fill: C.ink, alpha: tA }); ctx.restore();
    }
    // "2%" above the fee while it is named
    const pA = win(t, T.pct - 0.1, T.bank + 0.1, 0.2, 0.3);
    if (pA > 0) {
      const k = 0.7 + 0.3 * pop(t, T.pct - 0.1, 0.3);
      ctx.save(); ctx.translate(FEEX - 40, BY - 160); ctx.scale(k, k);
      rrect(ctx, -90, -52, 180, 104, 22); ctx.fillStyle = C.ink; ctx.globalAlpha *= pA; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, "2%", 0, 4, { font: FONT, size: 76, fill: C.gold });
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= pA; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(FEEX - 6, BY - 100); ctx.lineTo(FEEX + 26, BY - 100); ctx.lineTo(FEEX + 10, BY - 80); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- the stage ----------
  function stage(ctx, t) {
    // 1. the card and its reward coins (frame 0 to the swipe)
    const cA = 1 - tw(t, T.bank - 0.2, T.bank + 0.1);
    if (cA > 0) {
      ctx.save(); ctx.globalAlpha *= cA;
      // the card slides into the terminal on "swipe"
      const sl = tw(t, T.swipeW - 0.25, T.swipeW + 0.3), back = tw(t, T.costs + 0.2, T.costs + 0.6);
      const tk = pop(t, T.swipe - 0.1, 0.35);
      terminal(ctx, SX + 150, SY + 10, tk, t);
      const cx = lerp(SX, lerp(SX - 120, SX - 210, back), tw(t, T.swipe - 0.1, T.swipe + 0.3)) + 200 * sl * (1 - back);
      const cy = lerp(SY + Math.sin(t * 1.6) * 8, SY + 150, Math.max(sl * (1 - back), 0)) - 40 * back;
      const s = lerp(1.15, 0.7, tw(t, T.swipe - 0.1, T.swipe + 0.3)) * (1 + 0.06 * bump(t, T.card0, 0.4));
      card(ctx, cx, cy, s, lerp(-0.12 + 0.03 * Math.sin(t * 1.3), -1.57 * sl * (1 - back), tw(t, T.swipe - 0.1, T.swipe + 0.2)));
      // reward coins rise off the card from the start, a burst on "rewards"
      const coinsA = 1 - tw(t, T.swipe - 0.1, T.swipe + 0.2);
      for (let i = 0; i < 5; i++) {
        const per = 1.6, ph = ((t + i * per / 5) % per) / per, burst = bump(t, T.rewards0 - 0.05, 0.9);
        const x = SX - 170 + i * 85 + Math.sin(t * 2 + i) * 10, y = SY - 120 - ph * (100 + 50 * burst);
        coin(ctx, x, y, 34 + 10 * burst, coinsA * Math.sin(Math.PI * ph) * 1.3, t * 3 + i);
      }
      ctx.restore();
    }
    // 2. the bank takes the fee, then hands part of it back as coins to the card
    const bA = win(t, T.bank - 0.2, T.store + 0.05, 0.25, 0.3);
    if (bA > 0) {
      ctx.save(); ctx.globalAlpha *= bA;
      bank(ctx, SX - 200, SY + 20, pop(t, T.bank - 0.2, 0.35) * (1 + 0.05 * bump(t, T.bank, 0.4)), t);
      const ck = pop(t, T.back - 0.35, 0.35);
      card(ctx, SX + 250, SY + 90, 0.6 * ck, 0.1);
      // the coins that came back sit on the card
      const landed = clamp((t - (T.back + 0.2)) / 1.2);
      for (let i = 0; i < 4; i++) if (landed > (i + 1) / 5) coin(ctx, SX + 190 + i * 40, SY - 10 - (i % 2) * 18, 30, 1, t * 2 + i);
      ctx.restore();
    }
    flow(ctx, t, T.bank - 0.1, T.bank + 0.4, [FEEX + 10, BY - 40], [SX - 200, SY - 40], { kind: "bill", fill: C.gold, every: 0.1, dur: 0.7 });
    flow(ctx, t, T.back - 0.15, T.rewards1 + 0.2, [SX - 170, SY - 60], [SX + 250, SY + 20], { kind: "coin", every: 0.22, dur: 0.75, arcH: 200 });
    // 3. the store: "So the store pays? Not quite." It builds the fee into its prices.
    const sA = win(t, T.store - 0.1, T.shelf + 0.05, 0.25, 0.3);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha *= sA;
      const wob = Math.sin((t - T.notq) * 22) * 0.06 * win(t, T.notq - 0.05, T.notq + 0.55, 0.05, 0.2);
      ctx.save(); ctx.translate(SX, SY + 40); ctx.rotate(wob); store(ctx, 0, 0, pop(t, T.store - 0.1, 0.35) * (1 + 0.05 * bump(t, T.storeW, 0.4)), t); ctx.restore();
      ctx.restore();
    }
    flow(ctx, t, T.builds - 0.05, T.prices + 0.1, [SX, SY + 60], [FEEX + 10, BY + 20], { kind: "bill", fill: C.gold, every: 0.12, dur: 0.6, arcH: 60 });
    // 4. the shelf: every price carries a gold sliver of the fee
    const hA = win(t, T.shelf - 0.1, T.cashB + 0.05, 0.25, 0.3);
    if (hA > 0) {
      ctx.save(); ctx.globalAlpha *= hA;
      const sy = SY + 150, k0 = pop(t, T.shelf - 0.1, 0.35);
      ctx.save(); ctx.translate(SX, sy); ctx.scale(k0, k0);
      rrect(ctx, -470, 0, 940, 34, 8); ctx.fillStyle = "#8B5E34"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      const items = [[-345, milk, T.milk], [-115, gasCan, T.gas], [115, cereal, T.every + 0.25], [345, bread, T.shelfW]];
      items.forEach(([dx, fn, tt], i) => {
        const k = pop(t, T.shelf - 0.05 + i * 0.08, 0.35) * (1 + 0.1 * bump(t, tt, 0.45));
        if (k <= 0) return;
        ctx.save(); ctx.translate(SX + dx, sy - 100 * k); fn(ctx, 0, 0, 0.92 * k); ctx.restore();
        const tk = pop(t, Math.min(tt, T.carries) - 0.05, 0.3);
        miniTag(ctx, SX + dx, sy + 82, tk * 0.95, 0.5 + 0.5 * Math.sin(t * 6 + i) + bump(t, T.fee2, 0.6));
      });
      ctx.restore();
    }
    // 5. the study
    const dA = win(t, T.study - 0.1, T.gain + 0.1, 0.25, 0.3);
    if (dA > 0) {
      ctx.save(); ctx.globalAlpha *= dA;
      const k = pop(t, T.study - 0.1, 0.4) * (1 + 0.04 * bump(t, T.fed, 0.4));
      study(ctx, SX, SY + 80 + 20 * Math.sin(t * 1.5), k, t, tw(t, T.y2010 - 0.05, T.y2010 + 0.2, ease.easeBackOut), tw(t, T.added - 0.1, T.up + 0.3));
      ctx.restore();
    }
    // 5 and 7. the two houses: the cash-or-debit household (left) pays the fee too, and money flies to the card household (right)
    const houseA = Math.max(win(t, T.cashB - 0.15, T.study + 0.05, 0.3, 0.3), clamp((t - (T.gain - 0.15)) / 0.3));
    if (houseA > 0) {
      ctx.save(); ctx.globalAlpha *= houseA;
      const lit = clamp((t - T.cashW + 0.05) / 0.2);
      const kl = (0.8 + 0.2 * pop(t, T.cashB - 0.1, 0.4)) * (1 + 0.06 * bump(t, T.cashW - 0.05, 0.5) + 0.06 * bump(t, T.debitW - 0.05, 0.5) + 0.05 * bump(t, T.too, 0.5));
      const kr = (0.8 + 0.2 * pop(t, T.cashB, 0.4)) * (1 + 0.06 * bump(t, T.credit, 0.4) + 0.08 * bump(t, T.n1133, 0.5));
      house(ctx, HL[0], HL[1], kl * 0.9, t, "payer", lit);
      house(ctx, HR[0], HR[1], kr * 0.9, t, "card");
      ctx.restore();
    }
    flow(ctx, t, T.too - 0.1, T.study - 0.2, [HL[0] + 90, HL[1] - 40], [HR[0] - 90, HR[1] - 40], { kind: "bill", every: 0.16, dur: 0.9, arcH: 170 });
    flow(ctx, t, T.collected - 0.1, D + 1, [HL[0] + 90, HL[1] - 40], [HR[0] - 90, HR[1] - 40], { kind: "bill", every: 0.14, dur: 0.9, arcH: 170, a: 1 + 0.4 * bump(t, T.n1133, 0.6) });
    // who pays (the hook already said it): CASH OR DEBIT over the payer's house while the line names them
    const rA = win(t, T.cashW - 0.1, T.study + 0.05, 0.15, 0.3);
    if (rA > 0) {
      const k = pop(t, T.cashW - 0.05, 0.3) * (1 + 0.06 * bump(t, T.debitW - 0.05, 0.4));
      ctx.save(); ctx.globalAlpha *= rA; ctx.translate(SX, 640); ctx.scale(k, k);
      rrect(ctx, -400, -90, 800, 180, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
      // three words centred on the panel as one line: CASH (gold) OR (white, smaller) DEBIT (gold)
      const od = clamp((t - T.debitW + 0.05) / 0.15), sp = 28;
      const parts = [["CASH", 88, C.gold, 1], ["OR", 58, C.white, od], ["DEBIT", 88, C.gold, od]].map(([str, sz, fill, al]) => ({ str, sz, fill, al, w: measure(ctx, str, FONT, sz) }));
      const full = parts.reduce((a, q) => a + q.w, 0) + sp * 2, ease_ = ease.easeCubicOut(od);
      let x = -lerp(parts[0].w, full, ease_) / 2; // centred on what is shown: CASH alone, then the whole line
      parts.forEach((q) => { text(ctx, q.str, x, 4, { font: FONT, size: q.sz, fill: q.fill, alpha: q.al, align: "left" }); x += q.w + sp; });
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= rA * k; ctx.fillStyle = C.gold; // pointer down to the payer's house
      ctx.beginPath(); ctx.moveTo(HL[0] - 26, 735); ctx.lineTo(HL[0] + 26, 735); ctx.lineTo(HL[0], 770); ctx.fill(); ctx.restore();
    }
    // the reveal: $1,133 a year, over the card household's side, counted up as it is spoken; the video ends on "a year"
    const nA = clamp((t - (T.n1133 - 0.2)) / 0.2);
    if (nA > 0) {
      const cnt = Math.round(GAIN * tw(t, T.n1133 - 0.2, T.n1133 + 0.5, ease.easeCubicOut));
      const k = (0.7 + 0.3 * pop(t, T.n1133 - 0.2, 0.35)) * (1 + 0.08 * bump(t, T.n1133 + 0.5, 0.5) + 0.06 * bump(t, T.year - 0.05, 0.4));
      ctx.save(); ctx.globalAlpha *= nA; ctx.translate(SX, 640); ctx.scale(k, k);
      rrect(ctx, -300, -110, 600, 220, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, "$" + cnt.toLocaleString("en-US"), 0, -18, { font: FONT, size: 120, fill: C.gold });
      text(ctx, "A YEAR", 0, 70, { font: FONT, size: 50, fill: C.white, alpha: clamp((t - T.year + 0.1) / 0.2) });
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= nA; ctx.fillStyle = C.gold; // pointer down to the card household
      ctx.beginPath(); ctx.moveTo(HR[0] - 26, 765); ctx.lineTo(HR[0] + 26, 765); ctx.lineTo(HR[0], 800); ctx.fill(); ctx.restore();
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const G = 1240; // the ground line under the houses
    const stops = [
      [0, 830, 1020, 0.42], [T.swipe + 0.2, 660, 1040, 0.36], [T.fee - 0.1, FEEX - 80, BY - 75, 0.32], [T.bank - 0.05, SX - 200, BY - 75, 0.34],
      [T.back + 0.1, SX + 250, BY - 75, 0.34], [T.store, SX + 300, BY - 75, 0.34], [T.builds, FEEX - 70, BY - 75, 0.32],
      [T.shelf + 0.2, 200, BY - 75, 0.32], [T.carries, 860, BY - 75, 0.32], [T.cashB - 0.1, SX, G, 0.34], [T.too - 0.1, HL[0] + 150, G, 0.34],
      [T.study, 840, 1110, 0.36], [T.gain - 0.15, SX, G, 0.34], [T.collected - 0.2, HL[0] + 140, G, 0.34], [T.n1133 - 0.25, HR[0] - 150, G, 0.34],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.55) : 1;
    let x = lerp(p[1], q[1], k), y = lerp(p[2], q[2], k), s = lerp(p[3], q[3], k);
    const run = i > 0 && k > 0 && k < 1;
    y -= 50 * Math.sin(Math.PI * clamp((t - T.fee + 0.05) / 0.45)) + 50 * Math.sin(Math.PI * clamp((t - T.n1133 + 0.1) / 0.5));
    const look = t < T.swipe ? [-0.7, -0.3] : t < T.cashB ? [-0.2, -0.8] : t < T.study ? [-0.8, -0.4] : t < T.gain ? [-0.2, -0.8] : [0.8, -0.4];
    drawBuck(ctx, x, y, { s, t, run, look, flip: run && q[1] < p[1], streaks: run && Math.abs(q[1] - p[1]) > 200 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n1133 - 0.05, 0.4) + 0.4 * bump(t, T.year - 0.05, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.04 * (bump(t, T.cash0) + bump(t, T.fee) + bump(t, T.bank) + bump(t, T.notq) + bump(t, T.every) + bump(t, T.cashW - 0.05, 0.5) + bump(t, T.y2010) + bump(t, T.n1133, 0.5))
      + 0.04 * win(t, T.gain, D + 1, 0.8, 0.4);
    const camX = 30 * win(t, T.gain, D + 1, 0.9, 0.4), camY = 14 * win(t, T.shelf, T.study, 0.6, 0.4);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx - camX, 960 + sy - camY); ctx.scale(z, z); ctx.translate(-540, -960);
    // the title as a three-line headline (two lines would shrink it to half size): white, white, gold
    [["YOUR CREDIT CARD", C.white, 1 + 0.05 * bump(t, T.card0)], ["REWARDS ARE PAID BY", C.white, 1 + 0.05 * bump(t, T.paid0)], ["PEOPLE WHO PAY CASH", C.gold, 1 + 0.07 * bump(t, T.cash0)]].forEach(([str, fill, k], i) => {
      const size = Math.min(104, 104 * 960 / measure(ctx, str, FONT, 104));
      ctx.save(); ctx.translate(540, 205 + i * 112); ctx.scale(k, k);
      text(ctx, str, 0, 0, { font: FONT, size, fill, stroke: C.ink, sw: 16, shadow: {} });
      ctx.restore();
    });
    stage(ctx, t);
    strip(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.rewards0 - 0.05, type: "pop" },
    { t: T.swipeW - 0.2, type: "swish" }, { t: T.costs, type: "pop" }, { t: T.fee - 0.1, type: "thud" },
    { t: T.bank - 0.15, type: "whoosh", dur: 0.4 }, { t: T.back, type: "rise", dur: 0.6 },
    { t: T.store - 0.1, type: "whoosh", dur: 0.4 }, { t: T.notq, type: "beep" }, { t: T.builds, type: "swish" },
    { t: T.shelf - 0.1, type: "whoosh", dur: 0.4 }, { t: T.milk - 0.05, type: "pop" }, { t: T.gas - 0.05, type: "pop" }, { t: T.carries - 0.05, type: "pop" },
    { t: T.study - 0.1, type: "whoosh", dur: 0.4 }, { t: T.y2010 - 0.05, type: "thud" },
    { t: T.cashB - 0.15, type: "whoosh", dur: 0.4 }, { t: T.cashW - 0.05, type: "pop" }, { t: T.debitW - 0.05, type: "pop" }, { t: T.too - 0.05, type: "thud" },
    { t: T.gain - 0.15, type: "whoosh", dur: 0.4 }, { t: T.collected - 0.1, type: "rise", dur: Math.max(0.4, T.n1133 - T.collected - 0.1) }, { t: T.n1133 - 0.1, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
