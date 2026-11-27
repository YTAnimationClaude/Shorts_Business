// Harley-Davidson lost money selling motorcycles in 2025 (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a profit chart drawn to true scale ($1 million = 0.85 px) with one column per business, under a stage that
// shows one subject at a time. Motorcycles and electric bikes go down in red; the third column is a "?" until it rises
// past the whole company's profit line, and becomes a loan paper on the word "loan".
// Arithmetic (Harley-Davidson Q4 and full-year 2025 results, February 10, 2026; operating income; sources in script.json):
//   HDMC (motorcycles)        -$29M  -> 29 * 0.85 = 25 px below the zero line
//   LiveWire (electric bikes)  -$75M  -> 75 * 0.85 = 64 px below
//   HDFS (the lender)         +$490M  -> 490 * 0.85 = 417 px above
//   consolidated               $387M  -> 387 * 0.85 = 329 px above (the dashed line)
//   -29 - 75 + 490 = 386, the reported $387M within rounding of the segment figures; 490 > 387 by $103M (88 px).
//   Shipments fell 16%: 4 of 25 bikes (4 / 25 = 16%) drop out of the grid.
// Props are generic: plain motorcycles, a plain loan paper. No Harley-Davidson logo or bar-and-shield.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const K = 0.85, ZY = 1260; // px per $1 million, the zero line
const MOTO = -29, EV = -75, LEND = 490, TOTAL = 387;
const COLX = [250, 540, 830], CW = 210;
const SX = 540, SY = 640; // the stage
const CHROME = "#B9C2BD", DEEP = "#24493C";
const usdM = (v) => (v < 0 ? "-" : "") + "$" + Math.abs(v) + "M";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    lost: wt("hook", /^lost/), moto0: wt("hook", /motorcycles/),
    how: B.how.start, three: wt("how", /^three/), profit: wt("how", /profit/), add: wt("how", /^add/),
    bikes: B.bikes.start, motos: wt("bikes", /motorcycles/), pct: wt("bikes", /16%/), biz1: wt("bikes", /business/), n29: wt("bikes", /\$29/),
    ev: B.electric.start, elec: wt("electric", /electric/), live: wt("electric", /LiveWire/), another: wt("electric", /Another/), n75: wt("electric", /\$75/),
    total: B.total.start, two: wt("total", /^Two/), losses: wt("total", /losses/), made: wt("total", /made/), n387: wt("total", /\$387/),
    third: B.third.start, thirdW: wt("third", /third/), record: wt("third", /record/), n490: wt("third", /\$490/), more: wt("third", /more/), whole: wt("third", /whole/),
    never: B.never.start, builds: wt("never", /builds/), sells: wt("never", /sells/),
    rev: B.reveal.start, loan: wt("reveal", /loan/), buy: wt("reveal", /buy/), harley: wt("reveal", /Harley/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  function wheel(ctx, cx, cy, r, t) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.64, 0, 7); ctx.fillStyle = CHROME; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 7); ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.17, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
  }
  /** A plain cruiser motorcycle, centred on x, y (about 470 x 260 at s = 1). ev: an electric bike (battery, bolt, no exhaust). */
  function moto(ctx, x, y, s, t, { ev = false, spin = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const tt = t * spin;
    if (!ev) { // exhaust
      ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-20, 62); ctx.lineTo(-210, 84); ctx.stroke();
      ctx.strokeStyle = CHROME; ctx.lineWidth = 14; ctx.stroke();
    }
    wheel(ctx, -160, 70, 68, tt); wheel(ctx, 165, 70, 68, tt);
    // fenders
    ctx.lineWidth = 26; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.arc(-160, 70, 84, Math.PI * 1.02, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(165, 70, 84, Math.PI * 1.25, Math.PI * 1.9); ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = ev ? C.white : C.paper;
    ctx.beginPath(); ctx.arc(-160, 70, 84, Math.PI * 1.02, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(165, 70, 84, Math.PI * 1.25, Math.PI * 1.9); ctx.stroke();
    // frame and fork
    ctx.strokeStyle = C.ink; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-160, 70); ctx.lineTo(-70, 0); ctx.lineTo(95, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(110, -90); ctx.lineTo(165, 70); ctx.stroke();
    // engine, or battery
    if (ev) { rrect(ctx, -80, -10, 140, 82, 14); ctx.fillStyle = DEEP; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); }
    else {
      ctx.save(); ctx.translate(-10, 20);
      [[-0.45, -28], [0.45, 28]].forEach(([r, dx]) => { ctx.save(); ctx.translate(dx, -10); ctx.rotate(r); rrect(ctx, -22, -50, 44, 70, 10); ctx.fillStyle = CHROME; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); });
      rrect(ctx, -55, 0, 110, 58, 14); ctx.fillStyle = CHROME; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    // seat and tank
    rrect(ctx, -160, -62, 150, 36, 18); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.ellipse(40, -58, 86, 42, -0.08, 0, 7); ctx.fillStyle = ev ? C.white : C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (ev) { // lightning bolt on the tank
      ctx.beginPath(); ctx.moveTo(48, -92); ctx.lineTo(18, -52); ctx.lineTo(42, -52); ctx.lineTo(26, -20); ctx.lineTo(68, -66); ctx.lineTo(44, -66); ctx.lineTo(62, -92); ctx.closePath();
      ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    } else { ctx.beginPath(); ctx.ellipse(40, -60, 58, 12, -0.08, 0, 7); ctx.fillStyle = DEEP; ctx.fill(); }
    // handlebar and headlight
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(105, -92); ctx.lineTo(118, -138); ctx.lineTo(80, -152); ctx.stroke();
    ctx.beginPath(); ctx.arc(150, -66, 24, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.restore();
  }
  /** A red down arrow. */
  function downArrow(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-34, -90); ctx.lineTo(34, -90); ctx.lineTo(34, 10); ctx.lineTo(72, 10); ctx.lineTo(0, 92); ctx.lineTo(-72, 10); ctx.lineTo(-34, 10); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  /** A red cross over something, drawn stroke by stroke as k goes 0..1. */
  function cross(ctx, x, y, r, k, lw = 14) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = lw; ctx.lineCap = "round";
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); ctx.stroke(); }
    ctx.restore();
  }
  /** A wrench (building a bike). */
  function wrench(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.7 + 0.08 * Math.sin(t * 5));
    rrect(ctx, -22, -20, 44, 190, 20); ctx.fillStyle = CHROME; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -60, 62, 0, 7); ctx.fillStyle = CHROME; ctx.fill(); ctx.stroke();
    rrect(ctx, -24, -132, 48, 80, 8); ctx.fillStyle = "#12332A"; ctx.fill();
    ctx.restore();
  }
  /** A gold price tag with "$" (selling a bike). */
  function priceTag(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.15 + 0.05 * Math.sin(t * 4));
    ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(90, -80); ctx.lineTo(90, 80); ctx.lineTo(-60, 80); ctx.lineTo(-120, 0); ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-70, 0, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "$", 18, 6, { font: FONT, size: 120, fill: C.ink });
    ctx.restore();
  }
  /** The loan paper: the reveal. */
  function loanDoc(ctx, x, y, s, t, rot = -0.06) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-160, -200); ctx.lineTo(110, -200); ctx.lineTo(160, -150); ctx.lineTo(160, 200); ctx.lineTo(-160, 200); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(110, -200); ctx.lineTo(110, -150); ctx.lineTo(160, -150); ctx.fillStyle = "#D9D1B8"; ctx.fill(); ctx.stroke();
    text(ctx, "LOAN", -6, -128, { font: FONT, size: 92, fill: C.ink });
    moto(ctx, 0, -10, 0.34, t, { spin: 0 });
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 9; ctx.lineCap = "round";
    [70, 104].forEach((ly) => { ctx.beginPath(); ctx.moveTo(-120, ly); ctx.lineTo(120, ly); ctx.stroke(); });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-120, 160);
    for (let i = 0; i <= 12; i++) ctx.lineTo(-120 + i * 12, 160 - 14 * Math.sin(i * 1.3));
    ctx.stroke();
    ctx.beginPath(); ctx.arc(95, 150, 34, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    text(ctx, "$", 95, 153, { font: FONT, size: 44, fill: C.ink });
    ctx.restore();
  }
  /** A marker card: one picture for one business. kind: moto | ev | q (hidden) | loan (revealed). */
  function card(ctx, x, y, s, kind, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 50 : 20; ctx.shadowOffsetY = glow > 0 ? 0 : 8;
    rrect(ctx, -115, -90, 230, 180, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = kind === "q" || kind === "loan" ? C.gold : "rgba(255,255,255,.3)"; ctx.stroke();
    if (kind === "moto") moto(ctx, 0, -4, 0.4, t);
    else if (kind === "ev") moto(ctx, 0, -4, 0.4, t, { ev: true });
    else if (kind === "q") text(ctx, "?", 0, 8, { font: FONT, size: 130 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold });
    else loanDoc(ctx, 0, 0, 0.4, t, 0);
    ctx.restore();
  }

  // ---------- the chart ----------
  const bar1 = (t) => tw(t, T.n29 - 0.3, T.n29 + 0.3, ease.easeBackOut.overshoot(1.4));
  const bar2 = (t) => tw(t, T.n75 - 0.3, T.n75 + 0.3, ease.easeBackOut.overshoot(1.4));
  const bar3 = (t) => tw(t, T.record, T.n490 + 0.7, ease.easeCubicOut);
  const flyK = (t) => tw(t, T.add - 0.1, T.add + 0.5);
  const LY = ZY - TOTAL * K; // the whole company's profit line
  const flipK = (t) => tw(t, T.loan - 0.12, T.loan + 0.18); // the "?" card turns into the loan
  const markerY = (i, t) => (i === 2 ? Math.min(ZY - 80, ZY - (LEND * K * bar3(t)) / 2) : ZY - 80);

  function chart(ctx, t) {
    const axA = tw(t, T.profit - 0.1, T.profit + 0.5);
    if (axA <= 0) return;
    // zero line
    ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(540 - 440 * axA, ZY); ctx.lineTo(540 + 440 * axA, ZY); ctx.stroke(); ctx.restore();
    // the bars, to scale
    const bars = [[MOTO, bar1(t), C.red], [EV, bar2(t), C.red], [LEND, bar3(t), C.green]];
    bars.forEach(([v, k, fill], i) => {
      if (k <= 0) return;
      const h = Math.abs(v) * K * k, x = COLX[i] - CW / 2, y = v < 0 ? ZY : ZY - h;
      let flash = 0;
      if (v < 0) flash = Math.max(bump(t, i === 0 ? T.two : T.losses, 0.5), 0);
      ctx.save();
      ctx.shadowColor = v < 0 ? `rgba(255,81,72,${0.4 + 0.6 * flash})` : "rgba(43,227,138,.5)"; ctx.shadowBlur = 24 + 30 * flash;
      rrect(ctx, x, y, CW, Math.max(4, h), 10); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      // the part above the whole company's line glows on "more than the whole company"
      if (i === 2 && ZY - h < LY) {
        const g = win(t, T.more - 0.1, D + 1, 0.3, 0.3);
        if (g > 0) {
          ctx.save(); ctx.globalAlpha = g * (0.55 + 0.25 * Math.sin(t * 7));
          rrect(ctx, x, ZY - h, CW, LY - (ZY - h), 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
          // bracket on the right of the bar
          ctx.save(); ctx.globalAlpha = g; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.lineCap = "round";
          const bx = x + CW + 22; ctx.beginPath(); ctx.moveTo(bx - 12, ZY - h); ctx.lineTo(bx, ZY - h); ctx.lineTo(bx, LY); ctx.lineTo(bx - 12, LY); ctx.stroke(); ctx.restore();
        }
      }
      // amount: below a red bar, above the green one, centred on the column
      const la = clamp(k * 3), ps = 0.7 + 0.3 * pop(t, i === 0 ? T.n29 : i === 1 ? T.n75 : T.n490, 0.3);
      ctx.save(); ctx.translate(COLX[i], v < 0 ? ZY + 100 : ZY - h - 52); ctx.scale(ps, ps);
      text(ctx, usdM(v), 0, 0, { font: FONT, size: v < 0 ? 60 : 78, fill: v < 0 ? C.red : C.gold, alpha: la, stroke: C.ink, sw: 14 });
      ctx.restore();
    });
    // the whole company's profit: a dashed line at $387M, drawn on "$387 million"
    const lk = tw(t, T.n387 - 0.35, T.n387 + 0.35);
    if (lk > 0) {
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([22, 14]); ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.moveTo(110, LY); ctx.lineTo(110 + 860 * lk, LY); ctx.stroke(); ctx.restore();
      const ps = 0.7 + 0.3 * pop(t, T.n387, 0.3);
      ctx.save(); ctx.translate(COLX[1], LY - 46); ctx.scale(ps, ps);
      text(ctx, usdM(TOTAL), 0, 0, { font: FONT, size: 66, fill: C.white, alpha: clamp(lk * 2), stroke: C.ink, sw: 14 });
      ctx.restore();
    }
    // the markers sit on the zero line once the cards have flown down (the third rides inside its bar)
    const fk = flyK(t);
    if (fk >= 1) {
      ["moto", "ev", "q"].forEach((kind, i) => {
        let s = 0.62, kd = kind;
        if (i === 2) { const f = flipK(t); s *= Math.abs(Math.cos(Math.PI * f)) * (1 + 0.25 * bump(t, T.loan + 0.18, 0.5)); kd = f < 0.5 ? "q" : "loan"; }
        const hi = (i === 0 && win(t, T.biz1 - 0.3, T.ev, 0.2, 0.3)) || (i === 1 && win(t, T.another - 0.3, T.total, 0.2, 0.3)) || 0;
        card(ctx, COLX[i], markerY(i, t), s * (1 + 0.1 * hi), kd, t, i === 2 ? Math.max(bump(t, T.thirdW, 0.6), clamp((t - T.loan) / 0.3)) : 0);
      });
    }
  }

  // ---------- the stage: one subject at a time ----------
  function stage(ctx, t) {
    // the motorcycle (premise, on screen from frame 0)
    const mA = 1 - tw(t, T.three - 0.2, T.three + 0.15);
    if (mA > 0) {
      ctx.save(); ctx.globalAlpha *= mA;
      const z = 1 + 0.06 * bump(t, T.moto0, 0.5), y = SY + 10 + Math.sin(t * 9) * 2;
      // road
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 6; ctx.setLineDash([40, 30]); ctx.lineDashOffset = t * 400;
      ctx.beginPath(); ctx.moveTo(120, y + 105); ctx.lineTo(960, y + 105); ctx.stroke(); ctx.restore();
      moto(ctx, SX - 40, y, 1.0 * z, t);
      downArrow(ctx, SX + 300, SY - 90, pop(t, T.lost - 0.05, 0.3) * (1 + 0.08 * Math.sin(t * 6)));
      ctx.restore();
    }
    // three cards, added up: they appear on "three", then fly down to the chart on "add up"
    const cA = tw(t, T.three - 0.2, T.three + 0.1), fk = flyK(t);
    if (cA > 0 && fk < 1) {
      ["moto", "ev", "q"].forEach((kind, i) => {
        const s0 = pop(t, T.three - 0.15 + i * 0.18, 0.3), e = ease.easeCubicInOut(fk);
        const x = COLX[i], y = lerp(SY, ZY - 80, e) - Math.sin(Math.PI * e) * 120, s = lerp(1, 0.62, e) * s0;
        card(ctx, x, y, s, kind, t);
      });
      const pA = (1 - fk) * tw(t, T.three + 0.3, T.three + 0.6);
      [395, 685].forEach((px) => text(ctx, "+", px, SY + 6, { font: FONT, size: 90, fill: C.white, alpha: pA, stroke: C.ink, sw: 12 }));
    }
    // shipments fell 16%: 4 of 25 bikes drop out
    const gA = win(t, T.bikes - 0.1, T.ev + 0.1, 0.3, 0.3);
    if (gA > 0) {
      ctx.save(); ctx.globalAlpha *= gA;
      const outSet = new Set([4, 9, 14, 24]); // 4 of 25 = 16%
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        const n = r * 5 + c, x = 260 + c * 140, y = 505 + r * 66, k = pop(t, T.bikes + 0.04 * n, 0.3);
        const gone = outSet.has(n) ? tw(t, T.pct - 0.1, T.pct + 0.5) : 0;
        if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha *= 1 - 0.75 * gone;
        moto(ctx, x, y + 30 * gone, 0.17 * k, t);
        ctx.restore();
        if (gone > 0) cross(ctx, x, y + 4, 26, gone, 8);
      }
      ctx.restore();
    }
    // the electric bike
    const eA = win(t, T.ev - 0.05, T.total + 0.1, 0.3, 0.3);
    if (eA > 0) {
      ctx.save(); ctx.globalAlpha *= eA;
      const z = (0.7 + 0.3 * pop(t, T.ev, 0.35)) * (1 + 0.06 * bump(t, T.elec, 0.5) + 0.06 * bump(t, T.live, 0.5));
      moto(ctx, SX, SY + 10, 0.95 * z, t, { ev: true });
      downArrow(ctx, SX + 330, SY - 80, pop(t, T.another - 0.05, 0.3));
      ctx.restore();
    }
    // never builds, never sells
    const nA = win(t, T.never - 0.05, T.loan - 0.05, 0.25, 0.25);
    if (nA > 0) {
      ctx.save(); ctx.globalAlpha *= nA;
      wrench(ctx, 250, SY + 10, pop(t, T.never, 0.3) * 0.95, t);
      cross(ctx, 250, SY + 10, 110, tw(t, T.builds - 0.05, T.builds + 0.35), 18);
      priceTag(ctx, 580, SY + 10, pop(t, T.sells - 0.45, 0.3), t);
      cross(ctx, 580, SY + 10, 110, tw(t, T.sells - 0.05, T.sells + 0.35), 18);
      ctx.restore();
    }
    // the answer: the loan paper, on "loan"
    const lk = pop(t, T.loan - 0.05, 0.35);
    if (lk > 0) loanDoc(ctx, 400, SY + 10, 0.92 * lk * (1 + 0.05 * bump(t, T.buy, 0.4) + 0.06 * bump(t, T.harley, 0.4)), t);
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const by = ZY - 215, stops = [
      [0, 880, SY + 160, 0.3], [T.how + 0.2, 540, SY + 175, 0.27], [T.biz1 - 0.6, COLX[0], by, 0.28],
      [T.another - 0.6, COLX[1], by, 0.28], [T.thirdW - 0.2, COLX[2], by, 0.28],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    let x = lerp(p[1], q[1], k), y = lerp(p[2], q[2], k), s = lerp(p[3], q[3], k);
    if (i === 4) { // ride the third bar up, then stand on its top
      const top = ZY - LEND * K * bar3(t);
      y = Math.min(y, top - 178);
      if (t > T.more) x = COLX[2] + 0;
    }
    const run = (i > 0 && k > 0 && k < 1) || (t > T.record && t < T.n490 + 0.7);
    y -= 70 * Math.sin(Math.PI * clamp((t - T.loan + 0.1) / 0.5));
    const hop = [T.n29, T.n75].find((c) => t >= c && t < c + 0.5);
    if (hop !== undefined) y -= 30 * Math.sin(Math.PI * clamp((t - hop) / 0.5));
    const look = t < T.how ? [-0.8, -0.2] : t < T.never ? [0, 0.6] : [-0.6, -0.8];
    drawBuck(ctx, x, y, { s, t, run, look, flip: i > 0 && q[1] < p[1] && run, streaks: run && k > 0 && k < 1 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.loan - 0.05, 0.4) + 0.6 * bump(t, T.lost - 0.05, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.lost) + bump(t, T.n29) + bump(t, T.n75) + bump(t, T.n387) + bump(t, T.n490, 0.5) + bump(t, T.loan - 0.05, 0.5))
      + 0.03 * win(t, T.total, T.never, 0.6, 0.5);
    const camY = -46 * win(t, T.total, D + 1, 0.6, 0.5); // lift the chart while the totals are compared, so its labels stay clear of the captions
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy + camY); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "HARLEY-DAVIDSON LOST MONEY", "SELLING MOTORCYCLES", 1, { k2: 1 + 0.06 * bump(t, T.moto0) });
    chart(ctx, t);
    stage(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.lost - 0.05, type: "thud" },
    { t: T.three - 0.15, type: "pop" }, { t: T.three + 0.03, type: "pop" }, { t: T.three + 0.21, type: "pop" },
    { t: T.add - 0.1, type: "swish" },
    { t: T.bikes, type: "whoosh", dur: 0.4 }, { t: T.pct - 0.1, type: "beep" }, { t: T.n29 - 0.3, type: "thud" },
    { t: T.ev - 0.05, type: "whoosh", dur: 0.4 }, { t: T.n75 - 0.3, type: "thud" },
    { t: T.n387 - 0.35, type: "swish" }, { t: T.n387, type: "pop" },
    { t: T.record, type: "rise", dur: Math.max(0.5, T.n490 + 0.7 - T.record) }, { t: T.n490, type: "pop" }, { t: T.more - 0.1, type: "swish" },
    { t: T.builds - 0.05, type: "beep" }, { t: T.sells - 0.05, type: "beep" },
    { t: T.loan - 0.12, type: "swish" }, { t: T.loan - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
