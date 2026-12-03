// Macy's whole profit fits inside one side business (The Real Business)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture, one subject at a time under the headline:
//   hook    a gold PROFIT block drops into a "?" crate and disappears inside it (the premise, on screen from frame 0)
//   how     a plain store: green money flies IN, red money flies OUT, a little gold stays
//   sales   fiscal 2025 net sales as a column of cash drawn to scale, with a shirt, a shoe and a lipstick
//   profit  the column's gold top slice is the profit, drawn to the same scale; then one dollar with its under-3-cent sliver
//   side    the "?" crate again: it never sells a shirt
//   work    another company (a plain office tower) does the work and sends a "$" envelope into the crate
//   share   two columns to scale: profit $642M and the side business $669M; the profit column flies into the other and fits
//   reveal  the "?" flips into a plain credit card on "credit card"
// Arithmetic (Macy's, Inc. fiscal 2025, year ended January 31, 2026; sources in script.json):
//   sales column  $21,800M * 0.04 px = 872 px tall; profit slice $642M * 0.04 = 25.7 px (642 / 21,800 = 2.94%)
//   one dollar    880 px wide; the profit sliver is 2.94% of it = 25.9 px ("less than three cents on every dollar")
//   comparison    $642M * 0.85 px = 546 px; $669M * 0.85 = 569 px; 669 - 642 = $27M = 23 px above the profit line
// Props are generic: no Macy's star, no Citi mark, a plain card with no brand.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip, CHIP } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SALES = 21800, PROFIT = 642, SIDE = 669;
const K1 = 0.04, K2 = 0.85;      // px per $1 million: the sales column, the comparison
const ZY = 1360;                  // ground line for both charts
const COL = { x: 330, w: 250 };   // sales column / profit column
const COL2 = { x: 740, w: 250 };  // side-business column
const DEEP = "#1D4A3A", STEEL = "#8FA39B", GLASS = "#2E6B57";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    whole0: wt("hook", /^whole/), fits: wt("hook", /^fits/), inside: wt("hook", /^inside/), one: wt("hook", /^one/), side0: wt("hook", /^side/),
    how: B.how.start, brings: wt("how", /^brings/), in: wt("how", /^in/), minus: wt("how", /^minus/), pays: wt("how", /^pays/), out: wt("how", /^out/),
    sales: B.sales.start, sold: wt("sales", /^sold/), n21: wt("sales", /21\.8/), billion: wt("sales", /^billion/),
    clothes: wt("sales", /^clothes/), shoes: wt("sales", /^shoes/), makeup: wt("sales", /^makeup/),
    profit: B.profit.start, profitW: wt("profit", /^profit/), n642: wt("profit", /642/), less: wt("profit", /^less/), three: wt("profit", /^three/),
    cents: wt("profit", /^cents/), dollar: wt("profit", /^dollar/),
    side: B.side.start, sideW: wt("side", /^side/), never: wt("side", /^never/), single: wt("side", /^single/), shirt: wt("side", /^shirt/),
    work: B.work.start, workW: wt("work", /^work/), sends: wt("work", /^sends/), shareW0: wt("work", /^share/),
    share: B.share.start, shareW: wt("share", /^share/), n669: wt("share", /669/), more: wt("share", /^More/), whole: wt("share", /^whole/),
    rev: B.reveal.start, rside: wt("reveal", /^side/), credit: wt("reveal", /^credit/), card: wt("reveal", /^card/),
  };
  T.makeup = Math.max(T.makeup, T.shoes + 0.45);
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props (all generic) ----------
  /** The side business: a crate with a gold "?" on its front. drawInside(ctx) is drawn between the back and the front. */
  function crate(ctx, x, y, s, t, { glow = 0, drawInside } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // back wall and opening
    ctx.beginPath(); ctx.moveTo(-180, -150); ctx.lineTo(-150, -200); ctx.lineTo(150, -200); ctx.lineTo(180, -150); ctx.closePath();
    ctx.fillStyle = "#0B2219"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    if (drawInside) drawInside(ctx);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 60 : 26; ctx.shadowOffsetY = glow > 0 ? 0 : 10;
    rrect(ctx, -180, -160, 360, 340, 22); ctx.fillStyle = DEEP; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // planks
    ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 6;
    [-75, 10, 95].forEach((py) => { ctx.beginPath(); ctx.moveTo(-170, py); ctx.lineTo(170, py); ctx.stroke(); });
    rrect(ctx, -180, -160, 360, 340, 22); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
    text(ctx, "?", 0, 18, { font: FONT, size: 230 * (1 + 0.04 * Math.sin(t * 5)), fill: C.gold, stroke: C.ink, sw: 16 });
    ctx.restore();
  }
  /** The profit: a gold block with PROFIT centred on it. w x h in px. */
  function goldBlock(ctx, x, y, w, h, { label = "PROFIT", size = 56, alpha = 1, glow = 0 } = {}) {
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.shadowColor = `rgba(255,197,61,${0.35 + 0.6 * glow})`; ctx.shadowBlur = 28 + 40 * glow;
    rrect(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // a few bill edges, so it reads as money
    ctx.strokeStyle = "rgba(3,16,11,.22)"; ctx.lineWidth = 5;
    for (let yy = y - h / 2 + 34; yy < y + h / 2 - 10; yy += 34) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 14, yy); ctx.lineTo(x + w / 2 - 14, yy); ctx.stroke(); }
    if (label) text(ctx, label, x, y + 4, { font: FONT, size: Math.min(size, (w - 30) / 4.6), fill: C.ink });
    ctx.restore();
  }
  /** A plain store front with an awning (no logo). About 620 x 470 at s = 1, centred on x, y. */
  function store(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -310, -200, 620, 430, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // sign band
    rrect(ctx, -310, -235, 620, 80, 10); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "MACY'S", 0, -193, { font: FONT, size: 58, fill: C.white, ls: 4 });
    // awning: red and white stripes
    for (let i = 0; i < 10; i++) {
      ctx.beginPath(); ctx.moveTo(-300 + i * 60, -150); ctx.lineTo(-240 + i * 60, -150); ctx.lineTo(-240 + i * 60, -100);
      ctx.arc(-270 + i * 60, -100, 30, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = i % 2 ? C.white : C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    // windows with a shirt and a dress shape
    [[-200, 0], [200, 1]].forEach(([wx, k]) => {
      rrect(ctx, wx - 90, -40, 180, 200, 8); ctx.fillStyle = GLASS; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.save(); ctx.translate(wx, 70); ctx.scale(0.55, 0.55);
      if (k) { ctx.beginPath(); ctx.moveTo(-40, -110); ctx.lineTo(40, -110); ctx.lineTo(90, 110); ctx.lineTo(-90, 110); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 9; ctx.stroke(); }
      else shirtPath(ctx, C.white);
      ctx.restore();
    });
    // door
    rrect(ctx, -60, 20, 120, 210, 6); ctx.fillStyle = "#123C2F"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(38, 130, 8, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  }
  function shirtPath(ctx, fill) {
    ctx.beginPath();
    ctx.moveTo(-45, -110); ctx.quadraticCurveTo(0, -80, 45, -110); ctx.lineTo(120, -70); ctx.lineTo(95, -10); ctx.lineTo(65, -25);
    ctx.lineTo(65, 110); ctx.lineTo(-65, 110); ctx.lineTo(-65, -25); ctx.lineTo(-95, -10); ctx.lineTo(-120, -70); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  function shirt(ctx, x, y, s, fill = C.white) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; shirtPath(ctx, fill); ctx.restore(); }
  function shoe(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-120, 40); ctx.lineTo(-115, -60); ctx.lineTo(-40, -60); ctx.quadraticCurveTo(-20, -10, 40, 0); ctx.quadraticCurveTo(120, 10, 125, 40); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -125, 36, 252, 24, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function lipstick(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.25); ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-28, -40); ctx.lineTo(-28, -95); ctx.lineTo(28, -125); ctx.lineTo(28, -40); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -40, -45, 80, 50, 6); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    rrect(ctx, -45, 0, 90, 105, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
  }
  /** A plain dollar bill, w x h, centred. */
  function bill(ctx, x, y, w, h, { fill = C.green, rot = 0, s = 1 } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(w, h) * 0.12); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = Math.max(3, h * 0.05); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.lineWidth = Math.max(2, h * 0.04); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    text(ctx, "$", 0, h * 0.03, { font: FONT, size: h * 0.48, fill: "rgba(3,16,11,.75)" });
    ctx.restore();
  }
  /** A plain office tower (another company): about 280 x 560 at s = 1, base at y. */
  function tower(ctx, x, y, s, t, busy = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -140, -560, 280, 560, 10); ctx.fillStyle = STEEL; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -60, -610, 120, 60, 6); ctx.fillStyle = STEEL; ctx.fill(); ctx.stroke();
    for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) {
      const lit = busy > 0 && Math.sin(t * 6 + r * 1.7 + c * 2.3) > 0.1;
      rrect(ctx, -105 + c * 75, -520 + r * 66, 60, 44, 5); ctx.fillStyle = lit ? `rgba(255,197,61,${0.55 + 0.45 * busy})` : "#2D4A41"; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    rrect(ctx, -40, -80, 80, 80, 4); ctx.fillStyle = "#2D4A41"; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
  /** An envelope with a gold "$" seal. */
  function envelope(ctx, x, y, s, rot = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = "round";
    rrect(ctx, -110, -70, 220, 140, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-108, -66); ctx.lineTo(0, 10); ctx.lineTo(108, -66); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 10, 30, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    text(ctx, "$", 0, 13, { font: FONT, size: 38, fill: C.ink });
    ctx.restore();
  }
  /** A red cross, drawn stroke by stroke as k goes 0..1. */
  function cross(ctx, x, y, r, k, lw = 18) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = lw; ctx.lineCap = "round";
    const a = clamp(k * 2), b = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); ctx.stroke();
    if (b > 0) { ctx.beginPath(); ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); ctx.stroke(); }
    ctx.restore();
  }
  /** A plain credit card (no brand), 340 x 214 at s = 1. */
  function creditCard(ctx, x, y, s, t, rot = -0.08) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 50;
    rrect(ctx, -170, -107, 340, 214, 22); ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // shine
    ctx.save(); rrect(ctx, -170, -107, 340, 214, 22); ctx.clip();
    const sx = -400 + ((t * 300) % 900);
    const g = ctx.createLinearGradient(sx, 0, sx + 120, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(-170, -107, 340, 214); ctx.restore();
    rrect(ctx, -130, -55, 70, 54, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-130, -28); ctx.lineTo(-60, -28); ctx.moveTo(-95, -55); ctx.lineTo(-95, -1); ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.white;
    for (let gI = 0; gI < 4; gI++) for (let d = 0; d < 4; d++) { ctx.beginPath(); ctx.arc(-128 + gI * 72 + d * 14, 42, 5, 0, 7); ctx.fill(); }
    rrect(ctx, -130, 66, 120, 14, 7); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fill();
    ctx.restore();
  }
  /** A marker card with a gold "?" (the side business in the comparison). */
  function qCard(ctx, x, y, s, t, glow = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.9 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow > 0 ? 50 : 20;
    rrect(ctx, -115, -80, 230, 160, 24); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, 8, { font: FONT, size: 120 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold });
    ctx.restore();
  }

  // ---------- hook: the profit block drops into the crate ----------
  const CR = { x: 690, y: 880 };
  function hook(ctx, t) {
    const a = 1 - tw(t, T.how - 0.25, T.how + 0.05);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const k = tw(t, T.fits - 0.05, T.inside + 0.45, ease.easeCubicInOut);
    const bx = lerp(300, CR.x, k), by = lerp(880, CR.y - 10, k) - Math.sin(Math.PI * clamp(k * 1.15)) * 260 + (k > 0.85 ? (k - 0.85) / 0.15 * 140 : 0);
    const inCrate = k > 0.55;
    const blockW = 300, blockH = 290; // 300 x 290 = 96% of the crate's 320 x 284 inside (642 / 669 = 0.96)
    const drawBlock = (c) => goldBlock(c, bx, by, blockW, blockH, { glow: bump(t, T.whole0, 0.5) + bump(t, T.one, 0.5) });
    const cs = 1 + 0.05 * bump(t, T.side0, 0.5) + 0.04 * bump(t, T.inside + 0.4, 0.4);
    if (!inCrate) { crate(ctx, CR.x, CR.y, cs, t, { glow: bump(t, T.one, 0.6) }); drawBlock(ctx); }
    else {
      crate(ctx, CR.x, CR.y, cs, t, {
        glow: Math.max(bump(t, T.inside + 0.4, 0.6), bump(t, T.side0, 0.6)),
        drawInside: (c) => { c.save(); c.beginPath(); c.rect(0, 0, W, CR.y - 150 * cs); c.clip(); drawBlock(c); c.restore(); },
      });
    }
    ctx.restore();
  }

  // ---------- how: money in, money out ----------
  function how(ctx, t) {
    const a = win(t, T.how - 0.2, T.sales + 0.05, 0.3, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const SXs = 540, SYs = 900, z = (0.8 + 0.2 * pop(t, T.how - 0.1, 0.35));
    store(ctx, SXs, SYs, 1.0 * z, t);
    // money in: green bills fly from the left into the door
    const inK = clamp((t - T.brings + 0.2) / 1.2);
    for (let i = 0; i < 6; i++) {
      const p = clamp(inK * 1.6 - i * 0.12);
      if (p <= 0 || p >= 1) continue;
      bill(ctx, lerp(-60, SXs, p), SYs + 120 - Math.sin(Math.PI * p) * 140 + (i % 3) * 20, 120, 56, { rot: Math.sin(t * 6 + i) * 0.3, s: 1 - 0.5 * p });
    }
    chip(ctx, "IN", 150, 640, pop(t, T.in - 0.1, 0.3), { size: 70, ...CHIP.green });
    // money out: red bills fly out to the right
    const outK = clamp((t - T.pays + 0.1) / 1.0);
    for (let i = 0; i < 5; i++) {
      const p = clamp(outK * 1.6 - i * 0.13);
      if (p <= 0 || p >= 1) continue;
      bill(ctx, lerp(SXs, 1140, p), SYs + 120 - Math.sin(Math.PI * p) * 160 + (i % 3) * 20, 120, 56, { rot: Math.sin(t * 6 + i) * 0.3, s: 0.5 + 0.5 * p, fill: C.red });
    }
    chip(ctx, "OUT", 920, 640, pop(t, T.out - 0.1, 0.3), { size: 70, ...CHIP.red });
    ctx.restore();
  }

  // ---------- sales: the column of cash, to scale ----------
  const colH = SALES * K1, sliceH = PROFIT * K1;
  function salesCol(ctx, t) {
    const a = win(t, T.sales - 0.1, T.less + 0.05, 0.3, 0.35);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const g = tw(t, T.n21 - 0.5, T.n21 + 0.6, ease.easeCubicOut), h = colH * g, x0 = COL.x - COL.w / 2, top = ZY - h;
    // ground
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.8; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(120, ZY); ctx.lineTo(960, ZY); ctx.stroke(); ctx.restore();
    if (h > 2) {
      ctx.save(); ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
      rrect(ctx, x0, top, COL.w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      // bill edges, so the column reads as a stack of cash
      ctx.save(); rrect(ctx, x0, top, COL.w, h, 10); ctx.clip();
      ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4;
      for (let yy = ZY - 22; yy > top; yy -= 22) { ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + COL.w, yy); ctx.stroke(); }
      // the profit: the top slice, to the same scale
      const pk = tw(t, T.profitW - 0.15, T.profitW + 0.25);
      if (pk > 0) {
        const fl = 0.6 + 0.4 * Math.sin(t * 8);
        ctx.fillStyle = C.gold; ctx.globalAlpha = pk; ctx.fillRect(x0, top, COL.w, sliceH);
        ctx.globalAlpha = pk * fl * 0.5; ctx.fillStyle = C.white; ctx.fillRect(x0, top, COL.w, sliceH);
      }
      ctx.restore();
      ctx.restore();
    }
    // the sales figure, beside the column
    const la = clamp(g * 2) * (1 - tw(t, T.profitW - 0.2, T.profitW + 0.2));
    if (la > 0) {
      const ps = 0.7 + 0.3 * pop(t, T.n21, 0.3);
      ctx.save(); ctx.translate(770, 590); ctx.scale(ps, ps);
      text(ctx, "$21.8", 0, 0, { font: FONT, size: 130, fill: C.gold, alpha: la, stroke: C.ink, sw: 16 });
      ctx.restore();
      text(ctx, "BILLION", 770, 700, { font: FONT, size: 74, fill: C.white, alpha: la * pop(t, T.billion - 0.1, 0.3), stroke: C.ink, sw: 14 });
      chip(ctx, "2025", 770, 800, pop(t, T.sales + 0.05, 0.3) * la, { size: 52, ...CHIP.paper });
      // what it sold: one picture per word
      ctx.save(); ctx.globalAlpha *= la;
      shirt(ctx, 640, 1000, 0.62 * pop(t, T.clothes - 0.1, 0.3) * (1 + 0.12 * bump(t, T.clothes, 0.5)));
      shoe(ctx, 860, 1010, 0.62 * pop(t, T.shoes - 0.05, 0.3) * (1 + 0.12 * bump(t, T.shoes, 0.5)));
      lipstick(ctx, 760, 1210, 0.8 * pop(t, T.makeup - 0.1, 0.3) * (1 + 0.12 * bump(t, T.makeup, 0.5)));
      ctx.restore();
    }
    // the profit figure, pointing at the slice
    const pa = tw(t, T.n642 - 0.3, T.n642 + 0.1);
    if (pa > 0) {
      const ps = 0.7 + 0.3 * pop(t, T.n642, 0.3);
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.globalAlpha *= pa;
      ctx.beginPath(); ctx.moveTo(x0 + COL.w + 18, top + sliceH / 2); ctx.lineTo(600, top + sliceH / 2 + 60); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(790, top + sliceH / 2 + 80); ctx.scale(ps, ps);
      text(ctx, "$642M", 0, 0, { font: FONT, size: 110, fill: C.gold, alpha: pa, stroke: C.ink, sw: 16 });
      ctx.restore();
      chip(ctx, "PROFIT", 790, top + sliceH / 2 + 190, pop(t, T.n642 + 0.1, 0.3) * pa, { size: 52, ...CHIP.gold });
    }
    ctx.restore();
  }

  // ---------- profit: one dollar, and its under-3-cent sliver ----------
  const BW = 880, BH = 380, BY = 960;
  function dollar(ctx, t) {
    const a = win(t, T.less - 0.1, T.side + 0.05, 0.3, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = 0.8 + 0.2 * pop(t, T.less - 0.1, 0.35), sw = BW * PROFIT / SALES; // 25.9 px
    const out = tw(t, T.cents - 0.1, T.cents + 0.5, ease.easeBackOut.overshoot(1.6));
    ctx.save(); ctx.translate(540, BY); ctx.scale(s, s);
    // the bill without its sliver
    ctx.save(); ctx.beginPath(); ctx.rect(-BW / 2 - 20, -BH / 2 - 20, BW + 20 - sw, BH + 40); ctx.clip();
    bill(ctx, 0, 0, BW, BH);
    ctx.restore();
    // the sliver: gold, pulled out to the right on "cents"
    ctx.save(); ctx.translate(70 * out, 40 * out);
    ctx.beginPath(); ctx.rect(BW / 2 - sw, -BH / 2 - 20, sw + 20, BH + 40); ctx.clip();
    ctx.shadowColor = "rgba(255,197,61,.9)"; ctx.shadowBlur = 30 * out;
    bill(ctx, 0, 0, BW, BH, { fill: out > 0 ? C.gold : C.green });
    ctx.restore();
    ctx.restore();
    const la = pop(t, T.three - 0.1, 0.3);
    if (la > 0) {
      ctx.save(); ctx.translate(540, 650); ctx.scale(la, la);
      text(ctx, "UNDER 3 CENTS", 0, 0, { font: FONT, size: 96, fill: C.gold, stroke: C.ink, sw: 16 });
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- side and work: the crate, the shirt it never sells, the company that does the work ----------
  function sideWork(ctx, t) {
    const a = win(t, T.side - 0.1, T.share + 0.15, 0.3, 0.35);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const mv = tw(t, T.work - 0.3, T.work + 0.4);
    const cx = lerp(540, 770, mv), cy = lerp(1010, 1030, mv), cs = (0.6 + 0.4 * pop(t, T.side - 0.05, 0.35)) * lerp(1, 0.85, mv);
    const env = tw(t, T.sends - 0.1, T.shareW0 + 0.05, ease.easeCubicInOut);
    crate(ctx, cx, cy, cs * (1 + 0.06 * bump(t, T.sideW, 0.5) + 0.08 * bump(t, T.shareW0 + 0.05, 0.5)), t, { glow: Math.max(bump(t, T.sideW, 0.6), bump(t, T.shareW0 + 0.05, 0.7)) });
    // never sells a single shirt
    const sA = win(t, T.never - 0.25, T.work, 0.25, 0.25);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha *= sA;
      const ss = pop(t, T.never - 0.2, 0.3) * (1 + 0.08 * bump(t, T.single, 0.4));
      shirt(ctx, 540, 640, 0.95 * ss);
      cross(ctx, 540, 640, 120, tw(t, T.shirt - 0.15, T.shirt + 0.3), 22);
      ctx.restore();
    }
    // another company does the work
    const tk = pop(t, T.work - 0.05, 0.35);
    if (mv > 0) {
      tower(ctx, 270, 1180, 0.92 * tk * (1 + 0.04 * bump(t, T.workW, 0.4)), t, win(t, T.workW - 0.2, T.share + 1, 0.2, 0.3));
      if (env > 0 && env < 1) envelope(ctx, lerp(300, cx, env), lerp(760, cy - 220, env) - Math.sin(Math.PI * env) * 220 + (env > 0.8 ? (env - 0.8) / 0.2 * 120 : 0), 0.9, Math.sin(t * 7) * 0.2);
      if (env <= 0 && t > T.workW) envelope(ctx, 300, 760, pop(t, T.workW + 0.1, 0.3) * 0.9);
    }
    ctx.restore();
  }

  // ---------- share and reveal: the two columns, to scale ----------
  const hP = PROFIT * K2, hS = SIDE * K2;
  function compare(ctx, t) {
    const a = tw(t, T.share - 0.1, T.share + 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.strokeStyle = C.white; ctx.globalAlpha *= 0.85; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(120, ZY); ctx.lineTo(960, ZY); ctx.stroke(); ctx.restore();
    // the side business, rising on "share" to its figure
    const gs = tw(t, T.shareW - 0.1, T.n669 + 0.5, ease.easeCubicOut), h2 = hS * gs, top2 = ZY - h2, x2 = COL2.x - COL2.w / 2;
    if (h2 > 2) {
      ctx.save(); ctx.shadowColor = "rgba(43,227,138,.5)"; ctx.shadowBlur = 30;
      rrect(ctx, x2, top2, COL2.w, h2, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    }
    const cardIn = tw(t, T.credit - 0.05, T.credit + 0.25); // the card takes the stage: labels and the line step back
    const l2 = pop(t, T.n669, 0.3) * (1 - cardIn);
    if (l2 > 0) { ctx.save(); ctx.translate(COL2.x, top2 - 55); ctx.scale(0.7 + 0.3 * l2, 0.7 + 0.3 * l2); text(ctx, "$669M", 0, 0, { font: FONT, size: 88, fill: C.green, stroke: C.ink, sw: 16, alpha: clamp(l2 * 1.5) }); ctx.restore(); }
    // the profit column: there from the start of the beat, then it flies into the side business and fits
    const gp = tw(t, T.share - 0.05, T.share + 0.55, ease.easeCubicOut);
    const fly = tw(t, T.whole - 0.15, T.whole + 0.5, ease.easeCubicInOut);
    const pw = lerp(COL.w, COL2.w - 26, fly), px = lerp(COL.x, COL2.x, fly), hp = hP * gp, lift = Math.sin(Math.PI * fly) * 90;
    // the gap between the two: a dashed line at the profit's height, and the part of the side business above it
    const mk = tw(t, T.more - 0.2, T.more + 0.3) * (1 - cardIn);
    if (mk > 0 && h2 > hP) {
      const LY = ZY - hP;
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.setLineDash([20, 14]); ctx.globalAlpha *= mk;
      ctx.beginPath(); ctx.moveTo(150, LY); ctx.lineTo(150 + 820 * mk, LY); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha *= mk * (0.6 + 0.3 * Math.sin(t * 8));
      rrect(ctx, x2, top2, COL2.w, LY - top2, 8); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
      // a bracket on the right marks the part above the profit line ($27M = 23 px)
      ctx.save(); ctx.globalAlpha *= mk; ctx.strokeStyle = C.gold; ctx.lineWidth = 9; ctx.lineCap = "round";
      const bx = x2 + COL2.w + 24; ctx.beginPath(); ctx.moveTo(bx - 14, top2); ctx.lineTo(bx, top2); ctx.lineTo(bx, LY); ctx.lineTo(bx - 14, LY); ctx.stroke(); ctx.restore();
    }
    if (hp > 2) {
      goldBlock(ctx, px, ZY - hp / 2 - lift, pw, hp, { size: 54, glow: bump(t, T.whole + 0.35, 0.6) });
      const l1 = clamp(gp * 2) * (1 - tw(t, T.whole - 0.2, T.whole + 0.05));
      if (l1 > 0) text(ctx, "$642M", COL.x, ZY - hp - 55, { font: FONT, size: 88, fill: C.gold, alpha: l1, stroke: C.ink, sw: 16 });
    }
    // the "?" above the side business, flipping into a plain credit card on "credit"
    const qA = pop(t, T.shareW, 0.3);
    if (qA > 0) {
      const f = tw(t, T.credit - 0.12, T.credit + 0.16);
      const qy = Math.min(ZY - 200, top2 - 200), mvC = tw(t, T.credit + 0.05, T.card + 0.35, ease.easeBackOut.overshoot(1.3));
      if (f < 0.5) qCard(ctx, COL2.x, qy, qA * Math.abs(Math.cos(Math.PI * f)) * (1 + 0.08 * bump(t, T.rside, 0.5)), t, Math.max(bump(t, T.rside, 0.6), bump(t, T.n669, 0.5)));
      else creditCard(ctx, lerp(COL2.x, 540, mvC), lerp(qy, 700, mvC), Math.abs(Math.cos(Math.PI * f)) * lerp(0.78, 1.45, mvC), t);
    }
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const G = ZY - 70, stops = [
      [0, 885, 1180, 0.28], [T.how + 0.1, 900, 1250, 0.27], [T.sales + 0.1, 110, G, 0.25], [T.less - 0.2, 540, 1290, 0.27],
      [T.side + 0.1, 870, 1270, 0.27], [T.work + 0.1, 540, 1290, 0.25], [T.share + 0.1, 105, G, 0.25], [T.whole + 0.3, COL.x, G, 0.27],
    ];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j][0]) i = j;
    const p = stops[Math.max(0, i - 1)], q = stops[i], k = i ? tw(t, q[0], q[0] + 0.6) : 1;
    const x = lerp(p[1], q[1], k), s = lerp(p[3], q[3], k);
    let y = lerp(p[2], q[2], k);
    const run = (i > 0 && k > 0 && k < 1);
    const hops = [T.inside + 0.4, T.n21, T.n642, T.cents, T.shirt, T.n669, T.credit];
    hops.forEach((c) => { if (t >= c && t < c + 0.5) y -= 40 * Math.sin(Math.PI * (t - c) / 0.5); });
    const look = t < T.how ? [-0.8, -0.3] : t < T.side ? [0.6, -0.6] : t < T.share ? [-0.6, -0.2] : t < T.whole ? [0.7, -0.6] : [0.4, -0.9];
    drawBuck(ctx, x, y, { s, t, run, look, flip: run && q[1] < p[1], streaks: run });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.credit - 0.05, 0.45) + 0.5 * bump(t, T.inside + 0.4, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.035 * (bump(t, T.n21) + bump(t, T.n642) + bump(t, T.three) + bump(t, T.shirt) + bump(t, T.n669, 0.5) + bump(t, T.whole + 0.35, 0.5) + bump(t, T.credit - 0.05, 0.5));
    // camera drifts toward each beat's subject
    const camX = 18 * Math.sin(t * 0.5) + 24 * win(t, T.work, T.share, 0.5, 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx - camX, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "MACY'S WHOLE PROFIT", "FITS INSIDE ONE SIDE BUSINESS", 1, { k2: 1 + 0.06 * bump(t, T.fits) + 0.06 * bump(t, T.one) });
    hook(ctx, t);
    how(ctx, t);
    salesCol(ctx, t);
    dollar(ctx, t);
    sideWork(ctx, t);
    compare(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.fits - 0.05, type: "swish" }, { t: T.inside + 0.4, type: "thud" },
    { t: T.how - 0.1, type: "pop" }, { t: T.brings - 0.2, type: "swish" }, { t: T.in - 0.1, type: "pop" }, { t: T.pays - 0.1, type: "swish" }, { t: T.out - 0.1, type: "pop" },
    { t: T.sales, type: "whoosh", dur: 0.4 }, { t: T.n21 - 0.5, type: "rise", dur: 1.1 }, { t: T.n21, type: "pop" },
    { t: T.clothes - 0.1, type: "pop" }, { t: T.shoes - 0.05, type: "pop" }, { t: T.makeup - 0.1, type: "pop" },
    { t: T.profitW - 0.15, type: "beep" }, { t: T.n642, type: "pop" },
    { t: T.less - 0.1, type: "whoosh", dur: 0.4 }, { t: T.cents - 0.1, type: "swish" }, { t: T.three - 0.1, type: "pop" },
    { t: T.side - 0.05, type: "pop" }, { t: T.never - 0.2, type: "pop" }, { t: T.shirt - 0.15, type: "beep" },
    { t: T.work - 0.05, type: "whoosh", dur: 0.4 }, { t: T.sends - 0.1, type: "swish" }, { t: T.shareW0 + 0.05, type: "thud" },
    { t: T.share - 0.05, type: "whoosh", dur: 0.4 }, { t: T.shareW - 0.1, type: "rise", dur: Math.max(0.5, T.n669 + 0.5 - T.shareW) }, { t: T.n669, type: "pop" },
    { t: T.more - 0.2, type: "swish" }, { t: T.whole - 0.15, type: "swish" }, { t: T.whole + 0.35, type: "thud" },
    { t: T.credit - 0.12, type: "swish" }, { t: T.credit - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
