// Nathan's Famous gets 8% of its money from its restaurants (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: one dollar of Nathan's fiscal 2026 revenue turned into a hot dog and sliced to scale by where it came from;
// the biggest bite (Branded Product Program: hot dogs sold to other people's counters) is a "?" until the last line.
// Scale (Nathan's Famous Form 10-K, fiscal 2026, 52 weeks to March 29, 2026; total revenues $162,063,000):
//   company-operated restaurants 12,508 / 162,063 = 7.72%  -> 8 cents
//   franchise fees + royalties, advertising fund (the rest) 162,063 - 105,768 - 37,417 - 12,508 = 6,370 -> 3.93% -> 4 cents
//   license royalties (mostly the supermarket retail licence) 37,417 / 162,063 = 23.09% -> 23 cents
//   Branded Product Program 105,768 / 162,063 = 65.26% -> 65 cents          (8 + 4 + 23 + 65 = 100)
//   The hot dog is 900 px long, so the slices are 69.5, 35.4, 207.8 and 587.4 px (exact shares, not the rounded cents).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const REV = 162063, PARTS = [12508, 162063 - 105768 - 37417 - 12508, 37417, 105768]; // restaurants, fees + other, royalties, branded product program
const SHARES = PARTS.map((p) => p / REV);
const CENTS = SHARES.map((s) => Math.round(s * 100)); // 8, 4, 23, 65

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    famous: wt("hook", /Famous/), only: wt("hook", /only/), p8: wt("hook", /8/), own: wt("hook", /own/), rest: wt("hook", /restaurants/),
    who: B.who.start, coney: wt("who", /Coney/), hotdog: wt("who", /hot/), stand: wt("who", /stand/), fourth: wt("who", /Fourth/), july: wt("who", /July/), eating: wt("who", /eating/),
    total: B.total.start, march: wt("total", /March/), took: wt("total", /took/), n162: wt("total", /162/), million: wt("total", /million/),
    slice: B.slice.start, dollars: wt("slice", /dollars/), hd: wt("slice", /hot/), sliceW: wt("slice", /^slice$/), came: wt("slice", /came/),
    ownB: B.own.start, ownR: wt("own", /restaurants/), c8: wt("own", /^8$/),
    fees: B.fees.start, other: wt("fees", /other/), c4: wt("fees", /^4$/),
    packs: B.packs.start, roy: wt("packs", /Royalties/), market: wt("packs", /supermarket/), another: wt("packs", /another/), c23: wt("packs", /23/),
    left: B.left.start, biggest: wt("left", /biggest/), bite: wt("left", /bite/),
    reveal: B.reveal.start, c65: wt("reveal", /65/), selling: wt("reveal", /selling/), others: wt("reveal", /other/), counters: wt("reveal", /counters/),
    stadiums: wt("reveal", /stadiums/), schools: wt("reveal", /schools/), snack: wt("reveal", /snack/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const GROUND = 1170;

  // ---------- art ----------
  /** A generic hot dog, side view, `len` px long from sausage tip to tip, centred on (cx, cy). */
  function hotdog(ctx, cx, cy, len, k = 1) {
    const h = len * 0.24, x0 = cx - len / 2, bx = x0 + len * 0.035, bw = len * 0.93;
    ctx.save();
    ctx.lineWidth = Math.max(3, len * 0.007); ctx.strokeStyle = "#7A4A1C";
    // back of the bun
    rrect(ctx, bx, cy - h * 0.55, bw, h * 0.75, h * 0.37); ctx.fillStyle = "#D99A4E"; ctx.fill(); ctx.stroke();
    // sausage
    rrect(ctx, x0, cy - h * 0.38, len, h * 0.46, h * 0.23); ctx.fillStyle = "#C2462E"; ctx.fill(); ctx.strokeStyle = "#6E1F12"; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.28)"; rrect(ctx, x0 + h * 0.2, cy - h * 0.33, len - h * 0.4, h * 0.08, h * 0.04); ctx.fill();
    // mustard
    ctx.strokeStyle = C.gold; ctx.lineWidth = h * 0.075; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    const n = Math.max(6, Math.round(len / 55));
    for (let i = 0; i <= n; i++) { const x = x0 + len * 0.08 + (len * 0.84) * i / n, y = cy - h * 0.2 + (i % 2 ? -h * 0.1 : h * 0.06); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    // front of the bun
    ctx.lineWidth = Math.max(3, len * 0.007); ctx.strokeStyle = "#7A4A1C";
    rrect(ctx, bx, cy - h * 0.02, bw, h * 0.52, h * 0.26); ctx.fillStyle = "#EDBB72"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.18)"; rrect(ctx, bx + h * 0.3, cy + h * 0.06, bw - h * 0.6, h * 0.08, h * 0.04); ctx.fill();
    ctx.restore();
  }
  /** A generic hot dog stand: sign with a hot dog, striped awning, counter. */
  function standArt(ctx, x, base, s, t, glow) {
    ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
    if (glow > 0) { ctx.shadowColor = C.gold; ctx.shadowBlur = 60 * glow; }
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
    // body
    rrect(ctx, -300, -320, 600, 320, 14); ctx.fillStyle = "#0E2A21"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.stroke();
    rrect(ctx, -250, -270, 500, 140, 10); ctx.fillStyle = "#E9CF86"; ctx.fill(); ctx.stroke(); // serving window
    ctx.fillStyle = C.paper; ctx.fillRect(-300, -130, 600, 26); ctx.strokeRect(-300, -130, 600, 26); // counter
    ctx.fillStyle = C.red; for (let i = 0; i < 5; i++) ctx.fillRect(-280 + i * 120, -90, 60, 90); // panel stripes
    // awning, scalloped
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? C.paper : C.red; ctx.fillRect(-320 + i * 80, -400, 80, 80);
      ctx.beginPath(); ctx.arc(-280 + i * 80, -320, 40, 0, Math.PI); ctx.fill();
    }
    ctx.strokeRect(-320, -400, 640, 80);
    // sign
    rrect(ctx, -220, -540, 440, 120, 16); ctx.fillStyle = C.ink; ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = "rgba(244,238,220,.5)"; ctx.fillRect(-150, -420, 14, 20); ctx.fillRect(136, -420, 14, 20);
    hotdog(ctx, 0, -478, 300 * (1 + 0.04 * Math.sin(t * 4)));
    ctx.restore();
  }
  function ferrisWheel(ctx, x, y, r, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(x, y); ctx.scale(k, k);
    ctx.strokeStyle = "rgba(244,238,220,.55)"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-r * 0.55, r * 1.25); ctx.lineTo(0, 0); ctx.lineTo(r * 0.55, r * 1.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    const a0 = t * 0.35;
    for (let i = 0; i < 12; i++) {
      const a = a0 + i * Math.PI / 6; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
      ctx.fillStyle = [C.red, C.gold, C.green][i % 3]; rrect(ctx, Math.cos(a) * r - 18, Math.sin(a) * r - 6, 36, 30, 6); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    ctx.restore();
  }
  function firework(ctx, x, y, t0, t, col) {
    const a = t - t0; if (a < 0 || a > 1.6) return;
    const k = ease.easeCubicOut(clamp(a / 0.6)), fade = clamp((1.6 - a) / 0.7);
    ctx.save(); ctx.globalAlpha *= fade; ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.shadowColor = col; ctx.shadowBlur = 20;
    for (let i = 0; i < 14; i++) { const an = i * Math.PI / 7, r1 = 40 * k, r2 = 130 * k; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1 + 30 * a * a); ctx.lineTo(x + Math.cos(an) * r2, y + Math.sin(an) * r2 + 30 * a * a); ctx.stroke(); }
    ctx.restore();
  }
  /** Contest plate: a tall stack of hot dogs. */
  function stack(ctx, x, base, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, base); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, 230, 40, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < 7; i++) hotdog(ctx, (i % 2 ? 14 : -14), -46 - i * 56, 300);
    ctx.restore();
  }
  function cash(ctx, x, y, rot, a) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -40, -19, 80, 38, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 13, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  function bill(ctx, cx, cy, w, h) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, cx - w / 2, cy - h / 2, w, h, 24); ctx.fillStyle = "#CFE3C8"; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, cx - w / 2 + 20, cy - h / 2 + 20, w - 40, h - 40, 14); ctx.lineWidth = 7; ctx.strokeStyle = "#2F6B4F"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, h * 0.28, h * 0.36, 0, 0, 7); ctx.lineWidth = 8; ctx.stroke();
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => text(ctx, "1", cx + sx * (w / 2 - 75), cy + sy * (h / 2 - 72), { font: FONT, size: 76, fill: "#2F6B4F" }));
    ctx.restore();
  }

  // ---------- icons on paper tiles (one at a time) ----------
  function tile(ctx, x, y, k, fn, gold) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rrect(ctx, -95, -95, 190, 190, 30); ctx.fillStyle = gold ? C.gold : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round";
    fn(ctx); ctx.restore();
  }
  const ICON = {
    stand: (ctx) => { // own restaurant: a little stand
      ctx.fillRect(-60, -6, 120, 66); for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? C.red : C.ink; ctx.fillRect(-70 + i * 35, -50, 35, 36); }
      ctx.fillStyle = C.paper; ctx.fillRect(-42, 6, 84, 26); ctx.fillStyle = C.ink; ctx.fillRect(-60, -64, 120, 12);
    },
    fees: (ctx) => { // a franchise agreement: paper, lines, seal
      ctx.save(); ctx.fillStyle = "#fff"; rrect(ctx, -50, -66, 100, 132, 8); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.lineWidth = 7; [-36, -14, 8].forEach((y) => { ctx.beginPath(); ctx.moveTo(-30, y); ctx.lineTo(30, y); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(22, 40, 18, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    },
    pack: (ctx) => { // a supermarket pack of hot dogs
      ctx.save(); ctx.fillStyle = C.red; rrect(ctx, -78, -48, 156, 96, 12); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.fillStyle = C.paper; rrect(ctx, -58, -28, 116, 56, 8); ctx.fill(); ctx.restore();
      [-16, 0, 16].forEach((y) => { ctx.save(); ctx.fillStyle = "#C2462E"; rrect(ctx, -52, y - 6, 104, 13, 6); ctx.fill(); ctx.restore(); });
    },
    stadium: (ctx) => { // stands of a ballpark with two floodlights
      ctx.beginPath(); ctx.ellipse(0, 30, 74, 30, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 30, 44, 15, 0, 0, 7); ctx.fillStyle = "#1E7A4F"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-74, 30); ctx.lineTo(-74, -6); ctx.ellipse(0, -6, 74, 30, 0, Math.PI, 0, false); ctx.lineTo(74, 30); ctx.stroke();
      [-60, 60].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, -6); ctx.lineTo(x, -66); ctx.stroke(); ctx.fillStyle = C.gold; ctx.fillRect(x - 16, -80, 32, 16); ctx.strokeRect(x - 16, -80, 32, 16); });
    },
    school: (ctx) => { // schoolhouse with a bell tower
      ctx.fillStyle = C.red; ctx.fillRect(-66, -8, 132, 72); ctx.strokeRect(-66, -8, 132, 72);
      ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(0, -56); ctx.lineTo(80, -6); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
      ctx.fillRect(-14, -84, 28, 34); ctx.beginPath(); ctx.moveTo(-20, -84); ctx.lineTo(0, -100); ctx.lineTo(20, -84); ctx.fill();
      ctx.fillStyle = C.paper; ctx.fillRect(-16, 22, 32, 42); ctx.fillRect(-52, 10, 22, 22); ctx.fillRect(30, 10, 22, 22);
    },
    snack: (ctx) => { // a snack bar counter with a drink and a hot dog
      ctx.fillRect(-76, 10, 152, 16); ctx.fillRect(-66, 26, 132, 40);
      ctx.save(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(-10, -60); ctx.lineTo(-16, 6); ctx.lineTo(-34, 6); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-22, -60); ctx.lineTo(-14, -84); ctx.stroke();
      ctx.save(); ctx.translate(34, -10); hotdog(ctx, 0, 0, 80); ctx.restore();
    },
  };

  // ---------- the sliced hot dog ----------
  const HD = { cx: 540, cy: 900, len: 900 };
  const edges = [0]; SHARES.forEach((s, i) => edges.push(edges[i] + s));
  const X0 = HD.cx - HD.len / 2;
  const sliceW = (i) => HD.len * SHARES[i];
  const gapK = (t) => tw(t, T.came - 0.25, T.came + 0.3);
  const offX = (i, t) => 16 * gapK(t) * (i - 1.5);
  const sliceMid = (i, t) => X0 + HD.len * edges[i] + sliceW(i) / 2 + offX(i, t);
  const NAMED = () => [T.ownR - 0.1, T.fees - 0.05, T.roy - 0.05, T.c65 - 0.05];
  const UNTIL = () => [T.fees - 0.1, T.packs - 0.1, T.left - 0.1, 1e9];
  const lift = (i, t) => -34 * win(t, NAMED()[i], UNTIL()[i], 0.25, 0.3);
  const dimK = (t) => tw(t, T.left - 0.1, T.biggest + 0.1);

  function slices(ctx, t) {
    const cut = tw(t, T.sliceW - 0.05, T.sliceW + 0.4);
    for (let i = 0; i < 4; i++) {
      const dx = offX(i, t), dy = lift(i, t), a = i < 3 ? 1 - 0.6 * dimK(t) : 1;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(dx, dy);
      ctx.beginPath(); ctx.rect(X0 + HD.len * edges[i] - (i === 0 ? 30 : 0), HD.cy - 200, sliceW(i) + (i === 0 || i === 3 ? 30 : 0), 400); ctx.clip();
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 0;
      hotdog(ctx, HD.cx, HD.cy, HD.len);
      // the slice being named glows
      const on = win(t, NAMED()[i], UNTIL()[i], 0.2, 0.3);
      if (on > 0 && i < 3) { ctx.globalAlpha *= 0.35 * on; ctx.fillStyle = C.paper; ctx.fillRect(X0 + HD.len * edges[i], HD.cy - 140, sliceW(i), 270); }
      ctx.restore();
    }
    // the cut lines, drawn on "slice"
    if (cut > 0 && gapK(t) < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - gapK(t); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
      [1, 2, 3].forEach((i) => { const x = X0 + HD.len * edges[i], k = clamp(cut * 1.5 - (i - 1) * 0.25); ctx.beginPath(); ctx.moveTo(x, HD.cy - 150); ctx.lineTo(x, HD.cy - 150 + 300 * k); ctx.stroke(); });
      ctx.restore();
    }
    // the biggest bite: gold, "?" until the last line, then 65 cents
    const q = tw(t, T.left - 0.05, T.biggest), x3 = sliceMid(3, t), y3 = HD.cy + lift(3, t);
    if (q > 0) {
      const x = X0 + HD.len * edges[3] + offX(3, t) + 8, w = sliceW(3) - 16;
      ctx.save(); ctx.globalAlpha *= 0.93 * q; ctx.shadowColor = C.gold; ctx.shadowBlur = 50;
      rrect(ctx, x, y3 - 120, w, 240, 28); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
      const ans = pop(t, T.c65 - 0.04, 0.3);
      if (ans <= 0) text(ctx, "?", x3, y3 + 8, { font: FONT, size: 210 * (0.6 + 0.4 * q) * (1 + 0.12 * bump(t, T.bite, 0.5)), fill: C.ink, alpha: q });
      else text(ctx, `${CENTS[3]}¢`, x3, y3 + 6, { font: FONT, size: 190 * (0.7 + 0.3 * ans) * (1 + 0.08 * bump(t, T.counters, 0.4)), fill: C.ink });
    }
  }
  function sliceLabels(ctx, t) {
    const L_ = [
      ["OWN RESTAURANTS", 0, T.ownR - 0.1, T.fees - 0.1, "stand", T.ownR - 0.05, T.c8],
      ["FEES + OTHER", 1, T.fees - 0.05, T.packs - 0.1, "fees", T.fees, T.c4],
      ["ROYALTIES", 2, T.roy - 0.05, T.left - 0.1, "pack", T.market - 0.05, T.c23],
    ];
    L_.forEach(([s, i, t0, t1, ic, tIcon, tNum]) => {
      const out = clamp((t1 - t) / 0.2), k = pop(t, t0, 0.28) * out;
      if (k <= 0) return;
      chip(ctx, s, 540, 560, k, { size: 52, ...CHIP.paper });
      const xm = clamp(sliceMid(i, t), 140, 940);
      tile(ctx, xm, 700, 0.85 * pop(t, tIcon, 0.3) * out, ICON[ic]);
      const nk = pop(t, tNum - 0.05, 0.3) * out;
      if (nk > 0) text(ctx, `${CENTS[i]}¢`, clamp(sliceMid(i, t), 110, 970), 1110, { font: FONT, size: 120 * (0.7 + 0.3 * nk) * (1 + 0.1 * bump(t, tNum, 0.4)), fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(nk) });
    });
    // the reveal: who buys the biggest bite (one row of pictures over the gold slice)
    const icons = [["stadium", T.stadiums], ["school", T.schools], ["snack", T.snack]];
    icons.forEach(([ic, t0], j) => tile(ctx, sliceMid(3, t) + (j - 1) * 205, 690, 0.9 * pop(t, t0 - 0.05, 0.28) * (1 + 0.06 * bump(t, t0, 0.4)), ICON[ic], false));
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x, y = GROUND + 110, s = 0.3, run = false, look = [0.5, -0.6], flip = false, streaks = false;
    if (t < T.slice) {
      x = lerp(-180, 860, tw(t, 0, T.rest, ease.easeLinear)); run = t < T.rest;
      if (t > T.who) { x = lerp(860, 900, tw(t, T.who, T.stand)); run = t < T.stand; }
      y -= 70 * bump(t, T.p8, 0.45) + 60 * bump(t, T.million, 0.45) + 40 * bump(t, T.july, 0.4);
      look = t > T.who ? [-0.8, -0.6] : [0.6, -0.6]; streaks = t < T.p8 - 0.3;
    } else {
      const stops = [[T.slice, 900], [T.hd, 540], [T.ownR, sliceMid(0, t) + 60], [T.fees, sliceMid(1, t) + 70], [T.roy, sliceMid(2, t)], [T.left, sliceMid(3, t) - 150], [T.counters, sliceMid(3, t) + 230]];
      let k = 0; for (let i = 1; i < stops.length; i++) if (t > stops[i][0] - 0.45) k = i;
      const from = stops[Math.max(0, k - 1)][1], to = stops[k][1], m = tw(t, stops[k][0] - 0.45, stops[k][0] + 0.1);
      x = k === 0 ? 900 : lerp(from, to, m); run = k > 0 && m > 0.02 && m < 0.98; flip = to < from && run;
      y = 1250 - 50 * (bump(t, T.c8, 0.4) + bump(t, T.c4, 0.4) + bump(t, T.c23, 0.4) + bump(t, T.bite, 0.4) + bump(t, T.c65, 0.45)); s = 0.28; look = [0.2, -0.9];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  // ---------- stages ----------
  function stageStand(ctx, t) {
    const fade = 1 - 0.85 * win(t, T.total - 0.1, T.slice + 1, 0.3, 0.1);
    ferrisWheel(ctx, 210, 720, 190, t, pop(t, T.coney - 0.05, 0.4) * clamp((T.slice + 0.3 - t) / 0.3) * (1 - 0.6 * tw(t, T.total - 0.1, T.total + 0.3)));
    firework(ctx, 820, 560, T.fourth - 0.05, t, C.gold); firework(ctx, 650, 500, T.july - 0.05, t, C.red); firework(ctx, 930, 640, T.july + 0.25, t, C.green);
    ctx.save(); ctx.globalAlpha *= fade;
    const s = 1 + 0.05 * bump(t, T.own, 0.5);
    standArt(ctx, 560, GROUND, 1.0 * s, t, clamp(bump(t, T.own, 0.9) * 1.3) + clamp(bump(t, T.stand, 0.7)));
    ctx.restore();
    stack(ctx, 560, GROUND - 40, 0.9 * pop(t, T.eating - 0.05, 0.3) * clamp((T.total + 0.2 - t) / 0.25));
    // the year's takings
    const rain = win(t, T.n162 - 0.2, T.slice + 0.3, 0.2, 0.4);
    if (rain > 0) for (let i = 0; i < 24; i++) {
      const ph = ((t - T.n162) * 0.9 + i * 0.137) % 1;
      cash(ctx, 60 + ((i * 211) % 960), 460 + ph * 760, Math.sin(t * 3 + i) * 0.6, rain * clamp((1 - ph) * 4));
    }
    const nK = pop(t, T.n162 - 0.05, 0.32) * clamp((T.slice + 0.1 - t) / 0.25);
    if (nK > 0) text(ctx, "$162 MILLION", 540, 640, { font: FONT, size: 116 * (0.7 + 0.3 * nK) * (1 + 0.08 * bump(t, T.million, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(nK) });
  }
  function stageDollar(ctx, t) {
    // a bill on "dollars", stretched into the hot dog on "hot dog"
    const bk = pop(t, T.slice - 0.05, 0.35), m = tw(t, T.hd - 0.15, T.hd + 0.3);
    if (m < 1 && bk > 0) {
      ctx.save(); ctx.globalAlpha *= (1 - m); ctx.translate(HD.cx, HD.cy); ctx.scale(bk * lerp(1, 1.1, m), bk * lerp(1, 0.4, m)); ctx.rotate(-0.08 * (1 - bk));
      bill(ctx, 0, 0, 760, 330); ctx.restore();
    }
    if (m > 0) {
      ctx.save(); ctx.globalAlpha *= m; const k = lerp(0.75, 1, ease.easeBackOut(m));
      ctx.translate(HD.cx, HD.cy); ctx.scale(k, k); ctx.translate(-HD.cx, -HD.cy);
      slices(ctx, t); ctx.restore();
    }
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.8 * bump(t, T.million, 0.35) + 0.9 * bump(t, T.c65, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.02 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.p8) + bump(t, T.own) + bump(t, T.coney) + bump(t, T.million, 0.5) + bump(t, T.sliceW) + bump(t, T.c8) + bump(t, T.c4) + bump(t, T.c23) + bump(t, T.bite));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    const toHD = tw(t, T.slice - 0.15, T.dollars - 0.05);
    if (toHD < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - toHD;
      const push = 1 + 0.05 * tw(t, 0, T.slice, ease.easeLinear) + 0.5 * toHD * toHD;
      ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
      stageStand(ctx, t); ctx.restore();
    }
    if (t > T.slice - 0.2) {
      // the camera moves onto the biggest bite for the last two lines
      const p = tw(t, T.left - 0.1, T.biggest + 0.3), pz = lerp(1, 1.12, p), px = lerp(540, 640, p);
      ctx.save(); ctx.translate(540, 900); ctx.scale(pz, pz); ctx.translate(-px, -900);
      stageDollar(ctx, t);
      if (opt.labels !== false) sliceLabels(ctx, t);
      ctx.restore();
    }
    if (opt.headline !== false) headline(ctx, "NATHAN'S RESTAURANTS", "BRING ONLY 8%", 1, { k2: 1 + 0.1 * bump(t, T.p8) });
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.p8 - 0.05, type: "thud" }, { t: T.own - 0.05, type: "pop" },
    { t: T.coney - 0.05, type: "pop" }, { t: T.fourth - 0.05, type: "pop" }, { t: T.july - 0.05, type: "pop" }, { t: T.eating - 0.05, type: "pop" },
    { t: T.n162 - 0.05, type: "thud" }, { t: T.n162, type: "rise", dur: 0.8 },
    { t: T.dollars - 0.12, type: "whoosh", dur: 0.5 }, { t: T.hd - 0.1, type: "swish" }, { t: T.sliceW - 0.03, type: "swish" }, { t: T.came - 0.2, type: "whoosh", dur: 0.4 },
    { t: T.ownR - 0.1, type: "pop" }, { t: T.c8 - 0.05, type: "thud" }, { t: T.fees - 0.05, type: "pop" }, { t: T.c4 - 0.05, type: "thud" },
    { t: T.roy - 0.05, type: "pop" }, { t: T.market - 0.05, type: "pop" }, { t: T.c23 - 0.05, type: "thud" },
    { t: T.left - 0.1, type: "rise", dur: Math.max(0.4, T.c65 - T.left) }, { t: T.c65 - 0.05, type: "thud" },
    { t: T.stadiums - 0.05, type: "pop" }, { t: T.schools - 0.05, type: "pop" }, { t: T.snack - 0.05, type: "pop" },
  ];
  return { width: W, height: 1920, fps: 30, duration: D, draw, sfx, T, props: { hotdog, standArt, slices, stack } };
};
