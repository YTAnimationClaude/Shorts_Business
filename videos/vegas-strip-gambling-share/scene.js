// Most of Las Vegas's money doesn't come from gambling (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: one dollar of the Strip's revenue, cut to scale by where it came from, with gambling the last slice ("?" until the last line).
// Scale (Nevada Gaming Abstract 2025, state fiscal year July 2024 - June 2025, Strip casinos with $1M+ gaming revenue):
//   total revenue $21,077,838,684; gaming $5,509,848,670 -> 5,509,848,670 / 21,077,838,684 = 26.14%  -> 26 cents.
//   hotel rooms 33.5% of total (largest category); food $3.99B + beverage $1.58B = $5.57B / $21.08B = 26.4%.
//   shows, retail and everything else: 100 - 33.5 - 26.4 - 26.1 = 14.0% (derived).
//   The bill is 960 px wide, so the slices are 321.6, 253.4, 134.4 and 250.6 px.
//   27 calendar pages: the 27th consecutive year gaming was under half of Strip revenue (Abstract 2025 press release).
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SHARES = [0.335, 0.264, 0.140, 0.261]; // rooms, food + drinks, shows + shops + other, gambling
const GAMBLING_CENTS = Math.round(5509848670 / 21077838684 * 100); // 26

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    money: wt("hook", /money/), strip: wt("hook", /Strip/), doesnt: wt("hook", /doesn/), gambling: wt("hook", /gambling/),
    years: B.years.start, n27: wt("years", /27/), row: wt("years", /row/),
    total: B.total.start, casinos: wt("total", /casinos/), n21: wt("total", /21/), billion: wt("total", /billion/),
    cut: B.cut.start, dollars: wt("cut", /dollars/), cutw: wt("cut", /^cut$/), came: wt("cut", /came/),
    rooms: B.rooms.start, hotel: wt("rooms", /hotel/), roomsW: wt("rooms", /rooms/), third: wt("rooms", /third/),
    food: B.food.start, bars: wt("food", /bars/), quarter: wt("food", /quarter/),
    rest: B.rest.start, shows: wt("rest", /shows/), shops: wt("rest", /shops/), every: wt("rest", /everything/),
    setup: B.setup.start, tables: wt("setup", /tables/), slot: wt("setup", /slot/), famous: wt("setup", /famous/), left: wt("setup", /left/),
    reveal: B.reveal.start, n26: wt("reveal", /26/), dollar: wt("reveal", /dollar/), gamb2: wt("reveal", /gambling/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut;
  const GROUND = 1190;

  // ---------- art ----------
  const TOWERS = [ // x, width, height, crown, neon colour
    [70, 120, 330, 0, C.red], [205, 150, 470, 1, C.gold], [360, 110, 290, 2, C.green], [470, 170, 560, 3, C.gold],
    [655, 120, 360, 0, C.red], [780, 150, 500, 2, C.green], [935, 120, 300, 1, C.gold],
  ];
  function tower(ctx, t, [x, w, h, crown, neon], i, flash) {
    const top = GROUND - h;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, x - w / 2, top, w, h, 10); ctx.fillStyle = "#0B241C"; ctx.fill(); ctx.restore();
    rrect(ctx, x - w / 2, top, w, h, 10); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(244,238,220,.22)"; ctx.stroke();
    // windows
    const cols = Math.max(2, Math.floor((w - 24) / 26)), rows = Math.floor((h - 60) / 34);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = (Math.sin(i * 7.1 + r * 3.7 + c * 5.3 + Math.floor(t * 1.5) * 0.9) + 1) / 2 > 0.38;
      if (!on && flash <= 0) continue;
      ctx.globalAlpha = on ? 0.55 + 0.45 * flash : flash;
      ctx.fillStyle = "#FFDF8A"; ctx.fillRect(x - w / 2 + 14 + c * ((w - 28) / cols), top + 40 + r * 34, (w - 28) / cols - 10, 18);
    }
    ctx.globalAlpha = 1;
    // crown + neon edge
    ctx.save(); ctx.strokeStyle = neon; ctx.shadowColor = neon; ctx.shadowBlur = 22; ctx.lineWidth = 6;
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 5 + i);
    ctx.beginPath();
    if (crown === 1) { ctx.moveTo(x - w / 2 + 8, top + 4); ctx.lineTo(x, top - 50); ctx.lineTo(x + w / 2 - 8, top + 4); }
    else if (crown === 2) { ctx.arc(x, top + 2, w / 2 - 12, Math.PI, 0); }
    else if (crown === 3) { ctx.moveTo(x, top); ctx.lineTo(x, top - 90); }
    else { ctx.moveTo(x - w / 2 + 6, top + 14); ctx.lineTo(x + w / 2 - 6, top + 14); }
    ctx.stroke();
    if (crown === 3) { ctx.beginPath(); ctx.arc(x, top - 96, 12, 0, 7); ctx.fillStyle = neon; ctx.fill(); }
    ctx.restore();
  }
  function star(ctx, x, y, r, fill, glow = true) {
    ctx.save(); ctx.translate(x, y); if (glow) { ctx.shadowColor = fill; ctx.shadowBlur = 26; }
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  /** The Strip at night: towers, a road, a star sign. flash 0..1 lights every window. */
  function strip(ctx, t, flash) {
    TOWERS.forEach((tw_, i) => tower(ctx, t, tw_, i, flash));
    // road
    ctx.fillStyle = "#06150F"; ctx.fillRect(0, GROUND, W, 150);
    ctx.fillStyle = "rgba(244,238,220,.5)"; for (let x = -((t * 260) % 140); x < W; x += 140) ctx.fillRect(x, GROUND + 70, 70, 10);
    // a generic star sign on a pole
    ctx.fillStyle = "rgba(244,238,220,.55)"; ctx.fillRect(1000, GROUND - 330, 14, 330);
    star(ctx, 1007, GROUND - 350, 54 * (1 + 0.06 * Math.sin(t * 4)), C.gold);
  }
  function die(ctx, x, y, s, rot, pips) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -60, -60, 120, 120, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    const P = { 1: [[0, 0]], 3: [[-30, -30], [0, 0], [30, 30]], 5: [[-30, -30], [30, -30], [0, 0], [-30, 30], [30, 30]], 6: [[-30, -32], [30, -32], [-30, 0], [30, 0], [-30, 32], [30, 32]] }[pips];
    P.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fillStyle = C.red; ctx.fill(); });
    ctx.restore();
  }
  function slotMachine(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -90, -80, 180, 170, 22); ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -70, -48, 140, 70, 10); ctx.fillStyle = C.paper; ctx.fill();
    [-46, 0, 46].forEach((dx) => text(ctx, "7", dx, -11, { font: FONT, size: 50, fill: C.red }));
    ctx.strokeStyle = C.paper; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(96, -20); ctx.lineTo(96, -90); ctx.stroke();
    ctx.beginPath(); ctx.arc(96, -98, 16, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    ctx.restore();
  }
  function calendarPage(ctx, x, y, k, lit) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    rrect(ctx, -36, -32, 72, 66, 8); ctx.fillStyle = lit > 0 ? `rgba(255,197,61,${0.3 + 0.7 * lit})` : C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -36, -32, 72, 66, 8); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-36, -32, 72, 18); ctx.restore();
    ctx.fillStyle = "rgba(3,16,11,.35)"; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) ctx.fillRect(-26 + c * 14, -6 + r * 16, 9, 9);
    ctx.restore();
  }
  function icon(ctx, kind, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (kind === "bed") {
      rrect(ctx, -70, -8, 140, 40, 8); ctx.fill(); ctx.fillRect(-70, -50, 14, 100); ctx.fillRect(56, 0, 14, 50);
      rrect(ctx, -50, -30, 44, 24, 10); ctx.fill();
    } else if (kind === "food") {
      ctx.lineWidth = 9; // fork, plate, glass
      ctx.beginPath(); ctx.moveTo(-58, -40); ctx.lineTo(-58, 46); ctx.moveTo(-70, -40); ctx.lineTo(-70, -12); ctx.lineTo(-46, -12); ctx.lineTo(-46, -40); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 4, 34, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 4, 18, 0, 7); ctx.lineWidth = 5; ctx.stroke();
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(48, -42); ctx.lineTo(80, -42); ctx.lineTo(64, -8); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(64, -8); ctx.lineTo(64, 40); ctx.moveTo(50, 42); ctx.lineTo(78, 42); ctx.stroke();
    } else if (kind === "star") {
      star(ctx, 0, 0, 46, C.ink, false);
    } else if (kind === "bag") {
      rrect(ctx, -36, -18, 72, 66, 8); ctx.fill(); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -18, 20, Math.PI, 0); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- the bill ----------
  const BILL = { cx: 540, cy: 900, w: 960, h: 410 };
  const edges = [0]; SHARES.forEach((s, i) => edges.push(edges[i] + s)); // 0, .335, .599, .739, 1
  const sliceX = (i) => BILL.cx - BILL.w / 2 + BILL.w * edges[i];
  const sliceW = (i) => BILL.w * SHARES[i];
  const sliceMid = (i) => sliceX(i) + sliceW(i) / 2;
  const named = (t) => [T.roomsW - 0.05, T.food - 0.05, T.shows - 0.05, T.n26 - 0.05].map((t0) => clamp((t - t0) / 0.25));
  const TINT = [C.paper, C.paper, C.paper, C.gold];

  /** One generic dollar bill, cut into its four slices. spread 0..1 pulls the slices apart. */
  function bill(ctx, t, spread) {
    const nm = named(t), dim = tw(t, T.left - 0.3, T.left + 0.2), x0 = BILL.cx - BILL.w / 2, y0 = BILL.cy - BILL.h / 2, gap = 18 * spread;
    for (let i = 0; i < 4; i++) {
      const sx = x0 + BILL.w * edges[i] + gap * (i - 1.5), sw = sliceW(i), lift = -26 * bump(t, [T.roomsW, T.food, T.shows, T.n26][i] - 0.05, 0.45);
      const a = i < 3 ? 1 - 0.55 * dim : 1;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, lift);
      // the piece of the bill
      ctx.save(); ctx.beginPath(); ctx.rect(sx, y0 - 2, sw, BILL.h + 4); ctx.clip();
      ctx.translate(gap * (i - 1.5), 0); // the print moves with its piece
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
      rrect(ctx, x0, y0, BILL.w, BILL.h, 26); ctx.fillStyle = "#CFE3C8"; ctx.fill(); ctx.shadowColor = "transparent";
      rrect(ctx, x0 + 22, y0 + 22, BILL.w - 44, BILL.h - 44, 16); ctx.lineWidth = 7; ctx.strokeStyle = "#2F6B4F"; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(BILL.cx, BILL.cy, 120, 150, 0, 0, 7); ctx.lineWidth = 8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(BILL.cx, BILL.cy, 92, 120, 0, 0, 7); ctx.fillStyle = "rgba(47,107,79,.18)"; ctx.fill();
      [[x0 + 82, y0 + 82], [x0 + BILL.w - 82, y0 + 82], [x0 + 82, y0 + BILL.h - 82], [x0 + BILL.w - 82, y0 + BILL.h - 82]].forEach(([cx, cy]) => text(ctx, "1", cx, cy, { font: FONT, size: 82, fill: "#2F6B4F" }));
      ctx.restore();
      // tint as the slice is named
      if (nm[i] > 0) {
        ctx.save(); ctx.globalAlpha *= nm[i] * (i === 3 ? 0.95 : 0.9);
        ctx.fillStyle = TINT[i]; if (i === 3) { ctx.shadowColor = C.gold; ctx.shadowBlur = 40; }
        rrect(ctx, sx + 4, y0 + 4, sw - 8, BILL.h - 8, i === 0 ? [22, 6, 6, 22] : i === 3 ? [6, 22, 22, 6] : 6); ctx.fill(); ctx.restore();
      }
      ctx.restore();
    }
    // cut lines, drawn as dashes when the narrator says "cut"
    const cutK = clamp((t - T.cutw + 0.05) / 0.5) * (1 - spread);
    if (cutK > 0) {
      ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
      [1, 2, 3].forEach((i) => { const x = sliceX(i), k = clamp(cutK * 1.4 - (i - 1) * 0.2); ctx.beginPath(); ctx.moveTo(x, y0 - 16); ctx.lineTo(x, y0 - 16 + (BILL.h + 32) * k); ctx.stroke(); });
      ctx.restore();
    }
  }
  function sliceContents(ctx, t, spread) {
    const gap = 18 * spread, cx = (i) => sliceMid(i) + gap * (i - 1.5), cy = BILL.cy;
    const lift = (i) => -26 * bump(t, [T.roomsW, T.food, T.shows, T.n26][i] - 0.05, 0.45);
    const dim = tw(t, T.left - 0.3, T.left + 0.2);
    ctx.save(); ctx.globalAlpha *= 1 - 0.55 * dim;
    icon(ctx, "bed", cx(0), cy + lift(0), 1.25 * pop(t, T.roomsW - 0.02, 0.3));
    icon(ctx, "food", cx(1), cy + lift(1), 1.15 * pop(t, T.bars - 0.05, 0.3));
    icon(ctx, "star", cx(2), cy - 70 + lift(2), 0.95 * pop(t, T.shows - 0.02, 0.28));
    icon(ctx, "bag", cx(2), cy + 70 + lift(2), 0.95 * pop(t, T.shops - 0.02, 0.28));
    ctx.restore();
    // the last slice: "?" until the last line, then the answer
    const q = pop(t, T.every - 0.05, 0.3), ans = pop(t, T.n26 - 0.04, 0.3);
    const x = cx(3), y = cy + lift(3);
    if (ans <= 0 && q > 0) text(ctx, "?", x, y + 6, { font: FONT, size: 200 * (0.7 + 0.3 * q) * (1 + 0.12 * bump(t, T.left, 0.5)), fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(q) });
    if (ans > 0) {
      const s = 150 * (0.7 + 0.3 * ans) * (1 + 0.1 * bump(t, T.dollar, 0.4));
      const fit = Math.min(s, s * (sliceW(3) - 30) / measure(ctx, `${GAMBLING_CENTS}¢`, FONT, s));
      text(ctx, `${GAMBLING_CENTS}¢`, x, y - 30, { font: FONT, size: fit, fill: C.ink });
      const dK = pop(t, T.gamb2 - 0.05, 0.3);
      if (dK > 0) { die(ctx, x - 42, y + 112, 0.5 * dK, -0.2, 5); die(ctx, x + 42, y + 104, 0.5 * dK, 0.25, 3); }
    }
  }

  // ---------- timeline ----------
  const toBill = (t) => tw(t, T.cut - 0.1, T.dollars + 0.05);
  const spreadK = (t) => tw(t, T.rooms - 0.1, T.roomsW);
  const punch = (t) => tw(t, T.reveal - 0.1, T.n26 + 0.1); // the camera moves onto the last slice

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.4], flip = false, streaks = false;
    const road = GROUND + 30;
    if (t < T.years) { // runs up the Strip
      x = lerp(-160, 560, tw(t, 0, T.gambling, ease.easeLinear)); y = road - 60 - 50 * bump(t, T.doesnt, 0.4); run = t < T.gambling; look = [0.3, -0.8];
    } else if (t < T.cut) {
      x = lerp(560, 760, tw(t, T.total, T.n21)); y = road - 60 - 60 * bump(t, T.n21, 0.45) - 30 * bump(t, T.n27, 0.4); run = t > T.total && t < T.n21; look = [0, -0.9];
    } else { // follows the money along the cut bill
      const stops = [[T.cut, 540], [T.roomsW - 0.3, sliceMid(0)], [T.bars - 0.3, sliceMid(1)], [T.shows - 0.3, sliceMid(2)], [T.tables - 0.3, sliceMid(3) - 175], [T.reveal + 0.1, 540]];
      let k = 0; for (let i = 1; i < stops.length; i++) if (t > stops[i][0] - 0.45) k = i;
      const from = stops[Math.max(0, k - 1)][1], to = stops[k][1], m = tw(t, stops[k][0] - 0.45, stops[k][0] + 0.1);
      x = k === 0 ? 540 : lerp(from, to, m); run = k > 0 && m > 0.02 && m < 0.98; flip = to < from && run;
      y = 1250 - 40 * (bump(t, T.third, 0.4) + bump(t, T.quarter, 0.4) + bump(t, T.left, 0.4) + bump(t, T.n26, 0.45)); s = 0.28; look = [0.2, -0.9];
      const ty = tw(t, T.cut - 0.1, T.dollars + 0.05); y = lerp(road - 60, y, ty);
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function stageStrip(ctx, t) {
    const flash = clamp(bump(t, T.casinos - 0.05, 0.7) * 1.2);
    ctx.save(); ctx.globalAlpha *= 1 - 0.6 * win(t, T.years - 0.1, T.total + 0.1, 0.2, 0.3); strip(ctx, t, flash); ctx.restore();
    // gambling, crossed out
    const dK = pop(t, T.gambling - 0.05, 0.3) * clamp((T.years + 0.2 - t) / 0.25);
    if (dK > 0) {
      die(ctx, 455, 640, 1.35 * dK, -0.25, 6); die(ctx, 635, 660, 1.35 * dK, 0.2, 5);
      const xK = clamp((t - T.gambling - 0.2) / 0.25) * clamp(dK);
      if (xK > 0) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(350, 545); ctx.lineTo(350 + 390 * xK, 545 + 220 * xK); ctx.stroke(); ctx.restore(); }
    }
    // 27 years of calendar pages
    const yA = win(t, T.years - 0.05, T.total + 0.05, 0.15, 0.3);
    if (yA > 0) {
      ctx.save(); ctx.globalAlpha *= yA;
      for (let i = 0; i < 27; i++) {
        const c = i % 9, r = Math.floor(i / 9), k = pop(t, T.n27 - 0.15 + i * ((T.row - T.n27) / 27), 0.2);
        calendarPage(ctx, 540 + (c - 4) * 104, 560 + r * 96, 1.2 * k, clamp(bump(t, T.row, 0.8) * 1.3) * (i === 26 ? 1 : 0.6) + (i === 26 && t > T.row - 0.1 ? 0.4 : 0));
      }
      ctx.restore();
    }
    // money raining into the casinos
    const rain = win(t, T.n21 - 0.2, T.cut + 0.4, 0.2, 0.4);
    if (rain > 0) {
      for (let i = 0; i < 26; i++) {
        const ph = ((t - T.n21) * 0.9 + i * 0.137) % 1, x = 60 + ((i * 211) % 960), y = 420 + ph * 760;
        ctx.save(); ctx.globalAlpha = rain * clamp((1 - ph) * 4); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3 + i) * 0.6);
        rrect(ctx, -34, -16, 68, 32, 5); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      }
    }
    // the year's takings
    const nK = pop(t, T.n21 - 0.05, 0.32);
    if (nK > 0) {
      text(ctx, "$21 BILLION", 540, 640, { font: FONT, size: 132 * (0.7 + 0.3 * nK) * (1 + 0.08 * bump(t, T.billion, 0.4)), fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(nK) });
    }
  }

  function stageBill(ctx, t, opt = {}) {
    const sp = spreadK(t);
    bill(ctx, t, sp);
    sliceContents(ctx, t, sp);
    // one label at a time, centred over its slice
    const gap = 18 * sp, labels = [
      ["HOTEL ROOMS", 0, T.hotel - 0.05, T.food - 0.1, CHIP.paper],
      ["RESTAURANTS + BARS", 1, T.food - 0.02, T.rest - 0.1, CHIP.paper],
      ["SHOWS + SHOPS", 2, T.shows - 0.05, T.setup - 0.1, CHIP.paper],
      ["TABLES + SLOTS", 3, T.tables - 0.05, T.reveal - 0.1, CHIP.gold],
    ];
    if (opt.labels !== false) labels.forEach(([s, i, t0, t1, st]) => {
      const k = pop(t, t0, 0.28) * clamp((t1 - t) / 0.2);
      if (k <= 0) return;
      const size = 50, half = (measure(ctx, s, FONT, size, 1) + size * 0.9) / 2;
      const x = clamp(sliceMid(i) + gap * (i - 1.5), 60 + half, W - 60 - half);
      chip(ctx, s, x, 600, k, { size, ...st });
    });
    slotMachine(ctx, sliceMid(3) + gap * 1.5, 1225, 0.62 * pop(t, T.slot - 0.03, 0.3) * clamp((T.reveal - t) / 0.2));
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.8 * bump(t, T.n21, 0.35) + 0.9 * bump(t, T.n26, 0.35), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.02 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.money) + bump(t, T.gambling) + bump(t, T.n27) + bump(t, T.n21, 0.5) + bump(t, T.cutw) + bump(t, T.third) + bump(t, T.quarter) + bump(t, T.left));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    const b = toBill(t);
    if (b < 1) { // the Strip; slow push up the road, then fly into one of the dollars
      ctx.save(); ctx.globalAlpha *= 1 - clamp(b / 0.7);
      const push = 1 + 0.06 * tw(t, 0, T.cut, ease.easeLinear) + 0.8 * b * b;
      ctx.translate(540, 900); ctx.scale(push, push); ctx.translate(-540, -900);
      stageStrip(ctx, t); ctx.restore();
    }
    if (b > 0) {
      ctx.save(); ctx.globalAlpha *= clamp((b - 0.1) / 0.5);
      const fly = lerp(0.18, 1, ease.easeBackOut.overshoot(1.4)(b)), rot = lerp(-0.6, 0, b);
      const p = punch(t), pz = lerp(1, 1.32, p), px = lerp(540, sliceMid(3) + 27, p);
      ctx.translate(540, lerp(560, BILL.cy, b)); ctx.rotate(rot); ctx.scale(fly * pz, fly * pz); ctx.translate(-px, -BILL.cy);
      stageBill(ctx, t, opt); ctx.restore();
    }
    if (opt.headline !== false) headline(ctx, "MOST VEGAS MONEY", "ISN'T GAMBLING", 1, { k2: 1 + 0.08 * bump(t, T.gambling) });
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.money - 0.05, type: "pop" }, { t: T.gambling - 0.05, type: "thud" }, { t: T.gambling + 0.2, type: "swish" },
    { t: T.n27 - 0.15, type: "rise", dur: Math.max(0.4, T.row - T.n27) }, { t: T.row - 0.05, type: "ding" },
    { t: T.casinos - 0.05, type: "pop" }, { t: T.n21 - 0.05, type: "ding" }, { t: T.n21, type: "rise", dur: 0.8 },
    { t: T.cut - 0.1, type: "whoosh", dur: 0.6 }, { t: T.cutw - 0.03, type: "swish" }, { t: T.rooms - 0.1, type: "whoosh", dur: 0.4 },
    { t: T.roomsW - 0.05, type: "pop" }, { t: T.third - 0.05, type: "thud" }, { t: T.food - 0.05, type: "pop" }, { t: T.quarter - 0.05, type: "thud" },
    { t: T.shows - 0.05, type: "pop" }, { t: T.shops - 0.05, type: "pop" }, { t: T.every - 0.05, type: "swish" },
    { t: T.tables - 0.05, type: "pop" }, { t: T.slot - 0.03, type: "beep" }, { t: T.left - 0.1, type: "rise", dur: Math.max(0.4, T.n26 - T.left) },
    { t: T.n26 - 0.05, type: "ding" }, { t: T.gamb2 - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
