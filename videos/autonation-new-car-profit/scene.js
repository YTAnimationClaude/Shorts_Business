// Car dealers make surprisingly little selling new cars (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a stage with one subject at a time (the new car, the four counters, the dealership, the used car, the
// repair lift, the closed door of the fourth counter) above two bars drawn to true scale, SALES and GROSS PROFIT,
// 900 px = 100%. Each counter's slice is filled in both bars as its numbers are spoken; the fourth counter's profit
// waits as a "?" in the bar until the last line.
// Numbers (AutoNation 2025 Form 10-K, Item 7; sources in script.json):
//   share of total revenue:      new 49%, used 28%, parts and service 17%, finance and insurance 5%  (sum 99%; the last 1%,
//                                other revenue, is left as empty track)
//   share of total gross profit: new 13%, used 9%,  parts and service 48%, finance and insurance 30% (sum 100%)
//   cross-check: F&I $1,464.4M / gross profit $4,948.5M = 29.6%; / revenue $27,631.4M = 5.3%; P&S $2,355.1M / $4,948.5M = 47.6%
// Props are generic: plain cars, a plain showroom with the company name as plain text, a lift, a desk. No logos.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BX = 90, BW = 900, BH = 110, SBY = 1010, PBY = 1222; // the two bars
const px = (pct) => BW * pct / 100;
const SX = 540, SY = 690; // the stage
const USED = "#9DB2A8"; // a muted grey-green for used cars (a prop colour, not a palette change)
const CAT = {
  neu: { sales: 49, profit: 13, fill: C.paper, ink: C.ink },
  used: { sales: 28, profit: 9, fill: USED, ink: C.ink },
  rep: { sales: 17, profit: 48, fill: C.green, ink: C.ink },
  fi: { sales: 5, profit: 30, fill: C.gold, ink: C.ink },
};
{ let s = 0, p = 0; for (const c of Object.values(CAT)) { c.sx = BX + px(s); c.sw = px(c.sales); c.px = BX + px(p); c.pw = px(c.profit); s += c.sales; p += c.profit; } }

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    little: wt("hook", /little/), newH: wt("hook", /^new/),
    cnt: B.counters.start, four: wt("counters", /four/), c1: wt("counters", /^new/), c2: wt("counters", /^used/), c3: wt("counters", /repairs/), c4: wt("counters", /^one/),
    half0: B.half.start, an: wt("half", /AutoNation/), biggest: wt("half", /biggest/), newC: wt("half", /^new/), half: wt("half", /^half/), y25: wt("half", /2025/),
    gp: B.newgp.start, n13: wt("newgp", /13%/), gross: wt("newgp", /gross/),
    used: B.used.start, u28: wt("used", /28%/), u9: wt("used", /^9%/),
    rep: B.repairs.start, parts: wt("repairs", /parts/), r17: wt("repairs", /17%/), r48: wt("repairs", /48%/),
    rev: B.reveal.start, office: wt("reveal", /office/), sign: wt("reveal", /sign/), loan: wt("reveal", /loan/), warranty: wt("reveal", /warranty/),
    f5: wt("reveal", /^5%/), but: wt("reveal", /^but/), f30: wt("reveal", /30%/), profit: wt("reveal", /profit/), // the video ends on "profit"
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  // when each slice fills, in each bar
  const FILL = {
    neu: { s: T.half - 0.12, p: T.n13 - 0.12 }, used: { s: T.u28 - 0.12, p: T.u9 - 0.12 },
    rep: { s: T.r17 - 0.12, p: T.r48 - 0.12 }, fi: { s: T.f5 - 0.12, p: T.f30 - 0.08 },
  };
  const grow = (t, t0) => tw(t, t0, t0 + 0.45, ease.easeCubicOut);

  // ---------- props (all generic) ----------
  function wheel(ctx, x, y, r, t, spin) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(spin);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 7); ctx.fillStyle = "#C9D2CD"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); ctx.stroke(); }
    ctx.restore();
  }
  /** A plain car, side view, centred at x, y (the bottom of the wheels is about y + 95 at s = 1). */
  function car(ctx, x, y, s, t, { body = C.white, used = false, shine = 0, spin = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (used) ctx.rotate(-0.025);
    // shadow
    ctx.beginPath(); ctx.ellipse(0, 100, 250, 18, 0, 0, 7); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fill();
    // cabin
    ctx.beginPath(); ctx.moveTo(-140, -20); ctx.lineTo(-90, -105); ctx.quadraticCurveTo(-80, -118, -60, -118); ctx.lineTo(70, -118); ctx.quadraticCurveTo(92, -118, 104, -100); ctx.lineTo(160, -20); ctx.closePath();
    ctx.fillStyle = body; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // windows
    ctx.fillStyle = "#1E4A3C";
    ctx.beginPath(); ctx.moveTo(-112, -30); ctx.lineTo(-76, -96); ctx.lineTo(-6, -96); ctx.lineTo(-6, -30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(10, -96); ctx.lineTo(80, -96); ctx.lineTo(126, -30); ctx.closePath(); ctx.fill();
    if (shine > 0) { ctx.save(); ctx.globalAlpha *= 0.5 * shine; ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(-60, -96); ctx.lineTo(-40, -96); ctx.lineTo(-80, -30); ctx.lineTo(-100, -30); ctx.fill(); ctx.restore(); }
    // body
    rrect(ctx, -240, -32, 480, 102, 40); ctx.fillStyle = body; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // door line, handle, lights
    ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(2, -28); ctx.lineTo(2, 60); ctx.stroke();
    rrect(ctx, 24, -8, 40, 12, 6); ctx.fillStyle = C.ink; ctx.fill();
    rrect(ctx, 214, -14, 26, 26, 8); ctx.fillStyle = C.gold; ctx.fill();
    rrect(ctx, -240, -14, 20, 26, 8); ctx.fillStyle = C.red; ctx.fill();
    if (used) {
      // a door of another colour, a dent and a patch of rust
      ctx.save(); rrect(ctx, -240, -32, 480, 102, 40); ctx.clip();
      ctx.fillStyle = "#C9B98E"; ctx.fillRect(2, -32, 120, 102);
      ctx.restore();
      rrect(ctx, -240, -32, 480, 102, 40); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-170, 10); ctx.quadraticCurveTo(-140, 30, -110, 8); ctx.stroke();
      ctx.fillStyle = "#9A5B34"; ctx.beginPath(); ctx.ellipse(160, 40, 26, 14, 0.3, 0, 7); ctx.fill();
    }
    wheel(ctx, -140, 70, 46, t, spin); wheel(ctx, 140, 70, 46, t, spin);
    ctx.restore();
    // sparkles on a new car
    if (shine > 0) {
      [[-150, -150, 0], [190, -110, 1.3], [40, -190, 2.4]].forEach(([dx, dy, ph]) => {
        const k = shine * (0.5 + 0.5 * Math.sin(t * 5 + ph));
        if (k <= 0.05) return;
        ctx.save(); ctx.translate(x + dx * s, y + dy * s); ctx.scale(k * s, k * s); ctx.fillStyle = C.white;
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 8 : 30; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
        ctx.restore();
      });
    }
  }
  /** Wrench icon. */
  function wrench(ctx, x, y, s, rot = -0.7, fill = C.paper) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -24, -20, 48, 190, 20); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -40, 58, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -110); ctx.lineTo(-22, -46); ctx.lineTo(22, -46); ctx.lineTo(22, -110); ctx.closePath(); ctx.fillStyle = C.bgB; ctx.fill();
    rrect(ctx, -16, -26, 32, 30, 4); ctx.fillStyle = fill; ctx.fill();
    ctx.restore();
  }
  /** A door: closed with a "?" plate, or opening onto the office. open 0..1. */
  function door(ctx, x, y, s, t, open = 0, q = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -130, -210, 260, 420, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = "#5E7A6E"; ctx.stroke();
    // the leaf swings open: drawn narrower as it opens
    const w = 236 * (1 - 0.82 * open);
    ctx.save(); ctx.translate(-118, 0);
    rrect(ctx, 0, -198, w, 396, 8); ctx.fillStyle = "#2F5C4C"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (open < 0.5) {
      ctx.globalAlpha *= 1 - open * 2;
      rrect(ctx, w * 0.18, -150, w * 0.64, 120, 10); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.lineWidth = 6; ctx.stroke();
      rrect(ctx, w * 0.18, 10, w * 0.64, 150, 10); ctx.stroke();
      ctx.beginPath(); ctx.arc(w - 30, 10, 12, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
      if (q > 0) text(ctx, "?", w / 2, -88, { font: FONT, size: 110 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, alpha: q });
    }
    ctx.restore();
    ctx.restore();
  }
  /** The little office: a desk with a lamp, a paper to sign and a pen. sign 0..1 draws the signature; papers 0..2. */
  function office(ctx, x, y, s, t, { sign = 0, papers = 1, glow = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) { const g = ctx.createRadialGradient(0, -40, 20, 0, -40, 380); g.addColorStop(0, `rgba(255,197,61,${0.45 * glow})`); g.addColorStop(1, "rgba(255,197,61,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -420, 800, 760); }
    // lamp
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-200, -10); ctx.lineTo(-170, -170); ctx.lineTo(-90, -210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-130, -250); ctx.lineTo(-40, -250); ctx.lineTo(-60, -180); ctx.lineTo(-110, -180); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.stroke();
    // desk
    rrect(ctx, -300, -10, 600, 46, 10); ctx.fillStyle = "#8A5A33"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -270, 36, 150, 170, 8); ctx.fill(); ctx.stroke(); rrect(ctx, 120, 36, 150, 170, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; [80, 150].forEach((yy) => { rrect(ctx, -220, yy, 50, 12, 6); ctx.fill(); rrect(ctx, 170, yy, 50, 12, 6); ctx.fill(); });
    // papers: the loan, then the warranty (a shield) on top
    const paper = (dx, dy, rot, k, mark) => {
      if (k <= 0) return;
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot); ctx.scale(k, k);
      rrect(ctx, -95, -120, 190, 240, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = "rgba(3,16,11,.35)"; for (let i = 0; i < 5; i++) rrect(ctx, -70, -70 + i * 28, i === 4 ? 80 : 140, 10, 5), ctx.fill();
      if (mark === "$") text(ctx, "$", 0, -94, { font: FONT, size: 40, fill: C.green, stroke: C.ink, sw: 6 });
      else { ctx.beginPath(); ctx.moveTo(0, -112); ctx.lineTo(24, -102); ctx.lineTo(20, -80); ctx.lineTo(0, -68); ctx.lineTo(-20, -80); ctx.lineTo(-24, -102); ctx.closePath(); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-70, 90); ctx.lineTo(70, 90); ctx.stroke();
      ctx.restore();
    };
    paper(-10, -110, -0.08, clamp(papers), "$");
    paper(90, -100, 0.1, clamp(papers - 1), "shield");
    // signature on the top paper, then the pen
    const top = papers > 1 ? [90, -100, 0.1] : [-10, -110, -0.08];
    ctx.save(); ctx.translate(top[0], top[1]); ctx.rotate(top[2]);
    let pen = [-60, 80];
    if (sign > 0) {
      ctx.strokeStyle = "#1D4FA0"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath();
      const n = Math.floor(40 * clamp(sign));
      for (let i = 0; i <= n; i++) { const u = i / 40, xx = -60 + 120 * u, yy = 80 + Math.sin(u * 18) * 10 - u * 6; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); pen = [xx, yy]; }
      ctx.stroke();
    }
    ctx.save(); ctx.translate(pen[0] + 6, pen[1] - 50); ctx.rotate(0.45);
    rrect(ctx, -9, -60, 18, 110, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, 50); ctx.lineTo(0, 66); ctx.lineTo(9, 50); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }
  /** A plain showroom with the company name as plain text. */
  function showroom(ctx, x, y, s, t, k2 = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // pennants
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-330, -230); ctx.quadraticCurveTo(0, -170, 330, -230); ctx.stroke();
    [C.gold, C.green, C.red, C.paper, C.gold, C.green, C.red].forEach((c, i) => {
      const u = (i + 0.5) / 7, px0 = -330 + 660 * u, py0 = -230 + 60 * 4 * u * (1 - u) * 1 + 0;
      ctx.save(); ctx.translate(px0, py0); ctx.rotate(Math.sin(t * 4 + i) * 0.12);
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(0, 44); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    });
    // building and glass front
    rrect(ctx, -320, -150, 640, 330, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -290, -30, 580, 190, 8); ctx.fillStyle = "#1E4A3C"; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 5; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-290 + i * 145, -30); ctx.lineTo(-290 + i * 145, 160); ctx.stroke(); }
    // a car in the window
    car(ctx, 0, 90, 0.42, t, { body: C.white });
    // sign: the name, centred in its panel
    rrect(ctx, -270, -130, 540, 80, 12); ctx.fillStyle = C.ink; ctx.fill();
    const sz = Math.min(62, 62 * 480 / measure(ctx, "AUTONATION", FONT, 62));
    ctx.save(); ctx.translate(0, -88); const k = 1 + 0.12 * k2; ctx.scale(k, k);
    text(ctx, "AUTONATION", 0, 0, { font: FONT, size: sz, fill: C.white });
    ctx.restore();
    ctx.restore();
  }
  /** A car raised on a lift, with a wrench beside it. */
  function lift(ctx, x, y, s, t, raise = 1, wk = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const up = 70 * raise;
    // posts and arms
    rrect(ctx, -300, -120, 36, 330, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, 264, -120, 36, 330, 8); ctx.fill(); ctx.stroke();
    rrect(ctx, -300, 120 - up, 600, 22, 8); ctx.fillStyle = "#C9D2CD"; ctx.fill(); ctx.stroke();
    rrect(ctx, -330, 200, 660, 22, 8); ctx.fillStyle = "#5E7A6E"; ctx.fill(); ctx.stroke();
    car(ctx, 0, 20 - up, 0.95, t, { body: C.white, spin: t * 6 * raise });
    ctx.restore();
    if (wk > 0) wrench(ctx, x + 300 * s, y - 150 * s, 0.75 * s * wk, -0.6 + Math.sin(t * 5) * 0.25, C.paper);
  }
  /** A small bill in flight. */
  function flyBill(ctx, x, y, rot, a, fill = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -34, -18, 68, 36, 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 10, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  }
  /** Money flies from the stage into a slice of a bar, along an arc. */
  function flow(ctx, t, t0, from, to, n = 6, dur = 0.6) {
    for (let i = 0; i < n; i++) {
      const s = t0 + i * 0.06, k = clamp((t - s) / dur); if (k <= 0 || k >= 1) continue;
      const e = ease.easeCubicInOut(k), x = lerp(from[0] + (i - n / 2) * 14, to[0], e), y = lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * 90;
      flyBill(ctx, x, y, (i - 3) * 0.3 + e * 3, Math.sin(Math.PI * k) * 1.4);
    }
  }

  // ---------- the two bars, to scale ----------
  function barTrack(ctx, y, label, a, lk) {
    text(ctx, label, 540, y - 44, { font: FONT, size: 48, fill: C.white, stroke: C.ink, sw: 12, alpha: a * (1 + 0.0 * lk) });
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, BX, y, BW, BH, 18); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.stroke();
    ctx.restore();
  }
  function segment(ctx, x, w, y, k, c, label, t, t0, { dim = 0, glow = 0, size = 54 } = {}) {
    if (k <= 0) return;
    const ww = w * k;
    ctx.save();
    ctx.shadowColor = glow ? `rgba(255,197,61,${glow})` : "rgba(0,0,0,.4)"; ctx.shadowBlur = glow ? 46 : 14; ctx.shadowOffsetY = glow ? 0 : 6;
    rrect(ctx, x + 3, y + 3, Math.max(8, ww - 6), BH - 6, 14); ctx.fillStyle = c.fill; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (dim > 0) { ctx.globalAlpha = 0.45 * dim; ctx.fillStyle = C.ink; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
    if (label && k > 0.6) {
      const ps = 0.7 + 0.3 * pop(t, t0 + 0.25, 0.3), fit = Math.min(size, size * (w - 16) / measure(ctx, label, FONT, size));
      ctx.save(); ctx.translate(x + w / 2, y + BH / 2 + 3); ctx.scale(ps, ps);
      text(ctx, label, 0, 0, { font: FONT, size: fit, fill: c.ink, alpha: clamp((k - 0.6) / 0.3) * (1 - 0.4 * dim) });
      ctx.restore();
    }
  }
  function barsDraw(ctx, t) {
    barTrack(ctx, SBY, "SALES", 1, 0);
    barTrack(ctx, PBY, "GROSS PROFIT", 1, 0);
    const focus = t < T.used ? "neu" : t < T.rep ? "used" : t < T.rev ? "rep" : "fi";
    for (const [id, c] of Object.entries(CAT)) {
      const ks = grow(t, FILL[id].s), kp = grow(t, FILL[id].p);
      const dim = id === focus ? 0 : 0.6 * tw(t, (id === "neu" ? T.used : id === "used" ? T.rep : T.rev) - 0.1, (id === "neu" ? T.used : id === "used" ? T.rep : T.rev) + 0.3);
      const glow = id === "fi" && t >= T.f30 ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
      segment(ctx, c.sx, c.sw, SBY, ks, c, id === "fi" ? "" : `${c.sales}%`, t, FILL[id].s, { dim, glow: id === "fi" && t >= T.f5 ? 0.5 : 0 });
      segment(ctx, c.px, c.pw, PBY, kp, c, `${c.profit}%`, t, FILL[id].p, { dim, glow, size: id === "fi" ? 78 : id === "rep" ? 66 : 54 });
    }
    // the fourth counter's 5% of sales is too thin to hold its label: a chip above it, pointing down
    const k5 = pop(t, FILL.fi.s + 0.25, 0.3);
    if (k5 > 0) {
      const cx = CAT.fi.sx + CAT.fi.sw / 2, chx = 846, chy = SBY - 46;
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.globalAlpha = clamp(k5);
      ctx.beginPath(); ctx.moveTo(chx + 60, chy + 8); ctx.lineTo(cx, SBY + 6); ctx.stroke(); ctx.restore();
      chip(ctx, "5%", chx, chy, k5, { size: 50, ...CHIP.gold });
    }
    // the thin profit slices of new and used cars: their number also stands large above the slice while it is spoken
    [["neu", T.n13, T.used], ["used", T.u9, T.rep]].forEach(([id, t0, t1]) => {
      const c = CAT[id], k = pop(t, t0 - 0.05, 0.3) * clamp((t1 - t) / 0.25);
      if (k <= 0) return;
      const cx = id === "neu" ? 160 : 200, cy = PBY - 52;
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.globalAlpha = clamp(k);
      ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(c.px + c.pw / 2, PBY + 8); ctx.stroke(); ctx.restore();
      chip(ctx, `${c.profit}%`, cx, cy, k, { size: 58, ...CHIP.gold });
    });
    // the fourth counter's share of the profit waits as a "?" inside the bar
    const qA = win(t, FILL.rep.p + 0.45, FILL.fi.p + 0.05, 0.3, 0.12);
    if (qA > 0) {
      ctx.save(); ctx.globalAlpha *= qA; rrect(ctx, CAT.fi.px + 4, PBY + 4, CAT.fi.pw - 8, BH - 8, 14); ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore();
      text(ctx, "?", CAT.fi.px + CAT.fi.pw / 2, PBY + BH / 2 + 4, { font: FONT, size: 96 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, alpha: qA, stroke: C.ink, sw: 12 });
    }
    // bills fly from the stage into each slice as it fills
    for (const [id, c] of Object.entries(CAT)) {
      flow(ctx, t, FILL[id].s - 0.45, [SX - 60, SY + 120], [c.sx + c.sw / 2, SBY + 20]);
      flow(ctx, t, FILL[id].p - 0.45, [SX - 60, SY + 120], [c.px + c.pw / 2, PBY + 20], id === "fi" ? 10 : 6);
    }
  }

  // ---------- the stage: one subject at a time ----------
  const ICON_X = [210, 430, 650, 870]; // the four counters in a row
  function stage(ctx, t) {
    // the new car: the hook, then again when new cars' numbers are spoken
    const nA = Math.max(win(t, -1, T.c1 - 0.1, 0.01, 0.25), win(t, T.newC - 0.2, T.used + 0.05, 0.3, 0.25));
    if (nA > 0) {
      ctx.save(); ctx.globalAlpha *= nA;
      const sink = 0.06 * tw(t, T.n13 - 0.1, T.n13 + 0.4); // the profit is small: the car looks a little smaller
      const k = (1.08 - sink) * (1 + 0.05 * bump(t, T.newH, 0.45) + 0.05 * bump(t, T.newC, 0.45)), dx = 30 * Math.sin(t * 0.8);
      car(ctx, SX - 70 + dx, SY + 20 + Math.sin(t * 2.2) * 4, k, t, { body: C.white, shine: 1 });
      // price tag on the windshield: a gold tag with "$"
      const tg = 1 + 0.12 * bump(t, T.little, 0.4);
      ctx.save(); ctx.translate(SX - 70 + dx + 60 * k, SY - 150 * k); ctx.rotate(0.12 + 0.05 * Math.sin(t * 3)); ctx.scale(tg, tg);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-30, 60); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-50, -36); ctx.lineTo(60, -36); ctx.lineTo(60, 36); ctx.lineTo(-50, 36); ctx.lineTo(-84, 0); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
      text(ctx, "$", 6, 3, { font: FONT, size: 56, fill: C.ink });
      ctx.restore();
      ctx.restore();
    }
    // the four counters, one picture each, as they are named
    const rA = win(t, T.c1 - 0.25, T.an + 0.05, 0.2, 0.3);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha *= rA;
      const y = SY - 30;
      [T.c1, T.c2, T.c3, T.c4].forEach((tt, i) => {
        const k = pop(t, tt - 0.12, 0.32) * (1 + 0.1 * bump(t, tt, 0.4));
        if (k <= 0) return;
        ctx.save(); ctx.translate(ICON_X[i], y); ctx.scale(k, k);
        ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fillStyle = "rgba(3,16,11,.75)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = i === 3 ? C.gold : "rgba(255,255,255,.3)"; ctx.stroke();
        if (i === 0) car(ctx, 0, -6, 0.36, t, { body: C.white, shine: 1 });
        if (i === 1) car(ctx, 0, -6, 0.36, t, { body: USED, used: true });
        if (i === 2) wrench(ctx, 0, 6, 0.55, -0.7, C.green);
        if (i === 3) door(ctx, 0, 0, 0.4, t, 0, 1);
        ctx.restore();
      });
      ctx.restore();
    }
    // the dealership
    const dA = win(t, T.an - 0.15, T.newC, 0.3, 0.25);
    if (dA > 0) { ctx.save(); ctx.globalAlpha *= dA; showroom(ctx, SX - 40, SY + 10, 0.92 * (0.9 + 0.1 * pop(t, T.an - 0.15, 0.4)), t, bump(t, T.biggest, 0.45)); ctx.restore(); }
    // the used car
    const uA = win(t, T.used - 0.1, T.rep + 0.05, 0.25, 0.25);
    if (uA > 0) {
      ctx.save(); ctx.globalAlpha *= uA;
      const k = 0.92 * (0.85 + 0.15 * pop(t, T.used - 0.1, 0.35)) * (1 + 0.04 * bump(t, T.u28, 0.4) + 0.04 * bump(t, T.u9, 0.4));
      car(ctx, SX - 70 + 20 * Math.sin(t * 0.9), SY + 20 + Math.sin(t * 2.6) * 4, k * 1.12, t, { body: USED, used: true });
      ctx.restore();
    }
    // repairs and parts: a car up on the lift
    const lA = win(t, T.rep - 0.1, T.rev + 0.05, 0.25, 0.25);
    if (lA > 0) {
      ctx.save(); ctx.globalAlpha *= lA;
      lift(ctx, SX - 60, SY + 10, 0.85 * (1 + 0.05 * bump(t, T.r48, 0.5)), t, tw(t, T.rep, T.rep + 0.9), pop(t, T.parts - 0.1, 0.3));
      ctx.restore();
    }
    // the fourth counter: the closed door with "?", which opens on "office"
    const oA = clamp((t - T.rev + 0.1) / 0.25);
    if (oA > 0) {
      ctx.save(); ctx.globalAlpha *= oA;
      const open = tw(t, T.office - 0.2, T.office + 0.35);
      const papers = (t >= T.loan - 0.1 ? 1 : 0) * pop(t, T.loan - 0.1, 0.3) + (t >= T.warranty - 0.1 ? 1 : 0) * pop(t, T.warranty - 0.1, 0.3);
      if (open > 0) office(ctx, SX - 40, SY + 90, 0.78 * (1 + 0.05 * bump(t, T.f30 - 0.05, 0.5)), t, { sign: tw(t, T.sign - 0.05, T.loan + 0.3), papers: Math.max(papers, 0), glow: tw(t, T.f30 - 0.1, T.f30 + 0.3) });
      const dk = 1 - tw(t, T.office + 0.1, T.office + 0.45);
      if (dk > 0) { ctx.save(); ctx.globalAlpha *= dk; door(ctx, SX - 40, SY + 30, 0.95 * (0.9 + 0.1 * pop(t, T.rev - 0.1, 0.35)), t, open, 1); ctx.restore(); }
      ctx.restore();
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const lane = [880, SY + 140];
    const stops = [
      [0, lane[0], lane[1], 0.33],
      [T.c1 - 0.2, ICON_X[0], SY + 165, 0.24], [T.c2 - 0.2, ICON_X[1], SY + 165, 0.24], [T.c3 - 0.2, ICON_X[2], SY + 165, 0.24], [T.c4 - 0.2, ICON_X[3] - 40, SY + 165, 0.24],
      [T.an - 0.1, lane[0], lane[1] + 10, 0.3],
      [T.rev + 0.2, 150, SY + 150, 0.3], [T.office + 0.2, 905, SY - 20, 0.3],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.5) : 1;
    let x = lerp(p[1], q[1], k), y = lerp(p[2], q[2], k), s = lerp(p[3], q[3], k);
    const run = i > 0 && k > 0 && k < 1;
    // a hop on every number
    for (const tt of [T.half, T.n13, T.u28, T.u9, T.r17, T.r48, T.f5]) if (t >= tt && t < tt + 0.45) y -= 40 * Math.sin(Math.PI * (t - tt) / 0.45);
    if (t >= T.f30 - 0.05) y -= 70 * Math.sin(Math.PI * clamp((t - T.f30 + 0.05) / 0.5));
    // a small droop when the new cars' profit is said
    const droop = win(t, T.n13, T.used, 0.2, 0.3);
    const look = t < T.cnt ? [-0.8, 0.1] : t > T.but ? [0, -0.9] : [-0.4, 0.4 * droop];
    drawBuck(ctx, x, y + 10 * droop, { s, t, run, look, tilt: -0.1 + 0.15 * droop, flip: run && q[1] < p[1], streaks: run && s > 0.28 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.f30 - 0.05, 0.45), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.half) + bump(t, T.n13) + bump(t, T.u28) + bump(t, T.u9) + bump(t, T.r17) + bump(t, T.r48) + bump(t, T.f5) + bump(t, T.f30 - 0.05, 0.5));
    // the camera leans toward the bars while numbers land, back to the stage when a new subject comes
    const toBars = Math.max(win(t, T.half - 0.3, T.gp + 0.6, 0.4, 0.4), win(t, T.n13 - 0.3, T.used, 0.4, 0.4), win(t, T.u28 - 0.3, T.rep, 0.4, 0.4), win(t, T.r17 - 0.3, T.rev, 0.4, 0.4), win(t, T.f5 - 0.3, D + 1, 0.4, 0.4));
    const camY = -26 * toBars + 14 * Math.sin(t * 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy - camY); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "CAR DEALERS MAKE LITTLE", "SELLING NEW CARS", 1, { k2: 1 + 0.06 * bump(t, T.newH) });
    stage(ctx, t);
    barsDraw(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.little, type: "pop" },
    { t: T.c1 - 0.12, type: "pop" }, { t: T.c2 - 0.12, type: "pop" }, { t: T.c3 - 0.12, type: "pop" }, { t: T.c4 - 0.12, type: "pop" },
    { t: T.an - 0.15, type: "whoosh", dur: 0.4 }, { t: T.newC - 0.2, type: "swish" },
    { t: FILL.neu.s - 0.4, type: "rise", dur: 0.4 }, { t: FILL.neu.s, type: "pop" },
    { t: FILL.neu.p - 0.4, type: "rise", dur: 0.4 }, { t: FILL.neu.p, type: "thud" },
    { t: T.used - 0.1, type: "whoosh", dur: 0.4 }, { t: FILL.used.s, type: "pop" }, { t: FILL.used.p, type: "pop" },
    { t: T.rep - 0.1, type: "whoosh", dur: 0.4 }, { t: FILL.rep.s, type: "pop" }, { t: FILL.rep.p - 0.4, type: "rise", dur: 0.4 }, { t: FILL.rep.p, type: "thud" },
    { t: T.rev - 0.1, type: "swish" }, { t: T.office - 0.2, type: "whoosh", dur: 0.4 }, { t: T.loan - 0.1, type: "pop" }, { t: T.warranty - 0.1, type: "pop" },
    { t: FILL.fi.s, type: "pop" }, { t: T.but - 0.3, type: "rise", dur: Math.max(0.3, T.f30 - T.but + 0.2) }, { t: T.f30 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
