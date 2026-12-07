// A single $20 coin sold for $18.9 million at auction (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: the coin on an auction pedestal, a gavel slams on "$18.9 million", the plaque under it shows "?" ->
// "1933", it flips to its eagle side, it shrinks to true size beside a $20 bill ->
// the bill becomes a stack of $20 bills 940,000 high that runs out of the frame, Buck riding its top ->
// coins rain into a heap (445,000) -> a steel shutter slams down, a red padlock ->
// the heap glows and melts into bars, a few coins are left -> they roll away and get padlocked one by one ->
// "this one" is padlocked too -> the lock snaps open, the coin flies back to the pedestal, the plaque reads ONLY ONE / LEGAL TO OWN.
// Numbers (script.json "sources"):
//   $18,872,250 / $20 = 943,612.5 -> "about 940,000 times its face value".
//   True size, coin vs bill: a double eagle is 34 mm (1.34 in) across; a $20 bill is 6.14 x 2.61 in.
//   At S = 110 px per inch: coin radius 1.34 / 2 x 110 = 73.7 px; bill 675 x 287 px.
//   The stack: a bill is 0.0043 in thick; 943,612 bills = 4,058 in = 338 ft. At the same 110 px per inch that is 446,000 px,
//   so its top never comes back into the frame; the paper straps are drawn every 100 bills (0.43 in = 47 px), to scale.
//   445,500 double eagles dated 1933 were struck ("about 445,000"); the heap is a picture of many coins, not a measured quantity.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const S = 110;                                   // px per inch for the true-size beat
const R_TRUE = (1.34 / 2) * S;                   // 73.7 px
const BILL_W = 6.14 * S, BILL_H = 2.61 * S;      // 675 x 287 px
const STRAP = 100 * 0.0043 * S;                  // 47.3 px per 100 bills
const GOLD_HI = "#FFE08A", GOLD_LO = "#C98A12", GOLD_DK = "#9A6408";
const HOME = { x: 540, y: 870, r: 170 };         // the coin on the pedestal; its bottom sits on the cushion at y 1040
const FLOOR = 1300;                              // floor line for the stack
const HEAP = { x: 600, y: 1335, w: 400, h: 330 }; // the heap of 1933 coins
const FEW = [[170, 905], [355, 875], [540, 905], [725, 875], [910, 905]]; // the few that slipped out; ours is index 2
const LOCK_ORDER = [0, 4, 1, 3];                 // the four others get locked in this order

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    coin: wt("hook", /coin/), sold: wt("hook", /sold/), n189: wt("hook", /18\.9/), million: wt("hook", /million/),
    what: B.what.start, n1933: wt("what", /1933/), double: wt("what", /Double/), eagle: wt("what", /Eagle/), gold: wt("what", /gold/), mint: wt("what", /Mint/), spend: wt("what", /spend/), n20: wt("what", /\$20/), bill: wt("what", /bill/),
    times: B.times.start, price: wt("times", /price/), n940: wt("times", /940/), timesW: wt("times", /^times/), face: wt("times", /face/), value: wt("times", /value/),
    struck: B.struck.start, struckW: wt("struck", /struck/), n445: wt("struck", /445/), them: wt("struck", /them/),
    stopped: B.stopped.start, stoppedW: wt("stopped", /stopped/), coins: wt("stopped", /coins/), notW: wt("stopped", /not/), one: wt("stopped", /^one/), released: wt("stopped", /released/),
    melted: B.melted.start, meltedW: wt("melted", /melted/), almost: wt("melted", /almost/), all: wt("melted", /all/), down: wt("melted", /down/),
    seized: B.seized.start, few: wt("seized", /few/), slipped: wt("seized", /slipped/), anyway: wt("seized", /anyway/), secret: wt("seized", /Secret/), seizedW: wt("seized", /seized/), every: wt("seized", /every/), one2: wt("seized", /one/), it: wt("seized", /^it$/), find: wt("seized", /find/),
    thisB: B.this.start, seized2: wt("this", /seized/), too: wt("this", /too/),
    reveal: B.reveal.start, deal: wt("reveal", /deal/), gov: wt("reveal", /government/), made: wt("reveal", /made/), only: wt("reveal", /only/), legally: wt("reveal", /legally/), own: wt("reveal", /own/),
  };
  const LOCK_T = [T.seizedW, T.every, T.one2, T.it];
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- art ----------
  function eagle(ctx, r) { // a plain heraldic eagle, wings spread (generic drawing)
    const u = r;
    ctx.save(); ctx.fillStyle = GOLD_DK; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.035); ctx.lineJoin = "round";
    [1, -1].forEach((m) => {
      ctx.beginPath();
      [[0.1, -0.12], [0.66, -0.5], [0.72, -0.34], [0.62, -0.3], [0.7, -0.17], [0.58, -0.14], [0.63, 0.0], [0.5, 0.0], [0.12, 0.16]].forEach(([x, y], i) => (i ? ctx.lineTo(m * x * u, y * u) : ctx.moveTo(m * x * u, y * u)));
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.ellipse(0, 0.04 * u, 0.15 * u, 0.3 * u, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.13 * u, 0.28 * u); ctx.lineTo(0, 0.56 * u); ctx.lineTo(0.13 * u, 0.28 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.34 * u, 0.11 * u, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.08 * u, -0.36 * u); ctx.lineTo(0.2 * u, -0.31 * u); ctx.lineTo(0.08 * u, -0.28 * u); ctx.closePath(); ctx.fillStyle = GOLD_HI; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** The coin. flip: horizontal scale -1..1 (negative shows the eagle side). */
  function coin(ctx, x, y, r, { flip = 1, glint = -1, glow = 0, glowColor = C.gold, rot = 0, heat = 0 } = {}) {
    if (r <= 0.5) return;
    const sx = Math.max(0.05, Math.abs(flip)), eagleSide = flip < 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (glow > 0) { ctx.save(); ctx.shadowColor = glowColor; ctx.shadowBlur = 70 * glow; ctx.beginPath(); ctx.ellipse(0, 0, r * sx, r, 0, 0, 7); ctx.fillStyle = glowColor; ctx.globalAlpha *= 0.9; ctx.fill(); ctx.restore(); }
    ctx.scale(sx, 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = GOLD_LO; ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.05) / sx; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = GOLD_HI;
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, r * 0.028, 0, 7); ctx.fill(); }
    const g = ctx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, GOLD_HI); g.addColorStop(0.5, C.gold); g.addColorStop(1, GOLD_LO);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(2, r * 0.02) / sx; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    if (eagleSide) eagle(ctx, r * 0.82);
    else text(ctx, "$20", 0, r * 0.04, { font: FONT, size: r * 0.62, fill: GOLD_DK, stroke: C.ink, sw: Math.max(2, r * 0.03) });
    if (heat > 0) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = `rgba(255,110,30,${0.6 * heat})`; ctx.fill(); }
    if (glint >= 0 && glint <= 1) {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.98, 0, 7); ctx.clip();
      const gx = lerp(-r * 1.8, r * 1.8, glint);
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.moveTo(gx - r * 0.12, -r); ctx.lineTo(gx + r * 0.12, -r); ctx.lineTo(gx - r * 0.3, r); ctx.lineTo(gx - r * 0.54, r); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  /** Red padlock centred on (x, y); open 0..1 lifts the shackle. */
  function padlock(ctx, x, y, s, { open = 0, color = C.red } = {}) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    const lift = 34 * open;
    ctx.save(); ctx.translate(-30 * open, -lift); ctx.rotate(-0.5 * open);
    ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(-34, -48); ctx.arc(0, -48, 34, Math.PI, 0); ctx.lineTo(34, -10);
    ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = "#D8E0DC"; ctx.stroke();
    ctx.restore();
    rrect(ctx, -56, -18, 112, 92, 16); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 18, 11, 0, 7); ctx.moveTo(-6, 22); ctx.lineTo(-9, 48); ctx.lineTo(9, 48); ctx.lineTo(6, 22); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function bill(ctx, x, y, w, h) { // a generic $20 bill, true proportions
    ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 12); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 8); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.3, h * 0.36, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -h * 0.07, h * 0.1, 0, 7); ctx.moveTo(-h * 0.17, h * 0.26); ctx.quadraticCurveTo(0, h * 0.02, h * 0.17, h * 0.26); ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.fill();
    const cs = h * 0.27;
    [[-1, -1], [1, 1]].forEach(([mx, my]) => text(ctx, "20", mx * (w / 2 - cs * 0.95), my * (h / 2 - cs * 0.72), { font: FONT, size: cs, fill: C.ink }));
    ctx.restore();
  }
  function goldBar(ctx, x, y, w, h) {
    const inset = h * 0.38;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 2 - inset, y - h / 2); ctx.lineTo(x - w / 2 + inset, y - h / 2); ctx.closePath();
    const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, GOLD_HI); g.addColorStop(0.45, C.gold); g.addColorStop(1, GOLD_LO);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + inset + 10, y - h * 0.2); ctx.lineTo(x + w / 2 - inset - 10, y - h * 0.2); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
  }

  // ---------- camera: world point (fx, fy) at the screen centre, zoom z ----------
  const camKeys = [
    [0, [540, 960, 0.97]], [T.what, [540, 940, 1.02]], [T.n20 - 0.3, [540, 940, 1.02]], [T.bill + 0.2, [540, 960, 1.0]],
    [T.price, [540, 960, 1.0]], [T.n940, [540, 900, 0.95]], [T.value + 0.3, [540, -700, 0.95], ease.easeCubicIn],
    [T.struck - 0.02, [540, -700, 0.95]], [T.struck + 0.25, [570, 990, 1.0], ease.easeCubicOut],
    [T.stopped, [580, 990, 1.0]], [T.stoppedW + 0.3, [600, 980, 1.03]],
    [T.melted, [600, 1000, 1.03]], [T.down, [600, 1040, 1.06]],
    [T.seized, [540, 960, 1.0]], [T.find, [540, 960, 1.0]], [T.thisB + 0.3, [540, 930, 1.1]],
    [T.deal, [540, 940, 1.08]], [T.made, [540, 960, 1.0]], [D + 0.5, [540, 970, 1.04]],
  ];
  const cam = (t) => keys(t, camKeys);

  // ---------- the auction pedestal, its plaque and the spotlight (hook and reveal) ----------
  const pedA = (t) => (t < T.reveal ? 1 - tw(t, T.n20 - 0.2, T.bill + 0.1) : tw(t, T.deal + 0.1, T.made));
  function spotlight(ctx, t, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a * (0.85 + 0.15 * Math.sin(t * 2.2));
    const g = ctx.createLinearGradient(0, 430, 0, 1100); g.addColorStop(0, "rgba(255,240,200,.0)"); g.addColorStop(0.3, "rgba(255,240,200,.16)"); g.addColorStop(1, "rgba(255,240,200,.05)");
    ctx.beginPath(); ctx.moveTo(470, 430); ctx.lineTo(610, 430); ctx.lineTo(820, 1060); ctx.lineTo(260, 1060); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }
  function pedestal(ctx, t) {
    const a = pedA(t);
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    // column
    const gc = ctx.createLinearGradient(300, 0, 780, 0); gc.addColorStop(0, "#26332F"); gc.addColorStop(0.45, "#4C5E57"); gc.addColorStop(1, "#1B2522");
    rrect(ctx, 320, 1062, 440, 360, 10); ctx.fillStyle = gc; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, 296, 1396, 488, 36, 10); ctx.fillStyle = "#33433E"; ctx.fill(); ctx.stroke();
    // red velvet cushion
    ctx.beginPath(); ctx.moveTo(290, 1066); ctx.quadraticCurveTo(290, 1030, 330, 1030); ctx.lineTo(750, 1030); ctx.quadraticCurveTo(790, 1030, 790, 1066); ctx.lineTo(790, 1076); ctx.lineTo(290, 1076); ctx.closePath();
    const gv = ctx.createLinearGradient(0, 1030, 0, 1076); gv.addColorStop(0, "#E2453D"); gv.addColorStop(1, "#8E1F1A");
    ctx.fillStyle = gv; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // the plaque: "?" until "only", then ONLY ONE / LEGAL TO OWN
    const px = 540, py = 1232, pw = 420, ph = 200;
    const flipK = t < T.only - 0.12 ? 1 : t < T.only ? 1 - tw(t, T.only - 0.12, T.only) : tw(t, T.only, T.only + 0.14);
    const after = t >= T.only;
    ctx.save(); ctx.translate(px, py); ctx.scale(1, Math.max(0.02, flipK) * (1 + 0.08 * bump(t, T.only + 0.1, 0.4)));
    rrect(ctx, -pw / 2, -ph / 2, pw, ph, 18); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = after ? C.green : C.gold; ctx.stroke();
    if (!after) text(ctx, "?", 0, 6, { font: FONT, size: 130, fill: C.gold, stroke: C.ink, sw: 10 });
    else {
      const s1 = Math.min(78, 78 * 380 / measure(ctx, "ONLY ONE", FONT, 78));
      text(ctx, "ONLY ONE", 0, -38, { font: FONT, size: s1, fill: C.gold });
      const lk = pop(t, T.legally - 0.06, 0.3);
      if (lk > 0) { ctx.save(); ctx.translate(0, 46); ctx.scale(lk, lk); const s2 = Math.min(54, 54 * 390 / measure(ctx, "LEGAL TO OWN", FONT, 54)); text(ctx, "LEGAL TO OWN", 0, 0, { font: FONT, size: s2, fill: C.green }); ctx.restore(); }
    }
    ctx.restore();
    ctx.restore();
  }
  // the gavel: swings down onto the cushion on "$18.9", lifts, gone by "It's"
  function gavel(ctx, t) {
    const a = win(t, T.sold - 0.35, T.what + 0.1, 0.25, 0.3);
    if (a <= 0) return;
    const down = tw(t, T.n189 - 0.18, T.n189 + 0.02, ease.easeCubicIn) * (1 - tw(t, T.million + 0.1, T.million + 0.5));
    const ang = lerp(-2.0, -2.74, down); // pivot low right; head travels from up-right onto the cushion edge
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(1070, 1100); ctx.rotate(ang);
    rrect(ctx, 0, -14, 300, 28, 14); ctx.fillStyle = "#8A5A2B"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, 270, -70, 70, 140, 16); ctx.fillStyle = "#A86B33"; ctx.fill(); ctx.stroke();
    rrect(ctx, 262, -78, 86, 22, 8); ctx.fillStyle = GOLD_LO; ctx.fill(); ctx.stroke();
    rrect(ctx, 262, 56, 86, 22, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
    // impact ring on the cushion
    const ik = bump(t, T.n189 + 0.02, 0.45);
    if (ik > 0) { ctx.save(); ctx.globalAlpha *= ik; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(760, 1032, 60 + 120 * (1 - ik), 18 + 36 * (1 - ik), 0, 0, 7); ctx.stroke(); ctx.restore(); }
  }

  // ---------- the hero coin's path through the video ----------
  function heroState(t) {
    // returns {x, y, r, flip, rot, a}
    if (t < T.price) {
      const k = tw(t, T.n20 - 0.25, T.bill + 0.05, ease.easeCubicInOut);
      const flipPh = tw(t, T.double - 0.1, T.eagle + 0.1, ease.easeCubicInOut); // flips to the eagle side and stays there
      const flip = Math.cos(Math.PI * flipPh);
      return { x: lerp(HOME.x, 160, k), y: lerp(HOME.y, 830, k), r: lerp(HOME.r, R_TRUE, k), flip, rot: 0, a: 1 };
    }
    if (t < T.struck) { // drops to the floor beside the stack
      const k = tw(t, T.price, T.price + 0.4, ease.easeCubicIn);
      return { x: 160, y: lerp(830, FLOOR - R_TRUE, k), r: R_TRUE, flip: -1, rot: 0, a: 1 };
    }
    return null; // it hides in the heap until it slips out with the few
  }

  // ---------- "940,000 times its face value": the bill becomes a stack that leaves the frame ----------
  const stackH = (t) => keys(t, [[T.price + 0.15, 0], [T.n940, 1100, ease.easeCubicIn], [T.value + 0.3, 3800, ease.easeSinIn], [D, 3800]]);
  function billAndStack(ctx, t) {
    // the flat bill beside the coin ("just like a $20 bill")
    const bk = tw(t, T.n20 - 0.15, T.bill + 0.15, ease.easeCubicOut);
    const sA = 1 - tw(t, T.struck - 0.05, T.struck + 0.2);
    if (bk <= 0 || sA <= 0) return;
    ctx.save(); ctx.globalAlpha *= sA;
    const eqK = pop(t, T.n20 - 0.05, 0.3) * (1 - tw(t, T.price - 0.1, T.price + 0.15));
    if (eqK > 0) text(ctx, "=", 300, 826, { font: FONT, size: 120 * eqK, fill: C.white, stroke: C.ink, sw: 12 });
    const sq = tw(t, T.price, T.price + 0.4, ease.easeCubicIn); // the bill turns edge-on and lands on the floor
    if (sq < 1) {
      const x = lerp(1400, 690, bk), y = lerp(830, FLOOR - 4, sq), h = lerp(BILL_H, 8, sq);
      bill(ctx, x, y, BILL_W, h);
    }
    const hS = stackH(t);
    if (hS > 0) {
      const x0 = 690 - BILL_W / 2, top = FLOOR - hS;
      const g = ctx.createLinearGradient(x0, 0, x0 + BILL_W, 0); g.addColorStop(0, "#1E9F61"); g.addColorStop(0.5, C.green); g.addColorStop(1, "#17834F");
      ctx.fillStyle = g; ctx.fillRect(x0, top, BILL_W, hS);
      ctx.save(); ctx.beginPath(); ctx.rect(x0, top, BILL_W, hS); ctx.clip();
      ctx.strokeStyle = "rgba(3,16,11,.18)"; ctx.lineWidth = 2;
      for (let y = FLOOR - 12; y > top; y -= 12) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + BILL_W, y); ctx.stroke(); }
      ctx.fillStyle = C.paper; // paper straps every 100 bills, to scale
      for (let y = FLOOR - STRAP / 2; y > top - 20; y -= STRAP) ctx.fillRect(x0 + BILL_W / 2 - 60, y - 7, 120, 14);
      ctx.restore();
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(x0, top, BILL_W, hS);
    }
    ctx.restore();
  }
  function timesChip(ctx, t) { // screen space
    const a = win(t, T.n940 - 0.1, T.struck, 0.15, 0.2);
    if (a <= 0) return;
    const k = pop(t, T.n940 - 0.08, 0.32) * (1 + 0.08 * bump(t, T.timesW, 0.45));
    ctx.save(); ctx.globalAlpha *= a; chip(ctx, "940,000×", 540, 680, k, { size: 110, bg: C.ink, fg: C.gold, edge: C.gold }); ctx.restore();
  }

  // ---------- "struck about 445,000 of them": coins rain into a heap ----------
  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const heapH = (t) => {
    const up = tw(t, T.struck + 0.1, T.n445 + 0.4, ease.easeCubicOut);
    const melt = tw(t, T.meltedW + 0.05, T.down + 0.25, ease.easeCubicIn);
    return HEAP.h * up * (1 - melt);
  };
  const heatK = (t) => tw(t, T.melted - 0.1, T.meltedW + 0.25);
  function heap(ctx, t) {
    const h = heapH(t);
    if (h > 2) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(HEAP.x, HEAP.y, HEAP.w * (0.55 + 0.45 * h / HEAP.h), h, 0, Math.PI, Math.PI * 2); ctx.closePath();
      const g = ctx.createLinearGradient(0, HEAP.y - h, 0, HEAP.y); g.addColorStop(0, GOLD_HI); g.addColorStop(0.5, C.gold); g.addColorStop(1, GOLD_LO);
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.clip();
      const wNow = HEAP.w * (0.55 + 0.45 * h / HEAP.h);
      for (let i = 0; i < 150; i++) {
        const u = rnd(i) * 2 - 1, v = rnd(i, 2);
        const x = HEAP.x + u * wNow, y = HEAP.y - v * h * Math.sqrt(Math.max(0, 1 - u * u));
        ctx.beginPath(); ctx.ellipse(x, y, 26, 11, (rnd(i, 3) - 0.5) * 0.6, 0, 7);
        ctx.fillStyle = rnd(i, 4) > 0.5 ? GOLD_HI : C.gold; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.6)"; ctx.stroke();
      }
      const hk = heatK(t);
      if (hk > 0) { // red-hot, glowing from the bottom
        const gh = ctx.createLinearGradient(0, HEAP.y - h, 0, HEAP.y); gh.addColorStop(0, `rgba(255,140,40,${0.45 * hk})`); gh.addColorStop(1, `rgba(255,70,20,${0.85 * hk})`);
        ctx.fillStyle = gh; ctx.fillRect(HEAP.x - HEAP.w, HEAP.y - h, HEAP.w * 2, h);
      }
      ctx.restore();
    }
    // falling coins
    for (let i = 0; i < 22; i++) {
      const t0 = lerp(T.struck + 0.05, T.them - 0.2, rnd(i, 5)), f = (t - t0) / 0.55;
      if (f < 0 || f > 1) continue;
      const x = HEAP.x + (rnd(i, 6) * 2 - 1) * HEAP.w * 0.75, y = lerp(-100, HEAP.y - heapH(t) * 0.8, f * f);
      ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(t * 9 + i)) * 0.8 + 0.2, 1);
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    // the molten pool and the bars
    const pool = win(t, T.meltedW, T.slipped + 0.2, 0.3, 0.35);
    if (pool > 0) {
      ctx.save(); ctx.globalAlpha *= pool;
      const gp = ctx.createRadialGradient(HEAP.x, HEAP.y, 10, HEAP.x, HEAP.y, 430); gp.addColorStop(0, "rgba(255,250,220,1)"); gp.addColorStop(0.35, "#FF9A2E"); gp.addColorStop(1, "rgba(255,90,20,.0)");
      ctx.beginPath(); ctx.ellipse(HEAP.x, HEAP.y, 430, 60, 0, 0, 7); ctx.fillStyle = gp; ctx.fill();
      ctx.restore();
    }
    const barsA = 1 - tw(t, T.few, T.slipped + 0.3);
    [[T.all, -170, 1262], [T.all + 0.18, 170, 1262], [T.down, 0, 1185]].forEach(([t0, dx, y]) => {
      const k = pop(t, t0 - 0.05, 0.3);
      if (k <= 0 || barsA <= 0) return;
      ctx.save(); ctx.globalAlpha *= barsA; ctx.translate(HEAP.x + dx, y); ctx.scale(k, k); goldBar(ctx, 0, 0, 250, 100); ctx.restore();
    });
  }
  function countChip(ctx, t) { // screen space
    const a = win(t, T.n445 - 0.1, T.stopped + 0.1, 0.15, 0.2);
    if (a <= 0) return;
    const k = pop(t, T.n445 - 0.08, 0.32);
    ctx.save(); ctx.globalAlpha *= a; chip(ctx, "445,000", 540, 640, k, { size: 110, bg: C.ink, fg: C.gold, edge: C.gold }); ctx.restore();
  }

  // ---------- "stopped paying out gold coins": a steel shutter and a padlock ----------
  function shutter(ctx, t) {
    const dn = tw(t, T.stoppedW - 0.08, T.stoppedW + 0.3, ease.easeBounceOut), up = tw(t, T.melted - 0.25, T.melted + 0.1, ease.easeCubicIn);
    const k = dn * (1 - up);
    if (k <= 0) return;
    const x0 = 160, x1 = 1040, y0 = 560, y1 = lerp(y0, 1350, k);
    ctx.save();
    const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "#5D6E68"); g.addColorStop(0.5, "#A9BAB3"); g.addColorStop(1, "#4C5E57");
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 4;
    for (let y = y1 - 40; y > y0; y -= 40) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    rrect(ctx, x0 - 20, y0 - 40, x1 - x0 + 40, 50, 12); ctx.fillStyle = "#33433E"; ctx.fill(); ctx.stroke();
    // bottom rail
    rrect(ctx, x0 + 10, y1 - 26, x1 - x0 - 20, 26, 6); ctx.fillStyle = "#33433E"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.restore();
    const lk = pop(t, T.notW - 0.05, 0.3) * (1 - up) * (1 + 0.12 * bump(t, T.one, 0.4));
    padlock(ctx, 600, 950, 1.6 * lk);
  }

  // ---------- the few that slipped out, and the padlocks ----------
  function fewState(i, t) {
    // they appear on the pool on "almost", roll out to their places on "slipped out anyway"
    const appear = pop(t, T.almost - 0.05 + i * 0.05, 0.3);
    const roll = tw(t, T.slipped - 0.1 + Math.abs(i - 2) * 0.06, T.anyway + 0.2, ease.easeCubicOut);
    const [px, py] = FEW[i];
    const sx = HEAP.x + (i - 2) * 46, sy = HEAP.y - 40;
    const x = lerp(sx, px, roll), y = lerp(sy, py, roll) - Math.sin(Math.PI * roll) * 160;
    return { x, y, r: lerp(36, 70, roll) * appear, rot: (x - sx) / 70 };
  }
  function few(ctx, t) {
    if (t < T.almost - 0.1) return;
    const othersA = 1 - tw(t, T.deal, T.gov + 0.1);
    for (let i = 0; i < 5; i++) {
      if (i === 2) continue;
      if (othersA <= 0) continue;
      const s = fewState(i, t);
      ctx.save(); ctx.globalAlpha *= othersA;
      const li = LOCK_ORDER.indexOf(i), lt = LOCK_T[li];
      const locked = t >= lt - 0.05;
      coin(ctx, s.x, s.y, s.r, { flip: 1, rot: s.rot % (Math.PI * 2), heat: 1 - tw(t, T.almost, T.slipped) });
      if (locked) {
        const ring = pop(t, lt - 0.05, 0.3);
        ctx.save(); ctx.globalAlpha *= 0.85; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.12 * ring, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore();
        padlock(ctx, s.x, s.y + 6, 0.62 * ring);
      }
      ctx.restore();
    }
  }
  // searchlight from "Secret Service" until "find": it lands on each coin as it is locked
  function searchlight(ctx, t) {
    const a = win(t, T.secret - 0.15, T.find + 0.25, 0.2, 0.3);
    if (a <= 0) return;
    const pts = [[540, 700], ...LOCK_ORDER.map((i) => FEW[i])];
    const ks = [[T.secret - 0.15, pts[0]], ...LOCK_T.map((lt, j) => [lt - 0.04, pts[j + 1]]), [T.find + 0.3, pts[4]]];
    const [x, y] = keys(t, ks);
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 20, x, y, 150); g.addColorStop(0, "rgba(255,255,240,.35)"); g.addColorStop(1, "rgba(255,255,240,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 150, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** Our coin from "almost" to the end. */
  function ours(ctx, t) {
    if (t < T.almost - 0.1) return;
    const s = fewState(2, t);
    // reveal: the lock snaps open on "deal", the coin flies home to the pedestal
    const home = tw(t, T.deal + 0.15, T.made + 0.05, ease.easeCubicInOut);
    const x = lerp(s.x, HOME.x, home), y = lerp(s.y, HOME.y, home) - Math.sin(Math.PI * home) * 120, r = lerp(s.r, HOME.r, home);
    const sq = 1 + 0.06 * (bump(t, T.only, 0.45) + bump(t, T.own, 0.45));
    const glow = t >= T.only ? 0.7 + 0.3 * Math.sin(t * 5) : 0;
    const flip = Math.cos(Math.PI * 2 * home); // one full spin on the way home, landing on its "$20" face
    coin(ctx, x, y, r * sq, { flip, rot: home > 0 ? 0 : s.rot % (Math.PI * 2), heat: 1 - tw(t, T.almost, T.slipped), glow, glowColor: C.green, glint: t >= T.only ? tw(t, T.only, T.only + 0.6) : -1 });
    // "This one was seized too": its padlock; it snaps open on "deal"
    const lk = pop(t, T.seized2 - 0.05, 0.32) * (1 + 0.1 * bump(t, T.too, 0.4));
    if (lk > 0 && t < T.gov + 0.3) {
      const open = tw(t, T.deal - 0.05, T.deal + 0.2, ease.easeBackOut), fall = tw(t, T.deal + 0.15, T.gov + 0.3, ease.easeCubicIn);
      ctx.save(); ctx.globalAlpha *= 1 - fall;
      const rk = pop(t, T.seized2 - 0.05, 0.3) * (1 - open);
      if (rk > 0) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 1.12 * rk, 0, 7); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.stroke(); }
      padlock(ctx, s.x, s.y + 6 + 500 * fall * fall, 0.8 * lk, { open, color: C.red });
      ctx.restore();
    }
  }

  // ---------- Buck: he goes where the money goes ----------
  // world positions of his centre; at s = 0.3 his feet are 88 px below it
  const ridePos = (t) => [690, FLOOR - stackH(t) - 88];
  const buckKeys = [
    [0, [-160, 1300]], [T.coin - 0.2, [-160, 1300]], [T.sold, [175, 1300]],
    [T.n20 - 0.2, [175, 1300]], [T.bill, [150, 1330]],
    [T.struck + 0.1, [-160, 1330]], [T.struck + 0.5, [210, 1330]],
    [T.stoppedW, [210, 1330]], [T.stoppedW + 0.25, [215, 1310]],
    [T.melted, [215, 1310]], [T.meltedW + 0.3, [200, 1335]],
    [T.few, [200, 1335]], [T.anyway, [150, 1300]],
    [T.thisB, [150, 1300]], [T.seized2 - 0.1, [400, 1140]],
    [T.deal, [400, 1140]], [T.made, [175, 1300]], [D + 1, [175, 1300]],
  ];
  function buck(ctx, t) {
    let [x, y] = keys(t, buckKeys, ease.easeCubicInOut), [xa, ya] = keys(t - 0.05, buckKeys, ease.easeCubicInOut);
    let ride = false;
    if (t >= T.price && t < T.struck) { // hops onto the stack and rides it up and away
      const j = tw(t, T.price, T.price + 0.35, ease.easeCubicOut), [rx, ry] = ridePos(t);
      x = lerp(150, rx, j); y = lerp(1330, ry, j) - Math.sin(Math.PI * j) * 120; ride = true;
      const [rxa, rya] = ridePos(t - 0.05); xa = x; ya = y - (ry - rya);
    }
    const moving = !ride && Math.hypot(x - xa, y - ya) > 0.8;
    let look = [0.7, -0.5];
    if (t > T.n20 && t < T.price) look = [0.8, -0.1];
    else if (t > T.secret && t < T.thisB) look = [Math.sin(t * 2.5), -0.5];
    else if (t >= T.thisB && t < T.made) look = [0.5, -1];
    const hop = 50 * (bump(t, T.n189, 0.45) + bump(t, T.n445, 0.45) + bump(t, T.only, 0.45)) + 80 * bump(t, T.own, 0.5);
    const pushing = t > T.stoppedW + 0.1 && t < T.melted - 0.2;
    drawBuck(ctx, x, y - hop, { s: 0.3, t, run: moving || pushing || ride, look, flip: moving && x < xa, tilt: pushing ? -0.35 : ride ? 0.15 : -0.1, streaks: moving && Math.abs(x - xa) > 12 });
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 0.8 * bump(t, T.n189 + 0.02, 0.35) + 0.6 * bump(t, T.n940, 0.35) + 0.7 * bump(t, T.stoppedW + 0.25, 0.4) + 0.5 * bump(t, T.notW, 0.3) + 0.8 * bump(t, T.seized2, 0.35) + 0.6 * bump(t, T.only, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.035 * (bump(t, T.million) + bump(t, T.n445) + bump(t, T.only, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    spotlight(ctx, t, pedA(t));
    pedestal(ctx, t);
    gavel(ctx, t);
    billAndStack(ctx, t);
    heap(ctx, t);
    const hs = heroState(t);
    if (hs) coin(ctx, hs.x, hs.y, hs.r, { flip: hs.flip, glint: tw(t, T.gold - 0.05, T.gold + 0.6), rot: hs.rot });
    shutter(ctx, t);
    searchlight(ctx, t);
    few(ctx, t);
    ours(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    ctx.save(); ctx.translate(sx, sy);
    timesChip(ctx, t);
    countChip(ctx, t);
    // "1933" over the coin while it is named
    const yk = win(t, T.n1933 - 0.1, T.n20 - 0.2, 0.15, 0.2);
    if (yk > 0) { ctx.save(); ctx.globalAlpha *= yk; chip(ctx, "1933", 540, 590, pop(t, T.n1933 - 0.08, 0.3), { size: 80, bg: C.ink, fg: C.gold, edge: C.gold }); ctx.restore(); }
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "A SINGLE $20 COIN", "SOLD FOR $18.9 MILLION", 1, { k2: 1 + 0.08 * bump(t, T.n189) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.n189 - 0.02, type: "thud" },
    { t: T.n1933 - 0.08, type: "pop" }, { t: T.double - 0.1, type: "swish" }, { t: T.gold - 0.05, type: "swish" }, { t: T.n20 - 0.2, type: "whoosh", dur: 0.5 },
    { t: T.price, type: "swish" }, { t: T.price + 0.15, type: "rise", dur: Math.max(0.6, T.value - T.price) }, { t: T.n940 - 0.08, type: "thud" },
    { t: T.struck - 0.05, type: "whoosh", dur: 0.5 }, { t: T.struckW - 0.05, type: "thud" }, { t: T.n445 - 0.08, type: "pop" },
    { t: T.stoppedW - 0.05, type: "thud" }, { t: T.notW - 0.05, type: "pop" },
    { t: T.melted - 0.25, type: "whoosh", dur: 0.4 }, { t: T.meltedW - 0.05, type: "rise", dur: Math.max(0.5, T.down - T.meltedW + 0.2) }, { t: T.all - 0.05, type: "pop" }, { t: T.down - 0.05, type: "pop" },
    { t: T.slipped - 0.1, type: "swish" }, { t: T.secret - 0.1, type: "whoosh", dur: 0.4 },
    ...LOCK_T.map((lt) => ({ t: lt - 0.05, type: "pop" })),
    { t: T.seized2 - 0.05, type: "thud" }, { t: T.deal - 0.05, type: "pop" }, { t: T.deal + 0.15, type: "whoosh", dur: 0.6 },
    { t: T.only - 0.05, type: "rise", dur: Math.max(0.4, T.legally - T.only) }, { t: T.legally - 0.06, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
