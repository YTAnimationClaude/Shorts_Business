// Hasbro's toys aren't where Hasbro makes its money (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story in three pictures: a toy shelf (the brands), a column of the toy business's sales draining to its profit,
// then Hasbro's whole profit as one bar cut to scale, the big slice a "?" until the last line (a card).
// Figures (Hasbro fiscal 2025, adjusted operating profit; script.json "notes" and "sources"):
//   Consumer Products net revenues $2,437.6M; adjusted operating profit $113M -> 113 / 2437.6 = 4.64% (under 5 cents a dollar).
//   Company adjusted operating profit $1,140M; Wizards of the Coast and Digital Gaming $1,007M -> 1007 / 1140 = 88.3% ("almost 9 of 10").
//   Remainder 1140 - 1007 - 113 = $20M (Entertainment + Corporate and Other, derived): an unlabeled grey sliver.
//   Column: 560 px = $2,437.6M, so the profit is 560 * 0.04636 = 26.0 px. Bill: 900 px wide, profit 41.7 px.
//   Profit bar: 900 px = $1,140M -> toys 89.2 px, Wizards 795.0 px, rest 15.8 px.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const TOY_SALES = 2437.6, TOY_PROFIT = 113, TOTAL = 1140, WIZARDS = 1007;
const TOY_SHARE = TOY_PROFIT / TOY_SALES;            // 0.0464
const SEG = [TOY_PROFIT / TOTAL, WIZARDS / TOTAL, (TOTAL - WIZARDS - TOY_PROFIT) / TOTAL]; // .0991, .8833, .0175

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    toys: wt("hook", /toys/), arent: wt("hook", /aren/), money: wt("hook", /money/),
    aisle: B.aisle.start, mono: wt("aisle", /Monopoly/), nerf: wt("aisle", /Nerf/), doh: wt("aisle", /Play/), trans: wt("aisle", /Transformers/), aisleW: wt("aisle", /aisle/),
    sales: B.sales.start, sold: wt("sales", /sold/), n24: wt("sales", /2\.4/), billion1: wt("sales", /billion/),
    kept: B.kept.start, costs: wt("kept", /costs/), write: wt("kept", /write/), n113: wt("kept", /113/), profit1: wt("kept", /profit/),
    cents: B.cents.start, n5: wt("cents", /^5/), dollar1: wt("cents", /dollar/),
    total: B.total.start, whole: wt("total", /whole/), made: wt("total", /made/), n114: wt("total", /1\.14/), billion2: wt("total", /billion/),
    else: B.else.start, n9: wt("else", /^9/), came: wt("else", /came/), elseW: wt("else", /else/), isnt: wt("else", /isn/), toy: wt("else", /toy/),
    reveal: B.reveal.start, billion3: wt("reveal", /billion/), company: wt("reveal", /company/), card: wt("reveal", /card/), magic: wt("reveal", /Magic/), gath: wt("reveal", /Gathering/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const FLOOR = 1325; // Buck's lane, under every picture and above the captions
  const fitText = (ctx, s, x, y, size, maxW, o) => text(ctx, s, x, y, { font: FONT, size: Math.min(size, size * maxW / measure(ctx, s, FONT, size)), ...o });

  // ---------- toys (generic shapes, no logos) ----------
  function shadowed(ctx, fn) { ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 9; fn(); ctx.restore(); }
  function boardGame(ctx) { // a board-game box with a property-style grid and a die
    shadowed(ctx, () => { rrect(ctx, -140, -95, 280, 190, 14); ctx.fillStyle = C.paper; ctx.fill(); });
    rrect(ctx, -140, -95, 280, 190, 14); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -140, -95, 280, 190, 14); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-140, -95, 280, 52); ctx.restore();
    const cols = [C.green, C.gold, C.red, C.green, C.gold];
    for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-112 + i * 46, -26, 38, 26); ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-112 + i * 46, 10, 38, 50); }
    ctx.save(); ctx.translate(98, -112); ctx.rotate(0.3); rrect(ctx, -26, -26, 52, 52, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    [[-11, -11], [0, 0], [11, 11]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); }); ctx.restore();
  }
  function blaster(ctx) { // a foam-dart blaster
    shadowed(ctx, () => {
      rrect(ctx, -150, -60, 270, 82, 30); ctx.fillStyle = C.gold; ctx.fill();
      rrect(ctx, -70, 0, 64, 110, 18); ctx.fill();
    });
    rrect(ctx, -150, -60, 270, 82, 30); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -70, 0, 64, 110, 18); ctx.stroke();
    rrect(ctx, 110, -46, 50, 54, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-40, -20, 26, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    // a dart in flight
    rrect(ctx, 175, -34, 60, 22, 11); ctx.fillStyle = C.green; ctx.fill(); ctx.stroke();
    rrect(ctx, 225, -36, 22, 26, 8); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  }
  function doughTub(ctx) { // a tub of modeling dough with a lid
    shadowed(ctx, () => { ctx.beginPath(); ctx.moveTo(-95, -60); ctx.lineTo(95, -60); ctx.lineTo(80, 100); ctx.lineTo(-80, 100); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); });
    ctx.beginPath(); ctx.moveTo(-95, -60); ctx.lineTo(95, -60); ctx.lineTo(80, 100); ctx.lineTo(-80, 100); ctx.closePath(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -110, -96, 220, 44, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 22, 44, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-8, 18, 20, 0, 7); ctx.fillStyle = C.green; ctx.fill(); // a blob of dough
  }
  function robot(ctx) { // a toy robot
    shadowed(ctx, () => { rrect(ctx, -70, -40, 140, 120, 16); ctx.fillStyle = C.paper; ctx.fill(); rrect(ctx, -54, -122, 108, 76, 14); ctx.fill(); });
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink;
    rrect(ctx, -70, -40, 140, 120, 16); ctx.stroke(); rrect(ctx, -54, -122, 108, 76, 14); ctx.stroke();
    rrect(ctx, -36, -100, 72, 28, 10); ctx.fillStyle = C.ink; ctx.fill();
    [-16, 16].forEach((x) => { ctx.beginPath(); ctx.arc(x, -86, 8, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); });
    rrect(ctx, -44, -16, 88, 50, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    [[-108, -30], [70, -30]].forEach(([x, y]) => { rrect(ctx, x, y, 38, 96, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke(); });
    [[-56, 80], [16, 80]].forEach(([x, y]) => { rrect(ctx, x, y, 40, 58, 10); ctx.fillStyle = "#9DB7AA"; ctx.fill(); ctx.stroke(); });
  }
  const TOYS = [ // x, y, draw, named at
    [300, 760, boardGame, "mono"], [770, 770, blaster, "nerf"], [300, 1085, doughTub, "doh"], [770, 1075, robot, "trans"],
  ];
  /** One shelf unit with the four toys. hi = the toy being named (index) and its strength. */
  function shelfUnit(ctx, t, ox, live) {
    ctx.save(); ctx.translate(ox, 0);
    shadowed(ctx, () => { rrect(ctx, 70, 560, 940, 700, 24); ctx.fillStyle = "#0B241C"; ctx.fill(); });
    rrect(ctx, 70, 560, 940, 700, 24); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(244,238,220,.25)"; ctx.stroke();
    [895, 1205].forEach((y) => { rrect(ctx, 60, y, 960, 30, 8); ctx.fillStyle = "#6B4A2B"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); });
    TOYS.forEach(([x, y, fn, key], i) => {
      const named = live ? bump(t, T[key] - 0.05, 0.6) : 0, held = live ? win(t, T[key] - 0.05, (TOYS[i + 1] ? T[TOYS[i + 1][3]] : T.aisleW) - 0.05, 0.15, 0.2) : 0;
      const s = 0.95 * (1 + 0.28 * named + 0.08 * held), wob = Math.sin(t * 2.2 + i * 1.7) * 0.03;
      ctx.save(); ctx.translate(x, y - 22 * named); ctx.rotate(wob); ctx.scale(s, s);
      if (held > 0) { ctx.save(); ctx.globalAlpha = 0.45 * held; ctx.beginPath(); ctx.arc(0, 0, 175, 0, 7); const g = ctx.createRadialGradient(0, 0, 20, 0, 0, 175); g.addColorStop(0, "rgba(255,197,61,.9)"); g.addColorStop(1, "rgba(255,197,61,0)"); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
      fn(ctx); ctx.restore();
    });
    ctx.restore();
  }
  function coin(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.15, Math.abs(Math.cos(rot))), 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", 0, 2, { font: FONT, size: r * 1.1, fill: C.ink }); ctx.restore();
  }

  // ---------- the column of toy sales ----------
  const COL = { x: 390, w: 300, base: 1230, h: 560 };
  function column(ctx, t) {
    const grow = tw(t, T.n24 - 0.15, T.n24 + 0.55, ease.easeCubicOut), h = COL.h * grow;
    if (h <= 1) return;
    const drain = tw(t, T.costs - 0.05, T.n113 - 0.1), goldH = COL.h * TOY_SHARE;
    const top = COL.base - h;
    shadowed(ctx, () => { rrect(ctx, COL.x, top, COL.w, h, 10); ctx.fillStyle = "#1F8A57"; ctx.fill(); });
    ctx.save(); rrect(ctx, COL.x, top, COL.w, h, 10); ctx.clip();
    for (let y = COL.base - 24; y > top - 24; y -= 24) { ctx.fillStyle = (Math.round(y / 24) % 2) ? C.green : "#24C47A"; ctx.fillRect(COL.x, y, COL.w, 22); }
    // costs: everything above the profit drains to grey, from the top down
    const greyH = (COL.h - goldH) * drain;
    if (greyH > 0) { ctx.fillStyle = "#24332D"; ctx.fillRect(COL.x, top, COL.w, Math.min(greyH, h)); ctx.fillStyle = "rgba(255,81,72,.18)"; ctx.fillRect(COL.x, top, COL.w, Math.min(greyH, h)); }
    // the profit: the bottom 4.6%, gold
    const gK = clamp((t - T.n113 + 0.1) / 0.3);
    if (gK > 0) { ctx.fillStyle = C.gold; ctx.globalAlpha = gK; ctx.fillRect(COL.x, COL.base - goldH, COL.w, goldH); ctx.globalAlpha = 1; }
    ctx.restore();
    rrect(ctx, COL.x, top, COL.w, h, 10); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (gK > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(COL.x - 8, COL.base - goldH - 6, COL.w + 16, goldH + 12); ctx.restore(); }
  }

  // ---------- one dollar, the toy business's slice in gold ----------
  const BILL = { cx: 540, cy: 920, w: 900, h: 380 };
  function dollar(ctx, t) {
    const x0 = BILL.cx - BILL.w / 2, y0 = BILL.cy - BILL.h / 2, gw = BILL.w * TOY_SHARE;
    shadowed(ctx, () => { rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.fillStyle = "#CFE3C8"; ctx.fill(); });
    rrect(ctx, x0 + 22, y0 + 22, BILL.w - 44, BILL.h - 44, 16); ctx.lineWidth = 7; ctx.strokeStyle = "#2F6B4F"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(BILL.cx, BILL.cy, 110, 140, 0, 0, 7); ctx.lineWidth = 8; ctx.stroke();
    [[x0 + 80, y0 + 80], [x0 + BILL.w - 80, y0 + 80], [x0 + 80, y0 + BILL.h - 80], [x0 + BILL.w - 80, y0 + BILL.h - 80]].forEach(([cx, cy]) => text(ctx, "1", cx, cy, { font: FONT, size: 78, fill: "#2F6B4F" }));
    // costs: the rest of the dollar greys out, the slice that stays is gold
    const k = tw(t, T.n5 - 0.2, T.n5 + 0.25);
    ctx.save(); rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.clip();
    ctx.globalAlpha = 0.8 * k; ctx.fillStyle = "#24332D"; ctx.fillRect(x0 + gw, y0, BILL.w - gw, BILL.h);
    ctx.globalAlpha = k; ctx.fillStyle = C.gold; ctx.fillRect(x0, y0, gw, BILL.h); ctx.restore();
    rrect(ctx, x0, y0, BILL.w, BILL.h, 24); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.shadowColor = C.gold; ctx.shadowBlur = 36 * (0.6 + 0.4 * Math.sin(t * 6)); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(x0 - 6, y0 - 8, gw + 12, BILL.h + 16); ctx.restore(); }
  }

  // ---------- Hasbro's whole profit, cut to scale ----------
  const BAR = { x: 90, w: 900, cy: 1010, h: 270 };
  const segX = [BAR.x, BAR.x + BAR.w * SEG[0], BAR.x + BAR.w * (SEG[0] + SEG[1])];
  const segW = SEG.map((s) => BAR.w * s);
  const bigMid = segX[1] + segW[1] / 2;
  function card(ctx, t, k, flip) { // a generic fantasy trading card, no real card art
    if (k <= 0) return;
    const w = 270, h = 378;
    ctx.save(); ctx.scale(Math.max(0.04, flip), 1);
    ctx.save(); ctx.globalAlpha = 0.6 * k; ctx.shadowColor = C.gold; ctx.shadowBlur = 70; rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
    shadowed(ctx, () => { rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = C.ink; ctx.fill(); });
    rrect(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 12); ctx.fillStyle = "#6B4A2B"; ctx.fill();
    // title bar
    rrect(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, 58, 10); ctx.fillStyle = C.paper; ctx.fill();
    // art window
    ctx.save(); rrect(ctx, -w / 2 + 26, -h / 2 + 90, w - 52, 150, 8); ctx.clip();
    const g = ctx.createRadialGradient(0, -h / 2 + 165, 10, 0, -h / 2 + 165, 150); g.addColorStop(0, C.gold); g.addColorStop(0.5, "#1F8A57"); g.addColorStop(1, "#0B241C");
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2 + 90, w, 150);
    ctx.translate(0, -h / 2 + 168); ctx.rotate(t * 0.8); ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 22 : 52; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
    // text box
    rrect(ctx, -w / 2 + 22, -h / 2 + 252, w - 44, 102, 10); ctx.fillStyle = C.paper; ctx.fill();
    ctx.fillStyle = "rgba(3,16,11,.3)"; [276, 300, 324].forEach((y, i) => ctx.fillRect(-w / 2 + 40, -h / 2 + y, w - 80 - i * 40, 10));
    ctx.restore();
  }
  function profitBar(ctx, t) {
    const a = pop(t, T.made - 0.1, 0.35), grow = tw(t, T.n114 - 0.1, T.n114 + 0.5, ease.easeCubicOut);
    if (a <= 0) return;
    const y0 = BAR.cy - BAR.h / 2, wNow = segW[0] + (BAR.w - segW[0]) * grow;
    const q = clamp((t - T.n9 + 0.1) / 0.3), toyDim = tw(t, T.isnt - 0.1, T.isnt + 0.3);
    ctx.save(); ctx.translate(BAR.x, BAR.cy); ctx.scale(1, clamp(a)); ctx.translate(-BAR.x, -BAR.cy);
    shadowed(ctx, () => { rrect(ctx, BAR.x, y0, wNow, BAR.h, 18); ctx.fillStyle = "#1F8A57"; ctx.fill(); });
    ctx.save(); rrect(ctx, BAR.x, y0, wNow, BAR.h, 18); ctx.clip();
    for (let x = BAR.x; x < BAR.x + wNow; x += 26) { ctx.fillStyle = (Math.round(x / 26) % 2) ? C.green : "#24C47A"; ctx.fillRect(x, y0, 24, BAR.h); }
    // the toys' slice: gold, as on the dollar
    ctx.fillStyle = C.gold; ctx.fillRect(segX[0], y0, segW[0], BAR.h);
    if (toyDim > 0) { ctx.fillStyle = `rgba(36,51,45,${0.75 * toyDim})`; ctx.fillRect(segX[0], y0, segW[0], BAR.h); }
    // the rest (Entertainment + corporate, $20M): grey
    if (grow > 0.98) { ctx.fillStyle = "#3A4A43"; ctx.fillRect(segX[2], y0, segW[2] + 2, BAR.h); }
    // the big slice turns gold on "nine of every ten"
    if (q > 0) { ctx.globalAlpha = q; ctx.fillStyle = C.gold; ctx.fillRect(segX[1], y0, segW[1], BAR.h); ctx.globalAlpha = 1; }
    ctx.restore();
    rrect(ctx, BAR.x, y0, wNow, BAR.h, 18); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (grow > 0.02) { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; [segX[1], segX[2]].forEach((x) => { if (x < BAR.x + wNow) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + BAR.h); ctx.stroke(); } }); }
    // a small robot in the toys' slice
    ctx.save(); ctx.translate(segX[0] + segW[0] / 2, BAR.cy + 6); ctx.scale(0.34, 0.34); ctx.globalAlpha = 1 - 0.6 * toyDim; robot(ctx); ctx.restore();
    ctx.restore();
    // inside the big slice: "?" until the last line, then the billion
    const ans = pop(t, T.billion3 - 0.06, 0.3);
    if (q > 0 && ans <= 0) {
      const s = 210 * (0.75 + 0.25 * pop(t, T.n9 - 0.05, 0.35)) * (1 + 0.14 * bump(t, T.elseW, 0.45) + 0.14 * bump(t, T.isnt, 0.45));
      text(ctx, "?", bigMid + Math.sin(t * 40) * 6 * bump(t, T.isnt, 0.5), BAR.cy + 8, { font: FONT, size: s, fill: C.ink, alpha: q });
    }
    if (ans > 0) {
      ctx.save(); ctx.translate(bigMid, BAR.cy + 4); ctx.scale(0.7 + 0.3 * ans, 0.7 + 0.3 * ans);
      fitText(ctx, "$1 BILLION", 0, 0, 150 * (1 + 0.06 * bump(t, T.company, 0.4)), segW[1] - 90, { fill: C.ink });
      ctx.restore();
    }
  }

  // ---------- timeline ----------
  const toColumn = (t) => tw(t, T.sold - 0.3, T.n24 - 0.05);       // shelf -> column
  const toBill = (t) => tw(t, T.cents - 0.15, T.n5 - 0.1);         // column -> one dollar
  const toBar = (t) => tw(t, T.whole - 0.15, T.made - 0.05);       // dollar -> profit bar

  function stageShelf(ctx, t) {
    const out = toColumn(t);
    if (out >= 1) return;
    // camera: settles on each toy as it is named, then pulls back on "aisle" to show more shelves
    const focus = [[0, 540, 920, 1], [T.mono - 0.2, 360, 800, 1.12], [T.nerf - 0.15, 720, 800, 1.12], [T.doh - 0.15, 360, 1060, 1.12], [T.trans - 0.15, 720, 1060, 1.12], [T.aisleW - 0.25, 540, 920, 0.62]];
    let f = focus[0];
    for (let i = 1; i < focus.length; i++) { const k = tw(t, focus[i][0], focus[i][0] + 0.35); if (k > 0) f = [0, lerp(f[1], focus[i][1], k), lerp(f[2], focus[i][2], k), lerp(f[3], focus[i][3], k)]; }
    const z = f[3] * (1 + 0.03 * tw(t, 0, T.mono, ease.easeLinear)) * (1 - 0.5 * out);
    ctx.save(); ctx.globalAlpha *= 1 - out;
    ctx.translate(540, 920); ctx.scale(z, z); ctx.translate(-f[1], -f[2]);
    const side = tw(t, T.aisleW - 0.3, T.aisleW + 0.2);
    if (side > 0) { ctx.save(); ctx.globalAlpha *= side; shelfUnit(ctx, t, -980, false); shelfUnit(ctx, t, 980, false); ctx.restore(); }
    shelfUnit(ctx, t, 0, true);
    ctx.restore();
    // the money leaves the toy shelf on "money"
    const fly = clamp((t - T.money + 0.05) / 0.9);
    if (fly > 0 && fly < 1) for (let i = 0; i < 9; i++) {
      const p = clamp(fly * 1.3 - i * 0.04), x = lerp(300 + (i % 3) * 220, 1200, p * p), y = lerp(700 + Math.floor(i / 3) * 170, 520 + i * 25, p) - 160 * Math.sin(p * Math.PI);
      if (p > 0 && p < 1) coin(ctx, x, y, 34, t * 9 + i);
    }
  }
  function stageColumn(ctx, t) {
    const a = toColumn(t) * (1 - toBill(t));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const zoom = 1 + 0.06 * bump(t, T.n113 - 0.05, 0.5); // a punch on the gold profit at the bottom
    ctx.translate(540, COL.base); ctx.scale(zoom, zoom); ctx.translate(-540, -COL.base);
    column(ctx, t);
    ctx.restore();
    // one number at a time, above the column
    const n1 = pop(t, T.n24 - 0.05, 0.32) * clamp((T.n113 - 0.1 - t) / 0.15);
    if (n1 > 0) fitText(ctx, "$2.4 BILLION", 540, 540, 128 * (0.7 + 0.3 * n1) * (1 + 0.07 * bump(t, T.billion1, 0.4)), 960, { fill: C.white, stroke: C.ink, sw: 18, alpha: clamp(n1) * a });
    const n2 = pop(t, T.n113 - 0.05, 0.32);
    if (n2 > 0) fitText(ctx, "$113 MILLION", 540, 540, 128 * (0.7 + 0.3 * n2) * (1 + 0.07 * bump(t, T.profit1, 0.4)), 960, { fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(n2) * a });
  }
  function stageBill(ctx, t) {
    const a = toBill(t) * (1 - toBar(t));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const s = lerp(0.4, 1, ease.easeBackOut.overshoot(1.3)(toBill(t))) * (1 + 0.04 * bump(t, T.dollar1, 0.4));
    ctx.translate(BILL.cx, BILL.cy); ctx.rotate(lerp(-Math.PI / 2, 0, toBill(t))); ctx.scale(s, s); ctx.translate(-BILL.cx, -BILL.cy);
    dollar(ctx, t);
    ctx.restore();
    const n = pop(t, T.n5 - 0.05, 0.32);
    if (n > 0) fitText(ctx, "UNDER 5¢", 540, 560, 140 * (0.7 + 0.3 * n), 960, { fill: C.gold, stroke: C.ink, sw: 18, alpha: clamp(n) * a });
  }
  function stageBar(ctx, t, opt = {}) {
    const a = toBar(t);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const p = tw(t, T.reveal - 0.1, T.billion3 + 0.2);
    const z = 1 + 0.02 * p;
    ctx.translate(540, BAR.cy); ctx.scale(z, z); ctx.translate(-540, -BAR.cy);
    profitBar(ctx, t);
    ctx.restore();
    // the number above the bar, until the reveal; then the card rises out of the big slice
    const n = opt.numbers === false ? 0 : pop(t, T.n114 - 0.05, 0.32) * clamp((T.billion3 - 0.05 - t) / 0.2);
    if (n > 0) fitText(ctx, "$1.14 BILLION", 540, 640, 128 * (0.7 + 0.3 * n) * (1 + 0.07 * bump(t, T.billion2, 0.4)), 960, { fill: C.white, stroke: C.ink, sw: 18, alpha: clamp(n) });
    const ck = clamp((t - T.card + 0.08) / 0.45);
    if (ck > 0) {
      const e = ease.easeBackOut.overshoot(1.2)(ck), y = lerp(BAR.cy, 688, e), sc = lerp(0.35, 1.0, e) * (1 + 0.05 * bump(t, T.magic, 0.4) + 0.04 * bump(t, T.gath, 0.4));
      ctx.save(); ctx.translate(bigMid, y); ctx.rotate(lerp(0.4, -0.04, e) + 0.02 * Math.sin(t * 3)); ctx.scale(sc, sc);
      card(ctx, t, ck, clamp(e));
      // the name on the card's title bar, centred in it
      const nk = pop(t, T.magic - 0.05, 0.28);
      if (nk > 0) { ctx.save(); ctx.translate(0, -378 / 2 + 51); ctx.scale(nk, nk); fitText(ctx, "MAGIC", 0, 2, 48, 200, { fill: C.ink }); ctx.restore(); }
      ctx.restore();
    }
  }

  function buck(ctx, t) {
    // stops: [time he arrives, x, look]; he runs between them, hops on the beats' key words
    const stops = [
      [0, 70], [T.money, 330], [T.mono + 0.1, 300], [T.nerf + 0.1, 760], [T.doh + 0.1, 300], [T.trans + 0.1, 760], [T.aisleW + 0.2, 540],
      [T.n24 + 0.2, 820], [T.n113 + 0.1, 760], [T.n5 + 0.1, 170], [T.made + 0.1, 130], [T.elseW + 0.05, bigMid - 40], [T.card + 0.1, 900],
    ];
    let k = 0; for (let i = 1; i < stops.length; i++) if (t > stops[i][0] - 0.5) k = i;
    const [t1, x1] = stops[k], x0 = stops[Math.max(0, k - 1)][1];
    const m = k === 0 ? 1 : (k === 1 ? tw(t, 0.3, t1, ease.easeLinear) : tw(t, t1 - 0.5, t1));
    const x = lerp(x0, x1, m), run = k > 0 && m > 0.02 && m < 0.98, flip = run && x1 < x0;
    const hop = 55 * (bump(t, T.money, 0.45) + bump(t, T.n24, 0.45) + bump(t, T.n113, 0.45) + bump(t, T.n5, 0.45) + bump(t, T.n114, 0.45) + bump(t, T.n9, 0.45) + bump(t, T.billion3, 0.45) + bump(t, T.magic, 0.45));
    const look = t > T.card ? [-0.5, -0.9] : t > T.n5 - 0.3 && t < T.total ? [-0.6, -0.8] : [0.4, -0.7];
    drawBuck(ctx, x, FLOOR - hop, { s: 0.3, t, run, look, flip, streaks: run && k >= 7 });
  }

  function draw(ctx, t, opt = {}) {
    const shake = 0.7 * bump(t, T.n24, 0.35) + 0.8 * bump(t, T.n113, 0.35) + 0.7 * bump(t, T.n114, 0.35) + 0.9 * bump(t, T.billion3, 0.35) + 0.8 * bump(t, T.magic, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.04 * (bump(t, T.toys) + bump(t, T.money) + bump(t, T.aisleW) + bump(t, T.n5) + bump(t, T.n9) + bump(t, T.isnt));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    stageShelf(ctx, t);
    stageColumn(ctx, t);
    stageBill(ctx, t);
    stageBar(ctx, t, opt);
    if (opt.headline !== false) headline(ctx, "HASBRO'S MONEY", "ISN'T IN TOYS", 1, { k2: 1 + 0.08 * bump(t, T.arent) });
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.arent - 0.05, type: "thud" }, { t: T.money - 0.05, type: "swish" },
    { t: T.mono - 0.05, type: "pop" }, { t: T.nerf - 0.05, type: "pop" }, { t: T.doh - 0.05, type: "pop" }, { t: T.trans - 0.05, type: "pop" },
    { t: T.aisleW - 0.25, type: "whoosh", dur: 0.4 },
    { t: T.sold - 0.3, type: "whoosh", dur: 0.5 }, { t: T.n24 - 0.15, type: "rise", dur: 0.7 }, { t: T.n24 - 0.05, type: "thud" },
    { t: T.costs - 0.05, type: "burn", dur: Math.max(0.6, T.n113 - T.costs - 0.1) }, { t: T.n113 - 0.05, type: "thud" },
    { t: T.cents - 0.15, type: "swish" }, { t: T.n5 - 0.05, type: "pop" },
    { t: T.whole - 0.15, type: "whoosh", dur: 0.4 }, { t: T.made - 0.1, type: "pop" }, { t: T.n114 - 0.1, type: "rise", dur: 0.6 }, { t: T.n114 - 0.05, type: "thud" },
    { t: T.n9 - 0.05, type: "pop" }, { t: T.elseW - 0.4, type: "swish" }, { t: T.isnt - 0.05, type: "thud" },
    { t: T.billion3 - 0.06, type: "thud" }, { t: T.card - 0.1, type: "rise", dur: Math.max(0.4, T.magic - T.card) }, { t: T.magic - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
