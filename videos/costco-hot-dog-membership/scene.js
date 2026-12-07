// Costco's hot dog has cost $1.50 since 1985 (The Real Business).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: a hot dog on a tray under the headline, a year counter rolls 1985 -> 2026 while the price stays ->
// a soda joins it ("a hot dog AND a soda") -> a red arrow tries to push the price up ("raise it") ->
// a giant fist slams the arrow flat on "kill" -> the tray slides away, a tall green SALES bar rises ($297 billion) ->
// its thin top slice lifts off ("kept $9.2 billion") -> 100 pennies, 3 light up ("3 cents of every dollar") ->
// the PROFIT bar, a "?" box beside it, Buck pushes an empty shopping cart ("isn't in your cart") ->
// a wallet, the membership card slides out, flies into the "?" box and fills it to two-thirds of the profit bar.
// Numbers (script.json "sources"; Costco fiscal 2026, 52 weeks to August 30, 2026):
//   net sales $297.2B, net income $9.226B, membership fees $5.91B.
//   9.226 / 297.2 = 3.10% -> "about 3 cents of every dollar"; the slice on the 880 px SALES bar is 880 x 0.0310 = 27.3 px.
//   5.91 / 9.226 = 0.641 -> "about two-thirds"; on the 700 px PROFIT bar the fee bar is 700 x 0.641 = 448 px.
//   Careful line of the idea: fees are revenue, profit is after all costs, so the fee bar stands BESIDE the profit bar
//   ("equal to"), never inside it as a slice.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SALES = 297.2, PROFIT = 9.226, FEES = 5.91;
const SB = { x: 380, w: 300, bottom: 1390, h: 880 };          // SALES bar
const SLICE = SB.h * PROFIT / SALES;                            // 27.3 px
const PB = { x: 330, w: 260, bottom: 1250, h: 700 };          // PROFIT bar (phase C)
const FB = { x: 750, w: 260, bottom: 1250, h: PB.h * FEES / PROFIT }; // fee bar, 448 px
const BUN = "#E7B467", BUN_DK = "#B97E35", DOG = "#B4472C", DOG_DK = "#7E2A17";
const TRAY = { x: 540, y: 980 };
const COUNTER = { x: 540, y: 1200 };

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    dog: wt("hook", /dog/), cost: wt("hook", /cost/), p150: wt("hook", /1\.50/), since: wt("hook", /since/), y1985: wt("hook", /1985/),
    combo: B.combo.start, and: wt("combo", /^and/), soda: wt("combo", /soda/), same: wt("combo", /same/), price: wt("combo", /price/), parents: wt("combo", /parents/), paid: wt("combo", /paid/),
    boss: B.boss.start, ceo: wt("boss", /CEO/), recalls: wt("boss", /recalls/), asking: wt("boss", /asking/), raise: wt("boss", /raise/),
    kill: B.kill.start, jim: wt("kill", /Jim/), told: wt("kill", /told/), raise2: wt("kill", /raise/), hot2: wt("kill", /hot/), killW: wt("kill", /kill/), you: wt("kill", /you\./),
    sales: B.sales.start, costco2: wt("sales", /Costco/), rang: wt("sales", /rang/), n297: wt("sales", /297/), billion: wt("sales", /billion/), salesW: wt("sales", /sales/),
    profit: B.profit.start, kept: wt("profit", /kept/), n92: wt("profit", /9\.2/), billion2: wt("profit", /billion/),
    cents: B.cents.start, three: wt("cents", /^3$/), centsW: wt("cents", /cents/), dollar: wt("cents", /dollar/),
    cart: B.cart.start, money: wt("cart", /money/), sell: wt("cart", /sell/), cheap: wt("cart", /cheap/), isnt: wt("cart", /isn/), cartW: wt("cart", /cart/),
    reveal: B.reveal.start, card: wt("reveal", /card/), wallet: wt("reveal", /wallet/), n59: wt("reveal", /5\.9/), billion3: wt("reveal", /billion/), membership: wt("reveal", /membership/), fees: wt("reveal", /fees/),
    equal: wt("reveal", /equal/), thirds: wt("reveal", /two-thirds/), profitW: wt("reveal", /profit/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- art ----------
  function hotdog(ctx, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    // back half of the bun
    rrect(ctx, -200, -62, 400, 80, 40); ctx.fillStyle = BUN_DK; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // sausage
    rrect(ctx, -235, -46, 470, 62, 31); ctx.fillStyle = DOG; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-200, -28); ctx.lineTo(200, -28); ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.stroke();
    // mustard
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const xx = -180 + i * 26, yy = -18 + (i % 2 ? -14 : 8); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = C.gold; ctx.lineWidth = 9; ctx.stroke();
    // front half of the bun
    ctx.beginPath(); ctx.moveTo(-205, 0); ctx.quadraticCurveTo(-210, 62, -150, 66); ctx.lineTo(150, 66); ctx.quadraticCurveTo(210, 62, 205, 0); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, 66); g.addColorStop(0, BUN); g.addColorStop(1, BUN_DK);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  function soda(ctx, x, y, s = 1) { // generic paper cup: (x, y) is the bottom centre
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    // straw
    ctx.save(); ctx.translate(30, -300); ctx.rotate(0.18);
    rrect(ctx, -11, -120, 22, 150, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; for (let k = -110; k < 20; k += 34) ctx.fillRect(-8, k, 16, 14);
    ctx.restore();
    // cup
    ctx.beginPath(); ctx.moveTo(-95, -280); ctx.lineTo(95, -280); ctx.lineTo(72, 0); ctx.lineTo(-72, 0); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = C.red; ctx.fillRect(-100, -190, 200, 70);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-95, -280); ctx.lineTo(95, -280); ctx.lineTo(72, 0); ctx.lineTo(-72, 0); ctx.closePath(); ctx.stroke();
    // lid
    rrect(ctx, -108, -308, 216, 34, 14); ctx.fillStyle = "#D8E0DC"; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function tray(ctx, x, y, w) {
    ctx.save();
    rrect(ctx, x - w / 2, y - 22, w, 44, 22); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, x - w / 2 + 20, y - 20, w - 40, 12, 6); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fill();
    ctx.restore();
  }
  function arrowUp(ctx, x, yBase, len, s = 1) { // red arrow pointing up from yBase
    if (len <= 2) return;
    ctx.save(); ctx.translate(x, yBase); ctx.scale(s, 1); ctx.lineJoin = "round";
    const hw = 46, hh = 90, sw = 22;
    ctx.beginPath(); ctx.moveTo(-sw, 0); ctx.lineTo(-sw, -Math.max(0, len - hh)); ctx.lineTo(-hw - 20, -Math.max(0, len - hh)); ctx.lineTo(0, -len); ctx.lineTo(hw + 20, -Math.max(0, len - hh)); ctx.lineTo(sw, -Math.max(0, len - hh)); ctx.lineTo(sw, 0); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  function fist(ctx, x, y, s = 1) { // a big cream fist, knuckles down; (x, y) = bottom of the knuckles
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    // forearm and cuff
    rrect(ctx, -70, -560, 140, 380, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -92, -300, 184, 70, 16); ctx.fillStyle = "#2B5C9E"; ctx.fill(); ctx.stroke();
    // hand
    rrect(ctx, -120, -240, 240, 190, 50); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) { rrect(ctx, -118 + i * 60, -90, 56, 90, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke(); }
    // thumb
    rrect(ctx, -150, -200, 70, 120, 32); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function cartArt(ctx, x, y, s = 1, { goods = 0 } = {}) { // generic shopping cart; (x, y) = floor under the wheels
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const metal = "#C9D3CF";
    // handle
    ctx.beginPath(); ctx.moveTo(150, -250); ctx.lineTo(205, -300); ctx.lineTo(250, -300);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = 11; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(235, -300); ctx.lineTo(275, -300); ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.stroke();
    // basket
    ctx.beginPath(); ctx.moveTo(-170, -260); ctx.lineTo(170, -260); ctx.lineTo(130, -90); ctx.lineTo(-130, -90); ctx.closePath();
    ctx.fillStyle = "rgba(201,211,207,.12)"; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = metal; ctx.lineWidth = 6;
    for (let gx = -170; gx <= 170; gx += 34) { ctx.beginPath(); ctx.moveTo(gx, -260); ctx.lineTo(gx * 0.77, -90); ctx.stroke(); }
    for (let gy = -230; gy < -90; gy += 34) { ctx.beginPath(); ctx.moveTo(-200, gy); ctx.lineTo(200, gy); ctx.stroke(); }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-170, -260); ctx.lineTo(170, -260); ctx.lineTo(130, -90); ctx.lineTo(-130, -90); ctx.closePath();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = 8; ctx.stroke();
    // chassis and wheels
    ctx.beginPath(); ctx.moveTo(-120, -90); ctx.lineTo(-110, -30); ctx.lineTo(120, -30); ctx.lineTo(130, -90);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = 8; ctx.stroke();
    [-100, 110].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, -16, 18, 0, 7); ctx.fillStyle = "#33433E"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); });
    ctx.restore();
  }
  function wallet(ctx, x, y, s, open) { // brown wallet seen from the front; (x, y) = centre
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    rrect(ctx, -200, -120, 400, 240, 30); ctx.fillStyle = "#6B4226"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.setLineDash([16, 12]); rrect(ctx, -180, -100, 360, 200, 22); ctx.strokeStyle = "#B98756"; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]);
    // pocket slot the card comes out of
    rrect(ctx, -170, -120 - 8 * open, 340, 26, 10); ctx.fillStyle = "#3E2513"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  function memberCard(ctx, x, y, s, rot = 0) { // a generic membership card, no logo
    if (s <= 0) return;
    const w = 560, h = 350;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.clip();
    ctx.fillStyle = C.green; ctx.fillRect(-w / 2, -h / 2, w, 110);
    ctx.restore();
    rrect(ctx, -w / 2 + 40, -10, 90, 70, 12); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "MEMBER", 0, -h / 2 + 57, { font: FONT, size: 74, fill: C.ink });
    ctx.fillStyle = "rgba(3,16,11,.25)"; rrect(ctx, -w / 2 + 160, 0, 300, 22, 11); ctx.fill(); rrect(ctx, -w / 2 + 160, 44, 220, 22, 11); ctx.fill();
    ctx.restore();
  }
  function penny(ctx, x, y, r, lit) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    if (lit > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 30 * lit; ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); }
    else { ctx.fillStyle = "#6F4A2E"; ctx.fill(); }
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, 7); ctx.strokeStyle = lit > 0 ? "rgba(3,16,11,.35)" : "rgba(0,0,0,.3)"; ctx.lineWidth = 3; ctx.stroke();
  }
  function bar(ctx, cx, bottom, w, h, fill, { edge = C.ink } = {}) {
    if (h <= 0) return;
    ctx.save(); ctx.fillStyle = fill; ctx.fillRect(cx - w / 2, bottom - h, w, h); ctx.lineWidth = 8; ctx.strokeStyle = edge; ctx.strokeRect(cx - w / 2, bottom - h, w, h); ctx.restore();
  }

  // ---------- camera ----------
  const camKeys = [
    [0, [540, 940, 1.04]], [T.y1985, [540, 960, 1.06]], [T.combo, [560, 960, 1.0]], [T.paid, [560, 950, 1.03]],
    [T.boss, [500, 930, 1.04]], [T.raise, [470, 880, 1.08]], [T.killW - 0.2, [480, 900, 1.06]], [T.you + 0.3, [520, 940, 1.0]],
    [T.sales, [540, 960, 0.98]], [T.n297, [540, 960, 1.0]], [T.profit, [560, 960, 1.0]], [T.kept + 0.1, [600, 900, 1.05]], [T.n92 + 0.4, [620, 900, 1.06]],
    [T.cents, [540, 960, 1.0]], [T.dollar, [540, 960, 1.04]],
    [T.cart, [540, 980, 0.98]], [T.cartW, [540, 1000, 1.03]],
    [T.reveal, [540, 960, 1.0]], [T.wallet, [540, 940, 1.05]], [T.n59 + 0.3, [560, 980, 1.0]], [T.thirds, [540, 960, 1.04]], [D + 0.5, [540, 960, 1.06]],
  ];
  const cam = (t) => keys(t, camKeys);

  // ---------- phase A: the hot dog, the soda, the arrow and the fist ----------
  const phaseA = (t) => 1 - tw(t, T.sales - 0.1, T.sales + 0.35);
  const slideA = (t) => tw(t, T.sales - 0.1, T.sales + 0.4, ease.easeCubicIn);
  const smash = (t) => tw(t, T.killW - 0.16, T.killW + 0.02, ease.easeCubicIn); // the fist lands on "kill"
  function scenePhaseA(ctx, t) {
    const a = phaseA(t);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(-900 * slideA(t), 0);
    const sm = smash(t), squash = bump(t, T.killW + 0.02, 0.5);
    // the soda joins on "soda"
    const sk = pop(t, T.soda - 0.12, 0.35);
    const dogX = lerp(TRAY.x, 400, tw(t, T.and - 0.1, T.soda + 0.1));
    tray(ctx, TRAY.x, TRAY.y + 6, 920);
    if (sk > 0) { ctx.save(); ctx.translate(825, TRAY.y - 16); ctx.scale(sk, sk * (1 - 0.12 * squash)); soda(ctx, 0, 0, 1.12); ctx.restore(); }
    // the hot dog: a hop on "$1.50", a squash when the fist lands
    const hop = 40 * bump(t, T.p150, 0.45) + 30 * bump(t, T.same, 0.45);
    ctx.save(); ctx.translate(dogX, TRAY.y - 95 - hop); ctx.scale(1 + 0.08 * squash, 1 - 0.15 * squash); hotdog(ctx, 0, 0, 1.15); ctx.restore();
    // the red arrow: appears on "asking", stretches on "raise", strains on "raise the hot dog", flattened on "kill"
    const grow = keys(t, [[T.asking - 0.1, 0], [T.asking + 0.25, 150, ease.easeBackOut], [T.raise - 0.1, 150], [T.raise + 0.3, 290, ease.easeBackOut], [T.raise2 - 0.1, 290], [T.hot2 + 0.2, 330], [T.killW - 0.16, 330]]);
    const len = grow * (1 - sm);
    const wob = t > T.raise2 && t < T.killW ? Math.sin(t * 40) * 0.04 : 0;
    if (len > 2) arrowUp(ctx, dogX, TRAY.y - 170, len, 1 + wob);
    // the fist: drops into view on "Jim", hovers, slams on "kill"
    const fy = keys(t, [[T.jim - 0.2, -300], [T.told + 0.2, 500, ease.easeCubicOut], [T.killW - 0.16, 500], [T.killW + 0.02, TRAY.y - 170 - 6, ease.easeCubicIn], [T.you + 0.25, TRAY.y - 170 - 6], [T.sales, 300, ease.easeCubicIn]]);
    const fa = win(t, T.jim - 0.25, T.sales + 0.1, 0.15, 0.3);
    if (fa > 0) { ctx.save(); ctx.globalAlpha *= fa; fist(ctx, dogX, Math.min(fy, TRAY.y - 170 - 6 + 0), 0.9); ctx.restore(); }
    // impact ring
    const ik = bump(t, T.killW + 0.02, 0.45);
    if (ik > 0) { ctx.save(); ctx.globalAlpha *= ik; ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(dogX, TRAY.y - 170, 120 + 260 * (1 - ik), 30 + 50 * (1 - ik), 0, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // the year counter under the tray: 1985 at frame 0, rolls to 2026 after "1985", while the price stays
  function counter(ctx, t) {
    const a = win(t, -1, T.boss + 0.1, 0.01, 0.35);
    if (a <= 0) return;
    const k = tw(t, T.y1985 + 0.25, T.same + 0.1, ease.easeCubicInOut);
    const yr = Math.round(lerp(1985, 2026, k));
    const s = 1 + 0.06 * bump(t, T.y1985, 0.4) + 0.06 * bump(t, T.same + 0.1, 0.4);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(COUNTER.x, COUNTER.y); ctx.scale(s, s);
    rrect(ctx, -230, -82, 460, 164, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    const digits = String(yr).split("");
    digits.forEach((d, i) => {
      const x = -165 + i * 110;
      rrect(ctx, x - 48, -62, 96, 124, 14); ctx.fillStyle = "#0E2A21"; ctx.fill();
      const blur = k > 0 && k < 1 && i >= 2 ? Math.sin(t * 60 + i) * 6 : 0;
      text(ctx, d, x, 6 + blur, { font: FONT, size: 104, fill: C.white });
      ctx.fillStyle = "rgba(3,16,11,.6)"; ctx.fillRect(x - 48, -2, 96, 4);
    });
    ctx.restore();
  }

  // ---------- phase B: SALES bar, its profit slice, then 100 pennies ----------
  const salesRise = (t) => tw(t, T.sales + 0.1, T.n297 + 0.2, ease.easeCubicOut);
  const phaseB = (t) => win(t, T.sales, T.cents + 0.1, 0.2, 0.3);
  const sliceOff = (t) => tw(t, T.kept - 0.05, T.n92 + 0.1, ease.easeCubicInOut);
  function scenePhaseB(ctx, t) {
    const a = phaseB(t);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const h = SB.h * salesRise(t);
    const g = ctx.createLinearGradient(SB.x - SB.w / 2, 0, SB.x + SB.w / 2, 0); g.addColorStop(0, "#17834F"); g.addColorStop(0.5, "#1E9F61"); g.addColorStop(1, "#146E43");
    const so = sliceOff(t), bodyH = h - (so > 0 ? SLICE : 0);
    bar(ctx, SB.x, SB.bottom, SB.w, bodyH, g);
    // the profit slice: the top 27 px of the bar; glows on "kept" and moves out to the right, same size
    if (h >= SB.h - 0.5) {
      const sx = lerp(SB.x, 790, so), sy = lerp(SB.bottom - SB.h + SLICE / 2, 1000, so);
      const glow = clamp((t - T.kept + 0.05) / 0.2);
      ctx.save(); ctx.shadowColor = C.green; ctx.shadowBlur = 40 * glow;
      ctx.fillStyle = glow > 0 ? C.green : "#1E9F61"; ctx.fillRect(sx - SB.w / 2, sy - SLICE / 2, SB.w, SLICE); ctx.restore();
      ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(sx - SB.w / 2, sy - SLICE / 2, SB.w, SLICE);
      const ck = pop(t, T.n92 - 0.08, 0.32) * (1 + 0.06 * bump(t, T.billion2, 0.4));
      if (ck > 0) chip(ctx, "$9.2 BILLION", 780, 900, ck, { size: 56, bg: C.ink, fg: C.green, edge: C.green });
      const pk = pop(t, T.n92 + 0.15, 0.3);
      if (pk > 0) text(ctx, "PROFIT", 790, 1080, { font: FONT, size: 56 * pk, fill: C.white, stroke: C.ink, sw: 12 });
    }
    // "SALES" inside the bar, centred, on "sales"
    const lk = pop(t, T.salesW - 0.1, 0.3);
    if (lk > 0 && bodyH > 200) text(ctx, "SALES", SB.x, SB.bottom - 90, { font: FONT, size: 64 * lk, fill: C.ink });
    // the $297 billion chip beside the bar
    const ca = 1 - tw(t, T.profit - 0.05, T.profit + 0.3);
    const ck = pop(t, T.n297 - 0.08, 0.32) * ca * (1 + 0.06 * bump(t, T.billion, 0.4));
    if (ck > 0) chip(ctx, "$297 BILLION", 760, 700, ck, { size: 56, bg: C.ink, fg: C.gold, edge: C.gold });
    ctx.restore();
  }
  // 100 pennies: 3 of them light up on "3"
  const LIT = [97, 98, 99];
  function pennies(ctx, t) {
    const a = win(t, T.cents - 0.05, T.cart + 0.15, 0.2, 0.3);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const cell = 76, x0 = 540 - cell * 4.5, y0 = 960 - cell * 4.5 + 60;
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), c = i % 10;
      const k = pop(t, T.cents - 0.05 + (r + c) * 0.018, 0.3);
      if (k <= 0) continue;
      const li = LIT.indexOf(i), lit = li >= 0 ? pop(t, T.three - 0.08 + li * 0.07, 0.3) : 0;
      const s = k * (1 + 0.25 * lit * (1 + 0.3 * bump(t, T.centsW, 0.4)));
      penny(ctx, x0 + c * cell, y0 + r * cell, 31 * s, lit);
    }
    const ck = pop(t, T.three - 0.05, 0.32) * (1 + 0.06 * bump(t, T.dollar, 0.4));
    if (ck > 0) chip(ctx, "3¢", 540, 560, ck, { size: 96, bg: C.ink, fg: C.gold, edge: C.gold });
    ctx.restore();
  }

  // ---------- phase C: PROFIT bar, the "?" box, the cart, the wallet and the card ----------
  const phaseC = (t) => tw(t, T.cart - 0.05, T.cart + 0.35);
  const fill = (t) => tw(t, T.n59 + 0.05, T.billion3 + 0.35, ease.easeCubicOut);
  const dim = (t) => 1 - 0.55 * win(t, T.card - 0.1, T.n59 + 0.2, 0.2, 0.3);
  function scenePhaseC(ctx, t) {
    const a = phaseC(t);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.globalAlpha *= dim(t);
    // the PROFIT bar, true scale against the fee bar
    const ph = PB.h * tw(t, T.cart - 0.05, T.money + 0.2, ease.easeCubicOut);
    const pulse = 1 + 0.05 * bump(t, T.profitW, 0.5);
    ctx.save(); ctx.translate(PB.x, PB.bottom); ctx.scale(pulse, pulse); ctx.translate(-PB.x, -PB.bottom);
    ctx.save(); ctx.shadowColor = C.green; ctx.shadowBlur = 30; bar(ctx, PB.x, PB.bottom, PB.w, ph, C.green); ctx.restore();
    bar(ctx, PB.x, PB.bottom, PB.w, ph, C.green);
    if (ph > PB.h * 0.9) {
      text(ctx, "$9.2B", PB.x, PB.bottom - PB.h + 70, { font: FONT, size: 66, fill: C.ink });
      text(ctx, "PROFIT", PB.x, PB.bottom - 70, { font: FONT, size: 54, fill: C.ink });
    }
    ctx.restore();
    // the "?" box: a dashed outline as tall as the profit bar, a "?" in it
    const qa = pop(t, T.money - 0.05, 0.35) * (1 - tw(t, T.n59 + 0.1, T.n59 + 0.4));
    const boxA = tw(t, T.money - 0.05, T.money + 0.3) * (1 - tw(t, T.thirds - 0.2, T.thirds + 0.2));
    if (boxA > 0) {
      ctx.save(); ctx.globalAlpha *= boxA; ctx.setLineDash([22, 16]); ctx.lineWidth = 7; ctx.strokeStyle = "rgba(255,197,61,.8)";
      ctx.strokeRect(FB.x - FB.w / 2, PB.bottom - PB.h, FB.w, PB.h); ctx.setLineDash([]); ctx.restore();
    }
    if (qa > 0) text(ctx, "?", FB.x, PB.bottom - PB.h / 2, { font: FONT, size: 220 * qa * (1 + 0.08 * Math.sin(t * 5)), fill: C.gold, stroke: C.ink, sw: 14 });
    ctx.restore();
    // the fee bar fills from the bottom to 64% of the profit bar's height
    const fh = FB.h * fill(t);
    if (fh > 0) {
      const glow = 0.6 + 0.4 * Math.sin(t * 5);
      ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * glow; bar(ctx, FB.x, FB.bottom, FB.w, fh, C.gold); ctx.restore();
      bar(ctx, FB.x, FB.bottom, FB.w, fh, C.gold);
      const vk = pop(t, T.n59 + 0.3, 0.3);
      if (vk > 0 && fh > 150) text(ctx, "$5.9B", FB.x, FB.bottom - fh + 70, { font: FONT, size: 66 * vk, fill: C.ink });
      const fk = pop(t, T.fees - 0.1, 0.3);
      if (fk > 0 && fh > 300) text(ctx, "FEES", FB.x, FB.bottom - 70, { font: FONT, size: 58 * fk, fill: C.ink });
    }
    // two-thirds: a dashed line from the top of the fee bar across to the profit bar, and a 2/3 chip
    const tk = tw(t, T.thirds - 0.15, T.thirds + 0.2);
    if (tk > 0 && fh > 0) {
      const ly = FB.bottom - FB.h;
      ctx.save(); ctx.setLineDash([18, 12]); ctx.lineWidth = 7; ctx.strokeStyle = C.white;
      ctx.beginPath(); ctx.moveTo(FB.x + FB.w / 2, ly); ctx.lineTo(lerp(FB.x + FB.w / 2, PB.x - PB.w / 2, tk), ly); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      const ck = pop(t, T.thirds - 0.05, 0.32);
      if (ck > 0) chip(ctx, "2/3", 540, ly - 70, ck, { size: 60, bg: C.ink, fg: C.gold, edge: C.gold });
    }
    // the shopping cart: Buck pushes it in on "sell", it stops; empty -> a red X on "cart"; it rolls away on "It's"
    const cx = keys(t, [[T.cart, 1400], [T.sell - 0.1, 1400], [T.cheap + 0.1, 600, ease.easeCubicOut], [T.reveal, 600], [T.card + 0.2, -500, ease.easeCubicIn]]);
    if (cx < 1350 && cx > -450) cartArt(ctx, cx, 1440, 0.62);
    const xk = pop(t, T.cartW - 0.06, 0.3) * (1 - tw(t, T.reveal - 0.05, T.card));
    if (xk > 0) {
      ctx.save(); ctx.translate(cx + 20, 1300); ctx.scale(xk, xk); ctx.lineCap = "round";
      [[-1, 1], [1, 1]].forEach(([m]) => { ctx.beginPath(); ctx.moveTo(-50 * m, -50); ctx.lineTo(50 * m, 50); ctx.strokeStyle = C.ink; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 20; ctx.stroke(); });
      ctx.restore();
    }
    // the wallet: pops up where the cart was on "It's", the card slides out on "card", grows to centre on "wallet",
    // then shrinks and flies into the "?" box on "$5.9"
    const wk = pop(t, T.reveal - 0.05, 0.32) * (1 - tw(t, T.n59 - 0.1, T.n59 + 0.2));
    const out = tw(t, T.card - 0.05, T.card + 0.35, ease.easeCubicOut);
    const big = tw(t, T.wallet - 0.15, T.wallet + 0.25, ease.easeCubicInOut);
    const fly = tw(t, T.n59 - 0.15, T.n59 + 0.15, ease.easeCubicIn);
    if (t >= T.card - 0.05 && fly < 1) {
      const x = lerp(lerp(540, 540, big), FB.x, fly), y = lerp(lerp(1260 - 150 * out, 880, big), FB.bottom - 40, fly);
      const s = lerp(lerp(0.55, 1.15, big), 0.3, fly), rot = lerp(lerp(-0.08, 0.04, big), 0, fly) + 0.03 * Math.sin(t * 3);
      // behind the wallet while it slides out
      if (big <= 0.01) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1260 - 100); ctx.clip(); memberCard(ctx, x, y, s, rot); ctx.restore(); }
      else memberCard(ctx, x, y, s, rot);
    }
    if (wk > 0) wallet(ctx, 540, 1280, 0.85 * wk, out);
    ctx.restore();
  }

  // ---------- Buck: he goes where the money goes ----------
  const buckKeys = [
    [0, [-150, 1350]], [T.dog, [170, 1330]], [T.combo, [170, 1330]], [T.and, [180, 1330]],
    [T.killW - 0.1, [180, 1330]], [T.killW + 0.4, [120, 1345]],
    [T.sales, [120, 1345]], [T.rang, [700, 1330]], [T.n297, [740, 1330]], [T.salesW, [700, 1330]],
    [T.kept, [700, 1330]], [T.n92 + 0.2, [790, 1180]], [T.profit + 3.2, [790, 1180]],
    [T.cents, [900, 560]], [T.cart - 0.1, [900, 560]], [T.sell - 0.1, [1180, 1340]],
    [T.cheap + 0.1, [880, 1340]], [T.reveal, [880, 1340]], [T.card, [800, 1340]],
    [T.n59 + 0.2, [905, 1340]], [D + 1, [905, 1340]],
  ];
  function buck(ctx, t) {
    const [x, y] = keys(t, buckKeys, ease.easeCubicInOut), [xa, ya] = keys(t - 0.05, buckKeys, ease.easeCubicInOut);
    const moving = Math.hypot(x - xa, y - ya) > 0.8;
    const pushing = t > T.sell - 0.1 && t < T.cheap + 0.1;
    let look = [0.7, -0.5];
    if (t > T.boss && t < T.killW) look = [0.6, -1];
    else if (t > T.cart && t < T.reveal) look = [-0.8, 0.2];
    else if (t > T.n59) look = [-0.6, -0.8];
    const hop = 50 * bump(t, T.three, 0.45) + 60 * bump(t, T.killW + 0.05, 0.5) + 40 * bump(t, T.p150, 0.45) + 40 * bump(t, T.n297, 0.45) + 50 * bump(t, T.n59 + 0.3, 0.45) + 60 * bump(t, T.thirds, 0.5);
    // the cents beat: Buck sits low at the left, clear of the pennies
    drawBuck(ctx, x, y - hop, { s: 0.3, t, run: moving || pushing, look, flip: moving && x < xa && !pushing, tilt: pushing ? 0.3 : -0.1, streaks: moving && Math.abs(x - xa) > 12 });
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 1.0 * bump(t, T.killW + 0.02, 0.4) + 0.5 * bump(t, T.n297, 0.35) + 0.5 * bump(t, T.three, 0.3) + 0.5 * bump(t, T.cartW, 0.3) + 0.7 * bump(t, T.n59 + 0.15, 0.35) + 0.4 * bump(t, T.thirds, 0.3);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.03 * (bump(t, T.p150) + bump(t, T.killW, 0.5) + bump(t, T.n59 + 0.2, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    scenePhaseA(ctx, t);
    counter(ctx, t);
    scenePhaseB(ctx, t);
    pennies(ctx, t);
    scenePhaseC(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "COSTCO'S HOT DOG", "$1.50 SINCE 1985", 1, { k2: 1 + 0.08 * (bump(t, T.p150) + bump(t, T.same + 0.1)) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.p150 - 0.05, type: "pop" }, { t: T.y1985 + 0.25, type: "rise", dur: Math.max(0.6, T.same - T.y1985) },
    { t: T.soda - 0.12, type: "pop" }, { t: T.same + 0.05, type: "thud" },
    { t: T.asking - 0.1, type: "swish" }, { t: T.raise - 0.1, type: "rise", dur: 0.4 },
    { t: T.jim - 0.2, type: "whoosh", dur: 0.5 }, { t: T.killW - 0.02, type: "thud" },
    { t: T.sales - 0.1, type: "whoosh", dur: 0.5 }, { t: T.sales + 0.1, type: "rise", dur: Math.max(0.6, T.n297 - T.sales) }, { t: T.n297 - 0.08, type: "thud" }, { t: T.salesW - 0.1, type: "pop" },
    { t: T.kept - 0.05, type: "swish" }, { t: T.n92 - 0.08, type: "pop" },
    { t: T.cents - 0.05, type: "whoosh", dur: 0.4 }, { t: T.three - 0.08, type: "pop" },
    { t: T.cart - 0.05, type: "whoosh", dur: 0.4 }, { t: T.money - 0.05, type: "pop" }, { t: T.sell - 0.1, type: "swish" }, { t: T.cartW - 0.06, type: "thud" },
    { t: T.reveal - 0.05, type: "pop" }, { t: T.card - 0.05, type: "swish" }, { t: T.n59 - 0.15, type: "whoosh", dur: 0.4 },
    { t: T.n59 + 0.05, type: "rise", dur: Math.max(0.5, T.billion3 + 0.35 - T.n59) }, { t: T.fees - 0.1, type: "pop" }, { t: T.thirds - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
