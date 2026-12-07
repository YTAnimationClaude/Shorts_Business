// How much of your $40 DoorDash order does DoorDash keep? (Where Your Money Goes, idea doordash-keeps-of-order)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one street, and the camera follows Buck (your money) along it, one stop at a time:
// the phone where you paid $40 -> the restaurant -> the Dasher -> the government -> DoorDash, whose building carries a "?".
// Who gets paid is shown, never how much (the restaurant, Dasher and tax amounts of one order are not known).
// In the last line the $40 becomes 40 one-dollar bills and DoorDash's part lights up gold, true scale:
//   DoorDash 2025 net revenue margin about 13.4% of Marketplace GOV (13.1% to 13.8% by quarter)
//   40 x 0.134 = $5.36 -> 5 whole bills and 0.36 of the sixth ("just over $5"; 40 x 0.131 = $5.24, 40 x 0.138 = $5.52)
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const KEEP = 40 * 0.134; // 5.36 bills of 40
const GROUND = 1170, SK = 1.12; // the road's top edge; the size of every stop
const SP = 1200, SX = [540, 540 + SP, 540 + 2 * SP, 540 + 3 * SP, 540 + 4 * SP]; // phone, restaurant, Dasher, government, DoorDash
const BRICK = "#2A5A49", GLASS = "#0B2219"; // props only, from the palette's greens

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n40: wt("hook", /\$40/), dd0: wt("hook", /DoorDash/), dd1: wt("hook", /DoorDash/, 1), keep0: wt("hook", /keep/),
    every: wt("checkout", /everything/), paid: wt("checkout", /paid/), food: wt("checkout", /food/), fees: wt("checkout", /fees/), tax: wt("checkout", /tax/), tip: wt("checkout", /tip/),
    report: B.report.start, reports: wt("report", /reports/), dollar: wt("report", /dollar/), app0: wt("report", /app/), keeps0: wt("report", /keeps/), follow: wt("report", /follow/), yours: wt("report", /yours/),
    rest: B.restaurant.start, goes1: wt("restaurant", /goes/), restW: wt("restaurant", /restaurant/), food1: wt("restaurant", /food/), minus: wt("restaurant", /minus/), comm: wt("restaurant", /commission/),
    dash: B.dasher.start, paid2: wt("dasher", /paid/), drive: wt("dasher", /drive/), every2: wt("dasher", /every/), tip2: wt("dasher", /tip/),
    taxB: B.tax.start, sales: wt("tax", /sales/), goes3: wt("tax", /goes/), gov: wt("tax", /government/),
    left: B.left.start, keeps1: wt("left", /keeps/), still: wt("left", /still/), app: wt("left", /app/), ads: wt("left", /ads/), staff: wt("left", /staff/),
    reveal: B.reveal.start, n40b: wt("reveal", /\$40/), ddR: wt("reveal", /DoorDash/), keepsR: wt("reveal", /keeps/), over: wt("reveal", /over/),
  };
  T.n5 = Math.min(wt("reveal", /\$5/), T.over + 0.4); // the answer is the last thing said, and the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // the camera travels to each stop as its beat begins
  const MOVE = [[T.rest - 0.3, SX[1]], [T.dash - 0.3, SX[2]], [T.taxB - 0.3, SX[3]], [T.left - 0.3, SX[4]]];
  const camX = (t) => { let x = SX[0]; MOVE.forEach(([t0, to], i) => { const from = i ? MOVE[i - 1][1] : SX[0]; x = t < t0 ? x : lerp(from, to, tw(t, t0, t0 + 0.75, ease.easeCubicInOut)); }); return x; };
  const speed = (t) => Math.abs(camX(t + 0.02) - camX(t - 0.02)) / 0.04; // px per second, for streaks and Buck's run
  const streetA = (t) => 1 - tw(t, T.reveal - 0.05, T.reveal + 0.3);
  const gridA = (t) => tw(t, T.reveal - 0.05, T.reveal + 0.3);

  // ---------- small pictures ----------
  const icon = {
    burger(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, -4, 30, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#7A4520"; rrect(ctx, -32, -2, 64, 14, 6); ctx.fill(); ctx.fillStyle = C.green; rrect(ctx, -34, 10, 68, 7, 3); ctx.fill(); ctx.fillStyle = C.gold; rrect(ctx, -30, 17, 60, 14, 7); ctx.fill(); },
    fee(ctx) { ctx.fillStyle = C.paper; rrect(ctx, -26, -34, 52, 68, 6); ctx.fill(); text(ctx, "%", 0, 2, { font: FONT, size: 44, fill: C.ink }); },
    dome(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, -12, 18, Math.PI, 0); ctx.fill(); ctx.fillRect(-32, -10, 64, 8); for (let i = 0; i < 4; i++) ctx.fillRect(-28 + i * 17, 0, 8, 22); ctx.fillRect(-34, 24, 68, 8); },
    heart(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.fill(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, 16); ctx.bezierCurveTo(-26, -2, -14, -22, 0, -8); ctx.bezierCurveTo(14, -22, 26, -2, 0, 16); ctx.fill(); },
    phone(ctx) { ctx.fillStyle = C.paper; rrect(ctx, -22, -38, 44, 76, 9); ctx.fill(); ctx.fillStyle = C.green; rrect(ctx, -16, -29, 32, 52, 4); ctx.fill(); },
    horn(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-28, -10); ctx.lineTo(22, -32); ctx.lineTo(22, 32); ctx.lineTo(-28, 10); ctx.closePath(); ctx.fill(); ctx.fillRect(-36, -11, 12, 22); ctx.fillRect(-18, 8, 11, 24); },
    staff(ctx) { ctx.fillStyle = C.paper; [-24, 24, 0].forEach((x, i) => { const y = i === 2 ? 6 : 0; ctx.beginPath(); ctx.arc(x, y - 18, 13, 0, 7); ctx.fill(); rrect(ctx, x - 18, y - 2, 36, 32, 14); ctx.fill(); }); },
  };
  function glyph(ctx, name, x, y, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); icon[name](ctx); ctx.restore(); }
  /** a small green bill, centred at 0,0 */
  function bill(ctx, w = 120, h = 54, fill = C.green) {
    rrect(ctx, -w / 2, -h / 2, w, h, 7); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.32, 0, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 3; ctx.stroke();
  }
  /** a bill flying from a to b between t0 and t0 + d, on an arc */
  function flyBill(ctx, t, t0, a, b, { d = 0.5, s = 1, h = 120, fill = C.green } = {}) {
    if (t < t0 || t > t0 + d + 0.05) return;
    const k = ease.easeCubicInOut(clamp((t - t0) / d)), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - h * Math.sin(Math.PI * k);
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.6 * Math.sin(k * 6)); ctx.scale(s * (1 - 0.35 * k * k), s * (1 - 0.35 * k * k)); bill(ctx, 120, 54, fill); ctx.restore();
  }
  function stream(ctx, t, t0, n, a, b, opt = {}) { for (let i = 0; i < n; i++) flyBill(ctx, t, t0 + i * 0.09, [a[0] + ((i * 37) % 50) - 25, a[1]], b, opt); }

  // ---------- the stops, each drawn with 0,0 at the middle of its foot on the road ----------
  function phoneStop(ctx, t) {
    const pw = 360, ph = 610, top = -ph;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -pw / 2, top, pw, ph, 52); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    rrect(ctx, -pw / 2, top, pw, ph, 52); ctx.lineWidth = 8; ctx.strokeStyle = C.paper; ctx.stroke();
    rrect(ctx, -pw / 2 + 22, top + 46, pw - 44, ph - 92, 22); ctx.fillStyle = C.paper; ctx.fill();
    rrect(ctx, -40, top + 16, 80, 14, 7); ctx.fillStyle = "#1E3A30"; ctx.fill();
    // the order: a delivery bag, the total, then what the total holds, one picture per word
    const bagK = 1 + 0.12 * bump(t, T.dd0, 0.4);
    ctx.save(); ctx.translate(0, top + 140); ctx.scale(bagK, bagK);
    rrect(ctx, -46, -36, 92, 78, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -36, 24, Math.PI, 0); ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    const k40 = 1 + 0.14 * bump(t, T.n40, 0.45) + 0.1 * bump(t, T.every, 0.4);
    text(ctx, "$40", 0, top + 270, { font: FONT, size: 118 * k40, fill: C.ink });
    const tiles = [["burger", T.food], ["fee", T.fees], ["dome", T.tax], ["heart", T.tip]];
    tiles.forEach(([n, tt], i) => {
      const x = (i % 2 ? 1 : -1) * 72, y = top + 395 + Math.floor(i / 2) * 120, k = pop(t, tt - 0.08, 0.3);
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rrect(ctx, -58, -52, 116, 104, 18); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
      glyph(ctx, n, x, y, k * (1 + 0.2 * bump(t, tt, 0.35)), n === "dome" ? 1.25 : 1.05);
    });
  }
  function restaurantStop(ctx, t) {
    const w = 500, h = 470, glow = win(t, T.goes1, T.minus, 0.3, 0.3);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = C.paper; ctx.fillRect(-w / 2, -h, w, h); ctx.restore();
    ctx.fillStyle = BRICK; ctx.fillRect(-w / 2, -h, w, 70); // sign board, left blank: no brand
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.white : C.green; ctx.beginPath(); const x0 = -w / 2 - 14 + i * (w + 28) / 8, x1 = x0 + (w + 28) / 8; ctx.moveTo(x0, -h + 70); ctx.lineTo(x1, -h + 70); ctx.lineTo(x1, -h + 150); ctx.arc((x0 + x1) / 2, -h + 150, (x1 - x0) / 2, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = GLASS; ctx.fillRect(-w / 2 + 34, -h + 200, 260, 190); ctx.fillRect(w / 2 - 150, -h + 200, 112, h - 200);
    if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.55 * glow; ctx.fillStyle = C.green; ctx.fillRect(-w / 2 + 34, -h + 200, 260, 190); ctx.restore(); }
    // a plate with the food on it in the window
    const fk = 1 + 0.25 * bump(t, T.food1, 0.4);
    ctx.save(); ctx.translate(-w / 2 + 164, -h + 300); ctx.scale(fk, fk); ctx.fillStyle = C.paper; ctx.beginPath(); ctx.ellipse(0, 26, 84, 22, 0, 0, 7); ctx.fill(); glyph(ctx, "burger", 0, -4, 1, 1.5); ctx.restore();
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(w / 2 - 128, -h + 330, 7, 0, 7); ctx.fill();
  }
  function dasherStop(ctx, t) {
    const roll = Math.sin(t * 3) * 6;
    ctx.save(); ctx.translate(roll, 0);
    const wheel = (x) => { ctx.beginPath(); ctx.arc(x, -62, 62, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.stroke(); ctx.save(); ctx.translate(x, -62); ctx.rotate(t * 4); ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 2.1) * 52, Math.sin(i * 2.1) * 52); } ctx.stroke(); ctx.restore(); };
    wheel(-170); wheel(180);
    ctx.fillStyle = C.green; ctx.beginPath(); ctx.moveTo(-230, -110); ctx.lineTo(120, -110); ctx.lineTo(170, -200); ctx.lineTo(205, -200); ctx.lineTo(210, -110); ctx.lineTo(240, -80); ctx.lineTo(-240, -80); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.moveTo(190, -200); ctx.lineTo(160, -380); ctx.lineTo(110, -390); ctx.stroke();
    // the rider
    ctx.lineCap = "round"; ctx.strokeStyle = C.paper; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-40, -230); ctx.lineTo(30, -140); ctx.lineTo(80, -120); ctx.stroke();
    rrect(ctx, -90, -420, 110, 200, 40); ctx.fillStyle = C.paper; ctx.fill();
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(0, -380); ctx.lineTo(90, -340); ctx.lineTo(115, -385); ctx.stroke();
    ctx.beginPath(); ctx.arc(-30, -480, 50, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.beginPath(); ctx.arc(-30, -490, 56, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(30, -480); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    // the insulated delivery box on the back
    const bk = 1 + 0.12 * bump(t, T.paid2, 0.4) + 0.12 * bump(t, T.tip2, 0.4);
    ctx.save(); ctx.translate(-175, -235); ctx.scale(bk, bk); rrect(ctx, -85, -95, 170, 150, 14); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.paper; ctx.stroke(); ctx.fillStyle = C.green; ctx.fillRect(-85, -30, 170, 14); ctx.restore();
    ctx.restore();
  }
  function govStop(ctx, t) {
    const k = 1 + 0.05 * bump(t, T.gov, 0.45);
    ctx.save(); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14; ctx.fillStyle = C.paper;
    ctx.fillRect(-270, -40, 540, 40); ctx.fillRect(-240, -70, 480, 30); ctx.restore();
    ctx.fillStyle = C.paper; for (let i = 0; i < 6; i++) ctx.fillRect(-205 + i * 74, -300, 40, 230);
    ctx.fillRect(-240, -340, 480, 40); ctx.beginPath(); ctx.moveTo(-250, -340); ctx.lineTo(0, -410); ctx.lineTo(250, -340); ctx.closePath(); ctx.fill();
    ctx.fillRect(-90, -470, 180, 60); ctx.beginPath(); ctx.arc(0, -470, 96, Math.PI, 0); ctx.fill();
    ctx.fillRect(-8, -610, 16, 50); ctx.fillStyle = C.ink; for (let i = 0; i < 5; i++) ctx.fillRect(-70 + i * 32, -455, 12, 36);
    ctx.restore();
  }
  function doordashStop(ctx, t) {
    const w = 380, h = 470, top = -h;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; ctx.fillStyle = BRICK; ctx.fillRect(-w / 2, top, w, h); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(-w / 2, top, w, h);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { if ((r <= 2 && c >= 1 && c <= 2) || r === 3) continue; ctx.fillStyle = (r + c + Math.floor(t * 2)) % 5 ? GLASS : "#3D7A62"; ctx.fillRect(-w / 2 + 30 + c * 85, top + 34 + r * 70, 64, 48); }
    // the hidden slice: a gold "?" on DoorDash's own building until the last line
    const qa = 1 - tw(t, T.reveal - 0.1, T.reveal + 0.2), qk = (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.25 * bump(t, T.keeps1, 0.5) + 0.2 * bump(t, T.left + 0.05, 0.5));
    rrect(ctx, -90, top + 26, 180, 200, 20); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    if (qa > 0) text(ctx, "?", 0, top + 128, { font: FONT, size: 170 * qk, fill: C.gold, alpha: qa, stroke: C.ink, sw: 14 });
    rrect(ctx, -w / 2 + 18, top + 240, w - 36, 64, 10); ctx.fillStyle = C.ink; ctx.fill(); text(ctx, "DOORDASH", 0, top + 274, { font: FONT, size: 54, fill: C.paper }); // its name, once, as a sign
    ctx.fillStyle = GLASS; ctx.fillRect(-55, -120, 110, 120); ctx.lineWidth = 5; ctx.strokeStyle = C.paper; ctx.strokeRect(-55, -120, 110, 120);
  }
  const STOPS = [phoneStop, restaurantStop, dasherStop, govStop, doordashStop];
  
  // ---------- Buck is your money: he runs to every stop ----------
  const BUCK_DX = -350, BUCK_Y = GROUND - 75;
  function buck(ctx, t, cx) {
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const v = speed(t), run = v > 60 || t < 0.9;
    let x = cx + BUCK_DX, y = BUCK_Y;
    if (t < 0.9) x = lerp(cx - 760, cx + BUCK_DX, tw(t, 0, 0.9, ease.easeCubicOut));
    y -= hop(T.n40, 30) + hop(T.food, 24) + hop(T.fees, 24) + hop(T.tax, 24) + hop(T.tip, 24) + hop(T.yours - 0.1, 60);
    y -= hop(T.goes1, 36) + hop(T.paid2, 36) + hop(T.tip2, 40) + hop(T.gov, 36) + hop(T.keeps1, 40) + hop(T.still, 30);
    drawBuck(ctx, x, y, { s: 0.3, t, run, look: [0.8, -0.3], streaks: v > 400 });
  }

  // ---------- the reveal: your $40 as 40 bills, DoorDash's part in gold ----------
  const BW = 150, BH = 64, GX = 16, GY = 14, COLS = 5, ROWS = 8;
  const GW = COLS * BW + (COLS - 1) * GX, GH = ROWS * BH + (ROWS - 1) * GY, G0X = 540 - GW / 2, G0Y = 492;
  // fill order for the gold: the bottom row right to left, then the row above it, right to left
  const goldOrder = []; for (let r = ROWS - 1; r >= 0; r--) for (let c = COLS - 1; c >= 0; c--) goldOrder.push([r, c]);
  function grid(ctx, t) {
    const a = gridA(t); if (a <= 0) return;
    const lit = KEEP * tw(t, T.keepsR - 0.05, T.n5 - 0.02, ease.easeCubicInOut); // counts up to 5.36 bills as the line runs
    const dim = 1 - 0.45 * tw(t, T.ddR - 0.1, T.ddR + 0.3);
    ctx.save(); ctx.globalAlpha = a;
    goldOrder.forEach(([r, c], i) => {
      const x = G0X + c * (BW + GX) + BW / 2, y = G0Y + r * (BH + GY) + BH / 2, k = pop(t, T.n40b - 0.25 + 0.012 * (r * COLS + c), 0.3);
      if (k <= 0) return;
      const f = clamp(lit - i); // how much of this bill is DoorDash's
      ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + (f > 0 ? 0.05 * bump(t, T.n5, 0.5) : 0)), k);
      ctx.globalAlpha = a * (f > 0 ? 1 : dim); bill(ctx, BW, BH, C.green);
      if (f > 0) { ctx.save(); rrect(ctx, -BW / 2, -BH / 2, BW, BH, 7); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(BW / 2 - BW * f, -BH / 2, BW * f, BH); ctx.restore(); rrect(ctx, -BW / 2, -BH / 2, BW, BH, 7); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.restore();
    });
    // the gold glow around DoorDash's part, once the number is said
    const g = tw(t, T.n5 - 0.05, T.n5 + 0.25);
    if (g > 0) { const y0 = G0Y + (ROWS - 2) * (BH + GY) - 10, x0 = G0X + (COLS - 1) * (BW + GX) - 10; ctx.save(); ctx.globalAlpha = a * g; ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.shadowColor = C.gold; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(G0X - 10, G0Y + GH + 10); ctx.lineTo(G0X + GW + 10, G0Y + GH + 10); ctx.lineTo(G0X + GW + 10, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y0 + BH + GY); ctx.lineTo(G0X - 10, y0 + BH + GY); ctx.closePath(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function buckReveal(ctx, t) {
    const a = gridA(t); if (a <= 0) return;
    const k = tw(t, T.reveal, T.reveal + 0.6, ease.easeCubicOut), x = lerp(-150, 200, k), y = G0Y + GH + 105 - 50 * bump(t, T.n5, 0.5) - 30 * bump(t, T.keepsR, 0.45);
    ctx.save(); ctx.globalAlpha = a; drawBuck(ctx, x, y, { s: 0.3, t, run: k < 1, look: [0.9, -0.6] }); ctx.restore();
  }

  function draw(ctx, t) {
    const cx = camX(t), v = speed(t), sa = streetA(t);
    const shake = bump(t, T.n5, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const settle = Math.min(...[T.rest, T.dash, T.taxB, T.left].map((t0) => (t < t0 + 0.45 ? 1 : clamp((t - t0 - 0.45) / 3)))); // slow push-in after each arrival
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * settle * (t > T.rest ? 1 : 0)
      + 0.03 * bump(t, T.n40, 0.45) + 0.03 * bump(t, T.every, 0.4) + 0.03 * bump(t, T.keeps1, 0.5) + 0.03 * bump(t, T.ddR, 0.4) + 0.06 * bump(t, T.n5, 0.5) + 0.03 * win(t, T.reveal, D + 1, 0.6, 0.3);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ----- headline: the "?" is answered only when the narrator says it -----
    const solved = t >= T.n5 - 0.02;
    if (!bare) headline(ctx, "YOUR $40 DOORDASH ORDER", solved ? "KEEPS JUST OVER $5" : "DOORDASH KEEPS ?", 1, { k2: 1 + 0.08 * bump(t, T.keep0) + 0.08 * bump(t, T.n5, 0.5) });

    if (sa > 0) {
      ctx.save(); ctx.globalAlpha = sa;
      // the street
      ctx.fillStyle = "#0A1E17"; ctx.fillRect(-200, GROUND, W + 400, 110); ctx.fillStyle = C.paper; ctx.globalAlpha = sa * 0.9; ctx.fillRect(-200, GROUND - 4, W + 400, 8);
      ctx.globalAlpha = sa * 0.5; ctx.fillStyle = C.gold; for (let i = -2; i < 12; i++) { const x = i * 140 - ((cx % 140) + 140) % 140; ctx.fillRect(x, GROUND + 52, 80, 8); }
      ctx.globalAlpha = sa;
      // each stop, at its place on the street
      STOPS.forEach((fn, i) => { const x = SX[i] - cx + 540; if (x < -500 || x > W + 500) return; ctx.save(); ctx.translate(x, GROUND + 2 * Math.sin(t * 1.3 + i)); ctx.scale(SK, SK); fn(ctx, t); ctx.restore(); });
      // speed streaks while the camera travels
      if (v > 300) { const k = clamp((v - 300) / 2000); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.globalAlpha = sa * 0.35 * k; for (let i = 0; i < 9; i++) { const y = 520 + i * 70, x = ((i * 397 - t * 2400) % 1400 + 1400) % 1400 - 160; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 220, y); ctx.stroke(); } ctx.globalAlpha = sa; }
      const at = (i) => SX[i] - cx + 540, bx = 540 + BUCK_DX;
      // the money moving, one stream at a time
      if (t > T.dollar - 0.2 && t < T.follow + 0.4) { // every dollar spent in the app flows through the phone
        for (let i = 0; i < 9; i++) flyBill(ctx, t, T.dollar - 0.15 + i * 0.16, [-120, 560 + (i % 3) * 120], [at(0), GROUND - 330 * SK], { d: 0.6, s: 0.7, h: 60 });
      }
      stream(ctx, t, T.goes1 - 0.1, 4, [bx, BUCK_Y - 30], [at(1) - 90 * SK, GROUND - 200 * SK], { d: 0.55, s: 0.8 });
      if (t > T.minus - 0.1 && t < T.dash) { // the commission: a few coins hop back out of the restaurant, headed for DoorDash
        for (let i = 0; i < 3; i++) { const t0 = T.minus + i * 0.12, k = clamp((t - t0) / 0.35), k2 = tw(t, T.comm + 0.1 + i * 0.08, T.comm + 0.7 + i * 0.08, ease.easeCubicIn);
          if (k <= 0) continue; const x = at(1) + 170 + i * 60 + k2 * 900, y = GROUND - 580 - 60 * Math.sin(Math.PI * Math.min(1, k)) + 30 * i - 40 * k2;
          ctx.save(); ctx.translate(x, y); ctx.scale(Math.min(1, k * 1.4), Math.min(1, k * 1.4)); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, "%", 0, 2, { font: FONT, size: 34, fill: C.ink }); ctx.restore(); }
      }
      stream(ctx, t, T.paid2 - 0.1, 3, [bx, BUCK_Y - 30], [at(2) - 175 * SK, GROUND - 260 * SK], { d: 0.55, s: 0.8 });
      if (t > T.tip2 - 0.3 && t < T.tip2 + 0.6) { const k = tw(t, T.tip2 - 0.3, T.tip2 + 0.15), x = lerp(bx + 60, at(2) - 175 * SK, k), y = lerp(BUCK_Y - 60, GROUND - 260 * SK, k) - 140 * Math.sin(Math.PI * k), s = 1 - 0.5 * clamp((t - T.tip2 - 0.15) / 0.4); if (s > 0.5) glyph(ctx, "heart", x, y, 1, 1.3 * s); }
      stream(ctx, t, T.goes3 - 0.1, 3, [bx, BUCK_Y - 30], [at(3), GROUND - 200 * SK], { d: 0.55, s: 0.8 });
      stream(ctx, t, T.keeps1 - 0.15, 3, [bx, BUCK_Y - 30], [at(4), GROUND - 340 * SK], { d: 0.5, s: 0.8, fill: C.green });
      // what DoorDash keeps still pays for these: bills leave the building as each is named
      [["phone", T.app, -300], ["horn", T.ads, 0], ["staff", T.staff, 300]].forEach(([n, tt, dx]) => {
        const k = pop(t, tt - 0.1, 0.3); if (k <= 0) return;
        const ix = at(4) + dx, iy = 548; // above the building, clear of the headline
        ctx.save(); ctx.translate(ix, iy); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.green; ctx.stroke(); ctx.restore();
        glyph(ctx, n, ix, iy, k * (1 + 0.2 * bump(t, tt, 0.35)), 1.05);
        flyBill(ctx, t, tt - 0.05, [at(4), GROUND - 340 * SK], [ix, iy + 10], { d: 0.45, s: 0.6, h: 40 });
      });
      buck(ctx, t, 540);
      ctx.restore();
    }
    grid(ctx, t);
    buckReveal(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n40, type: "pop" }, { t: T.keep0, type: "pop" },
    { t: T.food, type: "pop" }, { t: T.fees, type: "pop" }, { t: T.tax, type: "pop" }, { t: T.tip, type: "pop" },
    { t: T.dollar - 0.15, type: "rise", dur: 1.2 }, { t: T.yours - 0.1, type: "swish" },
    ...MOVE.map(([t0]) => ({ t: t0, type: "whoosh", dur: 0.7 })),
    { t: T.goes1 - 0.1, type: "swish" }, { t: T.minus, type: "pop" }, { t: T.comm + 0.1, type: "swish" },
    { t: T.paid2 - 0.1, type: "swish" }, { t: T.tip2 - 0.1, type: "pop" },
    { t: T.goes3 - 0.1, type: "swish" }, { t: T.gov, type: "thud" },
    { t: T.keeps1 - 0.15, type: "swish" }, { t: T.app - 0.1, type: "pop" }, { t: T.ads - 0.1, type: "pop" }, { t: T.staff - 0.1, type: "pop" },
    { t: T.n40b - 0.25, type: "whoosh", dur: 0.4 }, { t: T.keepsR - 0.05, type: "rise", dur: Math.max(0.5, T.n5 - T.keepsR - 0.05) }, { t: T.n5 - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
