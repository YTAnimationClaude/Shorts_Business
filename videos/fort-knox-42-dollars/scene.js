// On paper, Fort Knox's gold is worth $6 billion (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: an open vault door on a pile of gold -> more stacks, and Fort Knox's share of all US government gold -> the Treasury's ledger line
// to the thousandth of an ounce -> the book value next to the market value, drawn to the same scale -> a 1973 law -> a price tag locked at "$?",
// which turns into $42.22 on the last word.
// Numbers (script.json "sources"):
//   Fort Knox 147,341,858.382 fine troy oz (Treasury, Status Report of U.S. Government Gold Reserve, 2026); x $42.2222 = $6,221,097,413 book value.
//   Share of all US government gold: 147,341,858.382 / 261,498,926 = 56.3%  -> the share bar is filled to 0.563.
//   Weight: 147,341,858.382 x 31.1034768 g = 4,582.8 t = 5,051.7 US tons ("more than 5,000 tons").
//   Market value drawn at $3,861.50 an ounce (Kitco, November 16, 2026): 147,341,858.382 x 3,861.50 = $568.96 billion.
//   To scale: the market column is 840 px tall, so the book-value slab is 840 x 6.2211 / 568.96 = 9.18 px tall (same width).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const OZ = 147341858.382, BOOK = OZ * 42.2222, MARKET = OZ * 3861.5, ALL_US_OZ = 261498926;
const SHARE = OZ / ALL_US_OZ; // 0.563
const COL_H = 840, SLAB_H = COL_H * BOOK / MARKET; // 9.18 px
const GROUND = 1330;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    paper: wt("hook", /paper/), gold: wt("hook", /gold/), knox: wt("hook", /Knox/), six: wt("hook", /6/), billion: wt("hook", /billion/),
    size: B.size.start, n5000: wt("size", /5,000/), tons: wt("size", /tons/), half: wt("size", /half/), us: wt("size", /US/), owns: wt("size", /owns/),
    count: B.count.start, treasury: wt("count", /Treasury/), month: wt("count", /month/), thou: wt("count", /thousandth/), ounce: wt("count", /ounce/),
    market: B.market.start, price: wt("market", /price/), pile: wt("market", /pile/), half2: wt("market", /half/), trillion: wt("market", /trillion/), dollars: wt("market", /dollars/),
    sliver: B.sliver.start, six2: wt("sliver", /6/), barely: wt("sliver", /barely/), shows: wt("sliver", /shows/),
    law: B.law.start, mistake: wt("law", /mistake/), lawW: wt("law", /^law$/), n1973: wt("law", /1973/), fixed: wt("law", /fixed/), official: wt("law", /official/), never: wt("law", /never/), moved: wt("law", /moved/),
    reveal: B.reveal.start, books: wt("reveal", /books/), ounce2: wt("reveal", /ounce/), costs: wt("reveal", /costs/), n42: wt("reveal", /42/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- art ----------
  /** One gold bar seen from the front: a trapezoid with a lit top face. */
  function goldBar(ctx, x, y, w, h, shine = 0) {
    const inset = h * 0.38;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x + w / 2, y + h); ctx.lineTo(x + w / 2 - inset, y); ctx.lineTo(x - w / 2 + inset, y); ctx.closePath();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#FFE08A"); g.addColorStop(0.45, C.gold); g.addColorStop(1, "#C98A12");
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(2, h * 0.08); ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + inset + 8, y + h * 0.28); ctx.lineTo(x + w / 2 - inset - 8, y + h * 0.28);
    ctx.strokeStyle = `rgba(255,255,255,${0.45 + 0.55 * shine})`; ctx.lineWidth = Math.max(2, h * 0.09); ctx.lineCap = "round"; ctx.stroke();
    ctx.restore();
  }
  /** A pyramid of bars: rows from the bottom, e.g. [5,4,3,2,1]. k pops it in (0..1). */
  function pyramid(ctx, cx, base, rows, bw, k, t, seed = 0) {
    if (k <= 0) return;
    const bh = bw * 0.42;
    ctx.save(); ctx.translate(cx, base); ctx.scale(k, k); ctx.translate(-cx, -base);
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * bw * 1.02, y = base - (r + 1) * bh;
        const glint = clamp(1 - Math.abs(((t * 0.6 + seed) % 2.4) - (i * 0.12 + r * 0.18)) * 3);
        goldBar(ctx, x, y, bw, bh, glint);
      }
    });
    ctx.restore();
  }
  /** The vault door: steel ring with bolts, its door swung open to the right. alpha fades it during the push-in. */
  function vaultRing(ctx, t, alpha) {
    if (alpha <= 0) return;
    const cx = 540, cy = 1010, R = 470, r = 400;
    ctx.save(); ctx.globalAlpha *= alpha;
    // the open door, seen edge-on at the right
    ctx.save(); ctx.translate(cx + R + 70, cy); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40;
    ctx.beginPath(); ctx.ellipse(0, 0, 150, R, 0, 0, 7); const dg = ctx.createLinearGradient(-150, 0, 150, 0); dg.addColorStop(0, "#5E716A"); dg.addColorStop(1, "#2A3934");
    ctx.fillStyle = dg; ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(cx + R + 70, cy); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    ctx.beginPath(); ctx.ellipse(0, 0, 150, R, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-20, 0, 95, R * 0.7, 0, 0, 7); ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 6; ctx.stroke();
    // the wheel on the door
    ctx.strokeStyle = "#B8C6C0"; ctx.lineWidth = 12; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + t * 0.4; ctx.beginPath(); ctx.moveTo(-30 - Math.cos(a) * 40, -Math.sin(a) * 150); ctx.lineTo(-30 + Math.cos(a) * 40, Math.sin(a) * 150); ctx.stroke(); }
    ctx.restore();
    // the ring in the wall
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.arc(cx, cy, r, 0, 7, true);
    const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, "#A9BAB3"); rg.addColorStop(0.5, "#6F827B"); rg.addColorStop(1, "#33433E");
    ctx.fillStyle = rg; ctx.fill("evenodd");
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, x = cx + Math.cos(a) * (R + r) / 2, y = cy + Math.sin(a) * (R + r) / 2;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fillStyle = "#D5E0DB"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- camera ----------
  // world point (fx, fy) is shown at the screen centre, scaled by z
  const camKeys = [
    [0, [540, 1060, 0.94]], [T.gold, [540, 1080, 1.0]], [T.billion + 0.3, [540, 1120, 1.22]], // push through the vault door
    [T.n5000 - 0.15, [540, 1120, 1.22]], [T.tons + 0.25, [540, 1080, 0.9]], // pull back as the stacks appear
    [T.count, [540, 1060, 0.9]],
    [T.market + 0.3, [540, 1200, 1.5]], [T.dollars + 0.1, [540, 960, 1.0]], // up the column as it grows
    [T.sliver - 0.05, [540, 960, 1.0]], [T.six2 + 0.1, [400, 1200, 1.8]], // down to the slab, the column a wall at the right
    [T.law - 0.05, [400, 1200, 1.8]], [T.mistake + 0.3, [540, 960, 1.0]],
    [T.reveal, [540, 960, 1.0]], [T.books + 0.2, [540, 1000, 1.14]], [D, [540, 1000, 1.2]],
  ];
  const cam = (t) => keys(t, camKeys);

  // ---------- stage 1: the vault and its gold ----------
  function stageVault(ctx, t) {
    const a = 1 - 0.75 * tw(t, T.count - 0.1, T.count + 0.3);
    if (a <= 0.01 || t > T.market + 0.3) return;
    ctx.save(); ctx.globalAlpha *= a * clamp((T.market + 0.3 - t) / 0.3);
    const push = tw(t, T.gold, T.billion + 0.3);
    // the vault's inside, seen through the door until the camera is through it
    const clipR = 400 + 1600 * push * push;
    ctx.save(); ctx.beginPath(); ctx.arc(540, 1010, clipR, 0, 7); ctx.clip();
    ctx.fillStyle = "#06140F"; ctx.globalAlpha *= 0.85; ctx.fillRect(-600, 300, 2300, 1500); ctx.globalAlpha /= 0.85;
    // glow behind the pile
    const gl = ctx.createRadialGradient(540, 1180, 40, 540, 1180, 520); gl.addColorStop(0, "rgba(255,197,61,.35)"); gl.addColorStop(1, "rgba(255,197,61,0)");
    ctx.fillStyle = gl; ctx.fillRect(0, 600, W, 900);
    // floor
    ctx.fillStyle = "#0B2119"; ctx.fillRect(-600, GROUND, 2300, 300);
    // more stacks appear for "5,000 tons"
    const more = (i) => pop(t, T.n5000 - 0.1 + i * 0.09, 0.3);
    pyramid(ctx, 120, GROUND, [3, 2, 1], 130, more(0), t, 0.4);
    pyramid(ctx, 960, GROUND, [3, 2, 1], 130, more(1), t, 0.9);
    pyramid(ctx, -180, GROUND, [2, 1], 130, more(2), t, 1.3);
    pyramid(ctx, 1260, GROUND, [2, 1], 130, more(3), t, 1.7);
    pyramid(ctx, 540, GROUND, [5, 4, 3, 2, 1], 150, 1 + 0.05 * bump(t, T.six, 0.45), t, 0);
    ctx.restore();
    vaultRing(ctx, t, 1 - clamp(push * 1.6));
    ctx.restore();
  }
  /** Screen space: one bar for all US government gold, Fort Knox's 56.3% filled in gold, with a tick at half. */
  function shareBar(ctx, t) {
    const a = win(t, T.half - 0.1, T.count + 0.05, 0.2, 0.25);
    if (a <= 0) return;
    const x0 = 90, w = 900, y = 600, h = 110, k = tw(t, T.half - 0.05, T.half + 0.55, ease.easeCubicOut);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; rrect(ctx, x0, y - h / 2, w, h, 22); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.restore();
    rrect(ctx, x0, y - h / 2, w, h, 22); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.stroke();
    if (k > 0) {
      ctx.save(); rrect(ctx, x0, y - h / 2, w, h, 22); ctx.clip();
      ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 30; ctx.fillRect(x0, y - h / 2, w * SHARE * k, h); ctx.restore();
    }
    // the halfway tick
    ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 + w / 2, y - h / 2 - 22); ctx.lineTo(x0 + w / 2, y + h / 2 + 22); ctx.stroke();
    const lk = clamp((k - 0.7) / 0.3);
    if (lk > 0) {
      const fw = w * SHARE, s = Math.min(58, 58 * (fw - 60) / measure(ctx, "FORT KNOX", FONT, 58));
      text(ctx, "FORT KNOX", x0 + fw / 2, y + 3, { font: FONT, size: s, fill: C.ink, alpha: lk });
    }
    ctx.restore();
  }
  /** Screen space: the Treasury's ledger line, to the thousandth of an ounce. */
  function ledger(ctx, t) {
    const inK = tw(t, T.count - 0.05, T.count + 0.35, ease.easeCubicOut), outK = tw(t, T.market - 0.05, T.market + 0.3, ease.easeCubicIn);
    if (inK <= 0 || outK >= 1) return;
    const cx = 540, cy = lerp(2300, 940, inK) - 1500 * outK, w = 940, h = 470, rot = lerp(0.12, 0, inK) - 0.2 * outK;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    // ledger rules and the red margin
    ctx.strokeStyle = "rgba(3,16,11,.12)"; ctx.lineWidth = 3;
    for (let y = -h / 2 + 70; y < h / 2 - 20; y += 58) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, y); ctx.lineTo(w / 2 - 30, y); ctx.stroke(); }
    ctx.strokeStyle = "rgba(255,81,72,.45)"; ctx.beginPath(); ctx.moveTo(-w / 2 + 90, -h / 2 + 10); ctx.lineTo(-w / 2 + 90, h / 2 - 10); ctx.stroke();
    // a gold bar at the head of the line
    goldBar(ctx, 0, -h / 2 + 62, 170, 70, bump(t, T.treasury, 0.8));
    // the ounce count, ".382" lit on "thousandth"
    const a = "147,341,858", b = ".382", c = " OZ";
    let size = 100; const tot = measure(ctx, a + b + c, FONT, size); size = Math.min(size, size * 840 / tot);
    const pad = 10, wa = measure(ctx, a, FONT, size), wb = measure(ctx, b, FONT, size) + 2 * pad, wc = measure(ctx, c, FONT, size), x0 = -(wa + wb + wc) / 2, y = 60;
    const hk = pop(t, T.thou - 0.05, 0.3);
    if (hk > 0) {
      ctx.save(); ctx.translate(x0 + wa + wb / 2, y); ctx.scale(hk, hk);
      rrect(ctx, -wb / 2 + 6, -size * 0.62, wb - 12, size * 1.24, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    }
    // the report's exact figure (no counting effect: every digit shown is the real one)
    text(ctx, a, x0, y, { font: FONT, size, fill: C.ink, align: "left" });
    ctx.save(); ctx.translate(x0 + wa + wb / 2, y); const bs = 1 + 0.12 * bump(t, T.thou, 0.5); ctx.scale(bs, bs);
    text(ctx, b, 0, 0, { font: FONT, size, fill: C.ink }); ctx.restore();
    text(ctx, c, x0 + wa + wb, y, { font: FONT, size, fill: C.ink, align: "left" });
    ctx.restore();
  }

  // ---------- stage 2: book value next to market value, same scale ----------
  const SLAB = { x0: 70, x1: 500 }, COL = { x0: 580, x1: 1010 };
  const colK = (t) => tw(t, T.market + 0.3, T.dollars + 0.05, ease.easeSinInOut);
  function stageScale(ctx, t) {
    const a = win(t, T.market - 0.1, T.mistake + 0.3, 0.3, 0.35);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    // ground
    ctx.fillStyle = "#0B2119"; ctx.fillRect(-400, GROUND, 1900, 400);
    ctx.strokeStyle = "rgba(244,238,220,.35)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-400, GROUND); ctx.lineTo(1500, GROUND); ctx.stroke();
    // the book value: a slab 9.18 px tall
    const sk = tw(t, T.market, T.market + 0.35);
    ctx.save(); ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 20 + 30 * bump(t, T.barely, 0.6);
    ctx.fillRect(SLAB.x0, GROUND - SLAB_H, (SLAB.x1 - SLAB.x0) * sk, SLAB_H); ctx.restore();
    // the market value: a column of bars 840 px tall
    const k = colK(t);
    if (k > 0) {
      const h = COL_H * k, top = GROUND - h;
      ctx.save(); ctx.shadowColor = "rgba(255,197,61,.5)"; ctx.shadowBlur = 40;
      const g = ctx.createLinearGradient(COL.x0, 0, COL.x1, 0); g.addColorStop(0, "#C98A12"); g.addColorStop(0.35, C.gold); g.addColorStop(0.6, "#FFE08A"); g.addColorStop(1, "#C98A12");
      ctx.fillStyle = g; ctx.fillRect(COL.x0, top, COL.x1 - COL.x0, h); ctx.restore();
      // rows of bars in the column
      ctx.save(); ctx.beginPath(); ctx.rect(COL.x0, top, COL.x1 - COL.x0, h); ctx.clip();
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 3;
      for (let y = GROUND - 36; y > top; y -= 36) { ctx.beginPath(); ctx.moveTo(COL.x0, y); ctx.lineTo(COL.x1, y); ctx.stroke(); }
      for (let y = GROUND, r = 0; y > top; y -= 36, r++) for (let x = COL.x0 + (r % 2 ? 54 : 108); x < COL.x1; x += 108) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 36); ctx.stroke(); }
      ctx.restore();
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(COL.x0, top, COL.x1 - COL.x0, h);
      // its value, inside the column
      const lk = pop(t, T.trillion - 0.05, 0.32) * (1 - win(t, T.sliver - 0.1, T.mistake + 0.1, 0.25, 0.3));
      if (lk > 0) {
        const cx = (COL.x0 + COL.x1) / 2, cy = GROUND - COL_H + 210, fitW = (s, str) => Math.min(s, s * 380 / measure(ctx, str, FONT, s));
        ctx.save(); ctx.translate(cx, cy); ctx.scale(lk, lk);
        rrect(ctx, -200, -175, 400, 350, 26); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill();
        text(ctx, "OVER", 0, -110, { font: FONT, size: fitW(70, "OVER"), fill: C.white });
        text(ctx, "$500", 0, -5, { font: FONT, size: fitW(130, "$500"), fill: C.gold });
        text(ctx, "BILLION", 0, 105, { font: FONT, size: fitW(84, "BILLION"), fill: C.white });
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- stage 3: the law, then the locked price tag ----------
  function lawDoc(ctx, t) {
    const k = pop(t, T.lawW - 0.08, 0.3), out = tw(t, T.fixed - 0.1, T.fixed + 0.3, ease.easeCubicIn);
    if (k <= 0 || out >= 1) return;
    const cx = lerp(540, -400, out), cy = 950, w = 600, h = 720, s = lerp(1.35, 1, clamp(k));
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.04 - 0.3 * out); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    // lines of text, drawn as rules (no small print)
    ctx.fillStyle = "rgba(3,16,11,.22)";
    [[-250, 0.62], [-205, 0.48]].forEach(([y, f]) => rrect(ctx, -w / 2 * f, y, w * f, 18, 9) || ctx.fill());
    for (let i = 0; i < 6; i++) { rrect(ctx, -230, 90 + i * 40, i === 5 ? 280 : 460, 14, 7); ctx.fill(); }
    // the year, big
    const ys = 1 + 0.12 * bump(t, T.n1973, 0.45);
    ctx.save(); ctx.translate(0, -60); ctx.scale(ys, ys); text(ctx, "1973", 0, 0, { font: FONT, size: 190, fill: C.ink }); ctx.restore();
    // the seal
    ctx.save(); ctx.translate(190, 275); ctx.rotate(t * 0.3);
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? 50 : 62; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
    ctx.restore();
  }
  const TAG = { cx: 540, cy: 1010, w: 640, h: 560 };
  function priceTag(ctx, t) {
    const inK = tw(t, T.fixed - 0.05, T.fixed + 0.45, ease.easeBackOut.overshoot(1.3));
    if (inK <= 0) return;
    const nail = [540, 560], swing = (1 - clamp(inK)) * 0.5 * Math.sin(t * 9) + 0.04 * Math.sin(t * 2.2) * (1 - tw(t, T.fixed + 0.6, T.fixed + 1.2));
    const shakeX = 16 * Math.sin(t * 38) * win(t, T.never - 0.05, T.moved + 0.35, 0.05, 0.15);
    const y = lerp(-500, 0, clamp(inK)) ;
    ctx.save(); ctx.translate(nail[0] + shakeX, nail[1] + y); ctx.rotate(swing);
    const top = TAG.cy - TAG.h / 2 - nail[1];
    // string
    ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, top + 62); ctx.stroke();
    // the tag: a rounded card with clipped top corners and a hole
    const w = TAG.w, h = TAG.h, x0 = -w / 2, y0 = top;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.moveTo(x0 + 120, y0); ctx.lineTo(x0 + w - 120, y0); ctx.lineTo(x0 + w, y0 + 120); ctx.lineTo(x0 + w, y0 + h - 26); ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - 26, y0 + h);
    ctx.lineTo(x0 + 26, y0 + h); ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - 26); ctx.lineTo(x0, y0 + 120); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, y0 + 62, 22, 0, 7); ctx.fillStyle = "#06140F"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    // padlock on the string, snapped shut on "fixed"
    const lk = pop(t, T.fixed + 0.25, 0.3);
    if (lk > 0) {
      ctx.save(); ctx.translate(0, top - 70); ctx.scale(lk, lk); ctx.rotate(0.1 * Math.sin(t * 38) * win(t, T.never - 0.05, T.moved + 0.35, 0.05, 0.15));
      ctx.lineWidth = 16; ctx.strokeStyle = "#B8C6C0"; ctx.beginPath(); ctx.arc(0, -28, 38, Math.PI, 0); ctx.lineTo(38, 0); ctx.moveTo(-38, -28); ctx.lineTo(-38, 0); ctx.stroke();
      rrect(ctx, -62, -10, 124, 104, 18); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 30, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-5, 30, 10, 34);
      ctx.restore();
    }
    // contents: one ounce of gold, and its price
    const midY = y0 + 150;
    const ok = pop(t, T.official - 0.05, 0.3) * (1 + 0.1 * bump(t, T.ounce2, 0.5));
    if (ok > 0) {
      ctx.save(); ctx.translate(-120, midY); ctx.scale(ok, ok); goldBar(ctx, 0, -32, 150, 64, bump(t, T.ounce2, 0.8)); ctx.restore();
      text(ctx, "1 OZ", 90, midY + 2, { font: FONT, size: 74 * clamp(ok), fill: C.ink });
    }
    const priceY = y0 + 365, ans = pop(t, T.n42 - 0.04, 0.3);
    if (ans <= 0) {
      const q = pop(t, T.fixed + 0.1, 0.3);
      if (q > 0) text(ctx, "$?", 0, priceY, { font: FONT, size: 230 * (0.7 + 0.3 * q) * (1 + 0.1 * bump(t, T.costs, 0.5)), fill: C.ink, alpha: clamp(q) });
    } else {
      const s = 190 * (0.7 + 0.3 * ans), fit = Math.min(s, s * (w - 70) / measure(ctx, "$42.22", FONT, s));
      ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 50 * clamp(ans);
      text(ctx, "$42.22", 0, priceY, { font: FONT, size: fit, fill: C.ink }); ctx.restore();
    }
    ctx.restore();
  }
  /** Gold rays behind the tag at the reveal. */
  function burst(ctx, t) {
    const k = clamp((t - T.n42 + 0.05) / 0.3);
    if (k <= 0) return;
    ctx.save(); ctx.translate(TAG.cx, TAG.cy); ctx.rotate(t * 0.5); ctx.globalAlpha *= 0.35 * k;
    for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI / 7); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900 * k); ctx.lineTo(70, -900 * k); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); }
    ctx.restore();
  }

  // ---------- Buck: he goes where the money goes ----------
  const BY = GROUND - 88; // centre height that puts his feet on the floor at s = 0.3
  const SLAB_BY = GROUND - SLAB_H - 88;
  const buckKeys = [
    [0, [-160, BY]], [T.knox, [880, BY]], [T.count + 0.2, [880, BY]],
    [T.market + 0.6, [420, SLAB_BY]], [T.law, [420, SLAB_BY]], [T.lawW + 0.2, [930, BY]], [D, [930, BY]],
  ];
  function buck(ctx, t) {
    const [x, y0] = keys(t, buckKeys, ease.easeCubicInOut);
    const [xa] = keys(t - 0.05, buckKeys, ease.easeCubicInOut), moving = Math.abs(x - xa) > 0.8;
    let look = [-0.5, -0.3];
    if (t > T.market && t < T.sliver) look = [0.6, -0.9];     // up the column
    else if (t >= T.sliver && t < T.law) look = [-0.2, 0.9];  // down at the slab
    else if (t >= T.law) look = [-0.8, -0.3];                 // at the tag
    const hop = 50 * (bump(t, T.six, 0.45) + bump(t, T.tons, 0.45) + bump(t, T.trillion, 0.5) + bump(t, T.barely, 0.45) + bump(t, T.n1973, 0.45)) + 90 * bump(t, T.n42, 0.55);
    drawBuck(ctx, x, y0 - hop, { s: 0.3, t, run: moving, look, flip: moving && x < xa, streaks: moving && Math.abs(x - xa) > 12 });
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.tons, 0.35) + 0.8 * bump(t, T.trillion, 0.35) + 0.6 * bump(t, T.lawW, 0.3) + 1.0 * bump(t, T.n42, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.04 * (bump(t, T.paper) + bump(t, T.six) + bump(t, T.thou) + bump(t, T.n1973) + bump(t, T.n42, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    stageVault(ctx, t);
    stageScale(ctx, t);
    burst(ctx, t);
    lawDoc(ctx, t);
    priceTag(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    // screen-space panels
    ctx.save(); ctx.translate(sx, sy);
    shareBar(ctx, t);
    ledger(ctx, t);
    // (no label on the slab: the voice and caption name it as the camera lands on it; owner 2026-11-22, no label repeating the caption)
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "FORT KNOX GOLD", "$6 BILLION ON PAPER", 1, { k2: 1 + 0.08 * (bump(t, T.billion) + bump(t, T.six2)) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.paper - 0.05, type: "swish" }, { t: T.gold - 0.05, type: "whoosh", dur: 0.9 }, { t: T.six - 0.05, type: "thud" },
    { t: T.n5000 - 0.1, type: "pop" }, { t: T.n5000, type: "pop" }, { t: T.n5000 + 0.09, type: "pop" }, { t: T.tons - 0.05, type: "thud" },
    { t: T.half - 0.1, type: "rise", dur: 0.6 }, { t: T.half + 0.5, type: "pop" },
    { t: T.count - 0.05, type: "swish" }, { t: T.thou - 0.05, type: "pop" },
    { t: T.market - 0.05, type: "whoosh", dur: 0.5 }, { t: T.pile - 0.1, type: "rise", dur: Math.max(0.6, T.dollars - T.pile) }, { t: T.trillion - 0.05, type: "thud" },
    { t: T.sliver - 0.05, type: "whoosh", dur: 0.6 }, { t: T.six2 - 0.05, type: "pop" }, { t: T.barely - 0.05, type: "swish" },
    { t: T.law - 0.05, type: "whoosh", dur: 0.5 }, { t: T.lawW - 0.08, type: "thud" }, { t: T.fixed - 0.05, type: "swish" }, { t: T.fixed + 0.25, type: "pop" },
    { t: T.never - 0.05, type: "swish" }, { t: T.costs - 0.1, type: "rise", dur: Math.max(0.5, T.n42 - T.costs) }, { t: T.n42 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
