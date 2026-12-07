// Nestlé could pump 400 gallons of Michigan water a minute (Where Your Money Goes, idea nestle-michigan-water-200)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The setting, always on screen: a cut through the ground. Blue groundwater at the bottom, one well pipe up to the
// surface, and the water running along the ground to a small bottling plant on the right. Above the ground is the
// stage, where ONE thing at a time appears, on its word:
//   hook      a big generic water bottle filling from the well
//   rule      a price tag struck through ("doesn't sell"), a barn with the same struck tag ("not even farms"),
//             then the state's receipt with blank lines ("fees")
//   well      a "2018" chip, the bottle again with a plain-text Ice Mountain label, a pin on the well (Evart),
//             then a dial whose needle swings from 250 to 400
//   scale     a counter rolling to 210,000,000 gallons a year, then a wall of bottles and "1.6 BILLION"
//   comments  letters raining onto a pile, "80,000+", then an APPROVED stamp
//   apply     the receipt again: $5,000 once, Buck runs it from the plant into the receipt
//   reveal    the receipt's yearly line holds a gold "?" until the last word, when it becomes $200
// Buck (the money) waits on the plant's roof and runs to the state's receipt with what Nestlé paid.
// Arithmetic (figures from the idea card; Michigan DEQ permit overview, April 2018):
//   400 gal/min x 60 x 24 x 365 = 210,240,000 gal a year -> "up to 210 million"
//   210,240,000 gal x 128 fl oz / 16.9 fl oz per bottle = 1,592,350,000 -> "nearly 1.6 billion bottles"
// No quantity is drawn to scale (no bars); the numbers are shown as counters only.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const WATER = "#3FA9F5", WATER_D = "#1C5E8C"; // water (not a palette colour: the palette has no blue)
const GY = 1010; // ground line
const AQ = 1235; // top of the groundwater
const WX = 540; // the well
const PX = 880; // the bottling plant's centre
const SX = 540, SY = 735; // the stage's centre
const BUCK_HOME = [PX + 10, 818];

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  // the answer gets its own caption chunk, so "$200" is never on screen before it is said
  { const i = chunks.findIndex((c) => c.words.some((w) => /200/.test(w.w))), c = chunks[i];
    const j = c ? c.words.findIndex((w) => /200/.test(w.w)) : -1;
    if (j > 0) { const last = { words: c.words.slice(j), start: c.words[j].t, end: c.end, hold: c.hold }; c.words = c.words.slice(0, j); c.end = c.words[j - 1].end; c.hold = last.start; chunks.splice(i + 1, 0, last); } }
  const T = {
    pump: wt("hook", /pump/), n400: wt("hook", /400/), mich: wt("hook", /Michigan/), minute: wt("hook", /minute/),
    rule: B.rule.start, sell: wt("rule", /sell/), anyone: wt("rule", /anyone/), farms: wt("rule", /farms/), big: wt("rule", /Big/), fees: wt("rule", /fees/), state: wt("rule", /state/),
    well: B.well.start, y2018: wt("well", /2018/), nestle: wt("well", /Nestl/), ice: wt("well", /Ice/), raise: wt("well", /raise/), one: wt("well", /^one/), evart: wt("well", /Evart/),
    n250: wt("well", /250/), w400: wt("well", /400/), wmin: wt("well", /minute/),
    scale: B.scale.start, n210: wt("scale", /210/), million: wt("scale", /million/), year: wt("scale", /year/), nearly: wt("scale", /Nearly/), n16: wt("scale", /1\.6/), bottles: wt("scale", /bottles/),
    comments: B.comments.start, n80: wt("comments", /80/), against: wt("comments", /against/), yes: wt("comments", /yes/),
    apply: B.apply.start, paid: wt("apply", /paid/), once: wt("apply", /one-time/), n5000: wt("apply", /5,000/), toApply: wt("apply", /apply/),
    reveal: B.reveal.start, all: wt("reveal", /all/), yearly: wt("reveal", /yearly/), bill: wt("reveal", /bill/), rstate: wt("reveal", /state/),
  };
  T.n200 = wt("reveal", /200/); // the answer is the last thing said, and the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const appear = (t, t0, t1, fin = 0.15, fout = 0.2) => win(t, t0, t1, fin, fout) * (0.7 + 0.3 * pop(t, t0, 0.32));

  // ---------- the setting: ground, groundwater, the well and the pipe to the plant ----------
  function ground(ctx, t) {
    // soil
    const g = ctx.createLinearGradient(0, GY, 0, 1500);
    g.addColorStop(0, "#2A2015"); g.addColorStop(1, "#140F09");
    ctx.fillStyle = g; ctx.fillRect(-200, GY, W + 400, 700);
    // pebbles
    ctx.fillStyle = "rgba(244,238,220,.07)";
    for (let i = 0; i < 40; i++) { const x = (i * 197) % (W + 200) - 100, y = GY + 40 + ((i * 89) % 170); ctx.beginPath(); ctx.ellipse(x, y, 14 + (i % 4) * 4, 8, 0, 0, 7); ctx.fill(); }
    // groundwater, gently moving
    ctx.save(); ctx.beginPath(); ctx.moveTo(-200, 1700);
    for (let x = -200; x <= W + 200; x += 20) ctx.lineTo(x, AQ + 10 * Math.sin(x / 70 + t * 1.6));
    ctx.lineTo(W + 200, 1700); ctx.closePath();
    const wg = ctx.createLinearGradient(0, AQ, 0, 1500); wg.addColorStop(0, WATER); wg.addColorStop(1, WATER_D);
    ctx.fillStyle = wg; ctx.fill(); ctx.restore();
    // grass edge
    ctx.fillStyle = "#1F7A4D"; ctx.fillRect(-200, GY - 8, W + 400, 16);
  }
  function pipe(ctx, t, flow) {
    // vertical well pipe and the run along the ground to the plant
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path2 = () => { ctx.beginPath(); ctx.moveTo(WX, AQ + 60); ctx.lineTo(WX, GY - 26); ctx.lineTo(PX - 80, GY - 26); };
    path2(); ctx.strokeStyle = C.ink; ctx.lineWidth = 46; ctx.stroke();
    path2(); ctx.strokeStyle = "#8E9AA0"; ctx.lineWidth = 36; ctx.stroke();
    path2(); ctx.strokeStyle = WATER; ctx.lineWidth = 22; ctx.globalAlpha = 0.95; ctx.stroke();
    // moving dashes: the water flowing up and to the plant
    path2(); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.75; ctx.lineWidth = 8; ctx.setLineDash([26, 34]); ctx.lineDashOffset = -t * 260 * flow; ctx.stroke();
    ctx.restore();
    // wellhead
    ctx.save(); rrect(ctx, WX - 46, GY - 64, 92, 60, 10); ctx.fillStyle = "#8E9AA0"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(WX, GY - 82, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function plant(ctx, t) {
    const x0 = PX - 100, x1 = PX + 110, top = 862;
    ctx.save();
    ctx.fillStyle = "#C9C2AE"; ctx.beginPath(); ctx.moveTo(x0, GY); ctx.lineTo(x0, top);
    for (let i = 0; i < 3; i++) { const a = x0 + i * 70; ctx.lineTo(a + 70, top - 40); ctx.lineTo(a + 70, top); }
    ctx.lineTo(x1, top); ctx.lineTo(x1, GY); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // windows and a door
    ctx.fillStyle = WATER_D; for (let i = 0; i < 3; i++) { rrect(ctx, x0 + 22 + i * 62, top + 26, 40, 34, 5); ctx.fill(); }
    ctx.fillStyle = C.ink; rrect(ctx, PX + 46, GY - 70, 44, 70, 4); ctx.fill();
    ctx.restore();
    // little bottles leaving the plant
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.5 + i / 4) % 1), x = x1 + 10 + k * 160, a = clamp((1 - k) * 3);
      miniBottle(ctx, x, GY - 26, 0.55, a);
    }
  }
  function miniBottle(ctx, x, y, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -16, -40, 32, 70, 10); ctx.fillStyle = WATER; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(-16, -14, 32, 16);
    rrect(ctx, -9, -54, 18, 16, 4); ctx.fillStyle = WATER_D; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---------- stage props ----------
  function bottle(ctx, x, y, k, level, label, t) {
    if (k <= 0) return;
    const bw = 230, bh = 380;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const shape = () => {
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 30, bh / 2); ctx.quadraticCurveTo(-bw / 2, bh / 2, -bw / 2, bh / 2 - 30);
      ctx.lineTo(-bw / 2, -bh / 2 + 120); ctx.quadraticCurveTo(-bw / 2, -bh / 2 + 60, -44, -bh / 2 + 30);
      ctx.lineTo(-44, -bh / 2); ctx.lineTo(44, -bh / 2); ctx.lineTo(44, -bh / 2 + 30);
      ctx.quadraticCurveTo(bw / 2, -bh / 2 + 60, bw / 2, -bh / 2 + 120);
      ctx.lineTo(bw / 2, bh / 2 - 30); ctx.quadraticCurveTo(bw / 2, bh / 2, bw / 2 - 30, bh / 2); ctx.closePath();
    };
    shape(); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fill();
    // water inside
    ctx.save(); shape(); ctx.clip();
    const wy = bh / 2 - (bh - 30) * clamp(level);
    ctx.beginPath(); ctx.moveTo(-bw, bh); for (let xx = -bw; xx <= bw; xx += 12) ctx.lineTo(xx, wy + 6 * Math.sin(xx / 22 + t * 6)); ctx.lineTo(bw, bh); ctx.closePath();
    ctx.fillStyle = WATER; ctx.fill();
    // bubbles
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 7; i++) { const by = bh / 2 - ((t * 120 + i * 57) % (bh / 2 - wy + bh / 2)); if (by > wy) { ctx.beginPath(); ctx.arc(-70 + i * 24, by, 6 + (i % 3) * 2, 0, 7); ctx.fill(); } }
    ctx.restore();
    // ridges and shine
    ctx.save(); shape(); ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const ry = 40 + i * 34; ctx.beginPath(); ctx.moveTo(-bw / 2, ry); ctx.lineTo(bw / 2, ry); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.22)"; rrect(ctx, -bw / 2 + 22, -bh / 2 + 110, 20, bh - 170, 10); ctx.fill();
    ctx.restore();
    shape(); ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke();
    // cap
    rrect(ctx, -52, -bh / 2 - 46, 104, 50, 10); ctx.fillStyle = WATER_D; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // label band, centred text
    if (label > 0) {
      ctx.save(); ctx.globalAlpha *= label;
      ctx.fillStyle = C.paper; ctx.fillRect(-bw / 2 + 4, -30, bw - 8, 104);
      text(ctx, "ICE", 0, -2, { font: FONT, size: 40, fill: WATER_D, ls: 2 });
      text(ctx, "MOUNTAIN", 0, 46, { font: FONT, size: 34, fill: WATER_D, ls: 1 });
      ctx.restore();
    }
    ctx.restore();
  }
  function priceTag(ctx, x, y, k, strike) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.12);
    // string
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, -40); ctx.lineTo(-140, -90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-90, -60); ctx.lineTo(-60, -90); ctx.lineTo(90, -90); ctx.lineTo(90, 90); ctx.lineTo(-60, 90); ctx.lineTo(-90, 60); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-62, 0, 11, 0, 7); ctx.fill();
    text(ctx, "$", 14, 6, { font: FONT, size: 140, fill: C.green, stroke: C.ink, sw: 10 });
    if (strike > 0) {
      ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = C.red; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.arc(10, 0, 112, 0, Math.PI * 2 * strike); ctx.stroke();
      if (strike > 0.5) { const s = (strike - 0.5) * 2; ctx.beginPath(); ctx.moveTo(10 - 79, -79); ctx.lineTo(10 - 79 + 158 * s, -79 + 158 * s); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function barn(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-150, 160); ctx.lineTo(-150, -20); ctx.lineTo(-90, -110); ctx.lineTo(0, -160); ctx.lineTo(90, -110); ctx.lineTo(150, -20); ctx.lineTo(150, 160); ctx.closePath();
    ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 12;
    rrect(ctx, -60, 30, 120, 130, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(60, 160); ctx.moveTo(60, 30); ctx.lineTo(-60, 160); ctx.stroke();
    rrect(ctx, -30, -90, 60, 50, 4); ctx.stroke();
    ctx.restore();
  }
  // the state's receipt: header, the one-time line and the yearly line; text centred on the card
  const RW = 600, RH = 500;
  function receipt(ctx, x, y, k, st, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-RW / 2, -RH / 2);
    ctx.lineTo(RW / 2, -RH / 2); ctx.lineTo(RW / 2, RH / 2);
    for (let i = 0; i < 13; i++) { const xx = RW / 2 - (i + 0.5) * RW / 13; ctx.lineTo(xx, RH / 2 - 16); ctx.lineTo(xx - RW / 26, RH / 2); }
    ctx.lineTo(-RW / 2, RH / 2); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    text(ctx, "MICHIGAN", 0, -RH / 2 + 56, { font: FONT, size: 50, fill: C.ink, ls: 3 });
    ctx.fillStyle = C.ink; ctx.fillRect(-RW / 2 + 40, -RH / 2 + 96, RW - 80, 6);
    // the two lines: blank bars until they are filled
    const row = (cy, label, value, a, valueColor, vk, blank) => {
      if (blank > 0) { ctx.save(); ctx.globalAlpha *= blank; ctx.fillStyle = "rgba(3,16,11,.16)"; rrect(ctx, -150, cy - 54, 300, 26, 13); ctx.fill(); rrect(ctx, -110, cy + 6, 220, 46, 23); ctx.fill(); ctx.restore(); }
      if (a <= 0) return;
      text(ctx, label, 0, cy - 52, { font: FONT, size: 38, fill: "rgba(3,16,11,.7)", alpha: a, ls: 2 });
      ctx.save(); ctx.translate(0, cy + 28); ctx.scale(vk, vk);
      text(ctx, value, 0, 0, { font: FONT, size: 112, fill: valueColor, alpha: a, stroke: C.ink, sw: valueColor === C.ink ? 0 : 12 });
      ctx.restore();
    };
    row(-42, "ONE TIME", "$5,000", st.a1, C.ink, st.k1, 1 - st.a1);
    ctx.save(); ctx.setLineDash([14, 12]); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-RW / 2 + 40, 66); ctx.lineTo(RW / 2 - 40, 66); ctx.stroke(); ctx.restore();
    row(160, "EVERY YEAR", st.v2, st.a2, st.c2, st.k2, 1 - st.a2);
    ctx.restore();
  }
  function gauge(ctx, x, y, k, v, t) {
    if (k <= 0) return;
    const r = 230, MAX = 500;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.lineTo(r, 70); ctx.lineTo(-r, 70); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    // the band from 250 to the needle
    const ang = (u) => Math.PI + Math.PI * u / MAX;
    ctx.lineWidth = 34; ctx.strokeStyle = "rgba(3,16,11,.12)"; ctx.beginPath(); ctx.arc(0, 0, r - 40, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = WATER; ctx.beginPath(); ctx.arc(0, 0, r - 40, Math.PI, ang(v)); ctx.stroke();
    ctx.fillStyle = C.ink; for (let i = 0; i <= 10; i++) { const a = ang(i * 50); ctx.save(); ctx.rotate(a); rrect(ctx, r - 22, -4, i % 2 ? 14 : 22, 8, 3); ctx.fill(); ctx.restore(); }
    // needle
    ctx.save(); ctx.rotate(ang(v)); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(r - 50, 0); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
    ctx.restore();
    // the value, centred under the dial
    const n = Math.round(v / 10) * 10;
    text(ctx, String(n), x, y + 150 * k, { font: FONT, size: 0.1 + 130 * k, fill: C.gold, stroke: C.ink, sw: 16, alpha: clamp(k * 3) });
  }
  function envelope(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rrect(ctx, -60, -40, 120, 80, 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(0, 8); ctx.lineTo(60, -40); ctx.stroke();
    ctx.restore();
  }
  function stamp(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16); ctx.scale(0.85 * k, 0.85 * k);
    rrect(ctx, -250, -70, 500, 140, 18); ctx.fillStyle = "rgba(3,16,11,.85)"; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = C.green; ctx.stroke();
    text(ctx, "APPROVED", 0, 6, { font: FONT, size: 76, fill: C.green, ls: 2 });
    ctx.restore();
  }
  const fmt = (n) => Math.round(n).toLocaleString("en-US");

  // ---------- Buck: the money. Waits on the plant's roof, carries the $5,000 to the state, then the yearly bill ----------
  function buck(ctx, t) {
    const s = 0.3;
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    let [x, y] = BUCK_HOME, run = false, flip = true, look = [-0.6, 0.1], tilt = -0.1, alpha = 1;
    const enter = tw(t, 0, 0.9, ease.easeCubicOut);
    x = lerp(1180, x, enter); run = enter < 1;
    y -= hop(T.n400 - 0.05, 50) + hop(T.sell - 0.05, 30) + hop(T.w400 - 0.05, 40) + hop(T.n16 - 0.05, 40) + hop(T.yes - 0.05, 40);
    // "Nestlé paid": he runs from the roof into the receipt's one-time line
    const RX = SX, R1 = SY - 30 + 30;
    const go1 = tw(t, T.paid - 0.05, T.n5000 - 0.05, ease.easeCubicInOut);
    if (go1 > 0) { x = lerp(x, RX + 40, go1); y = lerp(y, R1, go1) - 160 * Math.sin(Math.PI * go1); run = go1 < 1; look = [-0.5, 0.5]; alpha = 1 - clamp((go1 - 0.85) / 0.15); }
    // he comes back for the yearly bill: out of the plant again, to the yearly line, and stays beside it
    const back = tw(t, T.reveal - 0.1, T.reveal + 0.25);
    if (back > 0) { x = lerp(PX + 200, BUCK_HOME[0], back); y = BUCK_HOME[1]; alpha = back; run = true; }
    const go2 = tw(t, T.yearly - 0.05, T.n200 - 0.05, ease.easeCubicInOut);
    if (go2 > 0) { x = lerp(BUCK_HOME[0], SX + RW / 2 + 40, go2); y = lerp(BUCK_HOME[1], SY + 200, go2) - 120 * Math.sin(Math.PI * go2); run = go2 < 1; look = [-0.7, 0.2]; tilt = lerp(-0.1, 0.15, go2); }
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    drawBuck(ctx, x, y, { s, t, run, look, flip, tilt });
    ctx.restore();
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n200, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const beatBumps = [T.n400, T.sell, T.farms, T.fees, T.y2018, T.evart, T.w400, T.million, T.n16, T.n80, T.yes, T.n5000].reduce((s, k) => s + bump(t, k - 0.05, 0.45), 0);
    const z = 1 + 0.014 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.025 * beatBumps + 0.07 * bump(t, T.n200, 0.5) + 0.05 * win(t, T.reveal, D + 1, 0.8, 0.3);
    // camera: down to the well on "one well near Evart", toward the receipt at the end
    const fx = 16 * Math.sin(t * 0.35);
    const fy = -140 * win(t, T.raise - 0.1, T.n250 - 0.05, 0.5, 0.5) + 40 * win(t, T.reveal, D + 1, 0.6, 0.3);
    const flow = 1 + 1.5 * bump(t, T.pump, 1.2) + 1.2 * bump(t, T.w400, 1.0);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540 + fx, -960 + fy);

    ground(ctx, t);
    pipe(ctx, t, flow);
    plant(ctx, t);

    // ----- hook: the bottle fills from the well -----
    const b1 = appear(t, -1, T.sell - 0.1);
    bottle(ctx, SX, SY + 10, b1 * 1.25 * (1 + 0.06 * bump(t, T.n400, 0.45)), lerp(0.12, 0.95, tw(t, 0, T.minute + 0.3, ease.easeCubicOut)), 0, t);
    // ----- rule: the struck price tag, the barn, then the state's blank receipt -----
    const tagA = appear(t, T.sell - 0.1, T.farms - 0.1);
    priceTag(ctx, SX, SY, tagA * 1.5, tw(t, T.sell, T.anyone + 0.2));
    const barnA = appear(t, T.farms - 0.1, T.big - 0.05);
    barn(ctx, SX - 40, SY + 40, barnA * 1.1);
    priceTag(ctx, SX + 170, SY - 60, barnA * 0.85, tw(t, T.farms + 0.05, T.farms + 0.45));
    const recA = Math.max(appear(t, T.big - 0.05, T.well - 0.05), appear(t, T.apply - 0.1, D + 1));
    const st = {
      a1: tw(t, T.n5000 - 0.1, T.n5000 + 0.1), k1: 1 + 0.15 * bump(t, T.n5000, 0.45),
      a2: tw(t, T.yearly - 0.15, T.yearly + 0.1), v2: t >= T.n200 - 0.05 ? "$200" : "?", c2: t >= T.n200 - 0.05 ? C.gold : C.gold,
      k2: (t >= T.n200 - 0.05 ? 0.6 + 0.4 * pop(t, T.n200 - 0.05, 0.3) : 1 + 0.08 * Math.sin(t * 5)),
    };
    receipt(ctx, SX, SY, recA * (1 + 0.05 * bump(t, T.fees, 0.4)), st, t);
    // ----- well: 2018, the bottle with its label, the pin at Evart, the dial from 250 to 400 -----
    const yrA = appear(t, T.y2018 - 0.1, T.nestle - 0.1);
    chip(ctx, "2018", SX, 545, yrA * 1.25 * (1 + 0.12 * bump(t, T.y2018, 0.4)), { size: 64, bg: C.paper, fg: C.ink, edge: "rgba(0,0,0,0)" });
    const b2 = appear(t, T.nestle - 0.1, T.raise - 0.05);
    bottle(ctx, SX, SY + 70, b2 * 1.0, 0.8, tw(t, T.ice - 0.1, T.ice + 0.15), t);
    const pinA = appear(t, T.one - 0.1, T.n250 - 0.05);
    if (pinA > 0) {
      ctx.save(); ctx.globalAlpha = clamp(pinA); ctx.translate(WX, GY - 130 - 10 * Math.sin(t * 4)); ctx.scale(pinA, pinA);
      ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-46, -10, -46, -60, 0, -60); ctx.bezierCurveTo(46, -60, 46, -10, 0, 50); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, -28, 15, 0, 7); ctx.fill(); ctx.restore();
      chip(ctx, "EVART, MICHIGAN", WX, GY - 255, clamp(pinA) * tw(t, T.evart - 0.15, T.evart + 0.1) * 1.1, { size: 54, bg: C.paper, fg: C.ink, edge: "rgba(0,0,0,0)" });
    }
    const gA = appear(t, T.n250 - 0.1, T.scale - 0.05);
    gauge(ctx, SX, SY - 10, gA * 1.1, lerp(250, 400, tw(t, T.w400 - 0.35, T.w400 + 0.15, ease.easeBackOut.overshoot(1.4))), t);
    // ----- scale: the yearly counter, then the wall of bottles -----
    const cA = appear(t, T.n210 - 0.1, T.nearly - 0.05);
    if (cA > 0) {
      const v = 210240000 * tw(t, T.n210 - 0.1, T.million + 0.25, ease.easeCubicOut);
      const shown = t > T.million + 0.25 ? "210,000,000" : fmt(Math.round(v / 1e5) * 1e5);
      ctx.save(); ctx.translate(SX, SY - 120); ctx.scale(cA, cA);
      text(ctx, shown, 0, 0, { font: FONT, size: 128, fill: C.gold, stroke: C.ink, sw: 18 });
      text(ctx, "GALLONS A YEAR", 0, 110, { font: FONT, size: 62, fill: C.white, stroke: C.ink, sw: 12, alpha: tw(t, T.year - 0.3, T.year) });
      ctx.restore();
    }
    const wA = appear(t, T.nearly - 0.1, T.comments - 0.05);
    if (wA > 0) {
      const fillK = tw(t, T.nearly - 0.1, T.bottles + 0.3, ease.easeCubicOut), rows = 3, cols = 11;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c; if (i / (rows * cols) > fillK) continue;
        miniBottle(ctx, SX - 400 + c * 80, SY + 210 - r * 92, 1.1, clamp(wA));
      }
      const k = clamp(wA) * (0.7 + 0.3 * pop(t, T.n16 - 0.1, 0.3)) * (1 + 0.1 * bump(t, T.bottles, 0.4));
      ctx.save(); ctx.translate(SX, SY - 200); ctx.scale(k, k);
      text(ctx, t < T.n16 - 0.1 ? "" : "1.6 BILLION", 0, 0, { font: FONT, size: 120, fill: C.gold, stroke: C.ink, sw: 18 });
      text(ctx, t < T.bottles - 0.15 ? "" : "BOTTLES", 0, 100, { font: FONT, size: 64, fill: C.white, stroke: C.ink, sw: 12 });
      ctx.restore();
    }
    // ----- comments: letters rain onto a pile, 80,000+, then APPROVED -----
    const eA = appear(t, T.comments - 0.1, T.apply - 0.1);
    if (eA > 0) {
      ctx.save(); ctx.globalAlpha = clamp(eA);
      for (let i = 0; i < 26; i++) {
        const t0 = T.comments - 0.1 + i * 0.07, k = clamp((t - t0) / 0.5);
        if (k <= 0) continue;
        const px = SX - 230 + ((i * 137) % 460), py = SY + 200 - Math.floor(i / 6) * 34 - ((i * 53) % 30);
        ctx.globalAlpha = clamp(eA) * clamp(k * 4); envelope(ctx, px, lerp(500, py, ease.easeQuadIn(k)), 1, ((i * 0.7) % 1.2) - 0.6);
      }
      ctx.restore();
      const nk = clamp(eA) * (0.7 + 0.3 * pop(t, T.n80 - 0.1, 0.3)) * (1 + 0.1 * bump(t, T.n80, 0.4));
      ctx.save(); ctx.translate(SX, SY - 80); ctx.scale(nk, nk);
      text(ctx, "80,000+", 0, 0, { font: FONT, size: 150, fill: C.white, stroke: C.ink, sw: 20, alpha: tw(t, T.n80 - 0.15, T.n80) });
      ctx.restore();
      stamp(ctx, SX - 20, SY + 70, clamp(eA) * (t < T.yes - 0.05 ? 0 : 0.6 + 0.4 * pop(t, T.yes - 0.05, 0.25)));
    }

    buck(ctx, t);
    if (!bare) headline(ctx, "NESTLÉ'S MICHIGAN WATER", "400 GALLONS A MINUTE", 1, { k2: 1 + 0.08 * bump(t, T.n400) });
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.pump, type: "rise", dur: 0.6 }, { t: T.n400, type: "pop" },
    { t: T.sell - 0.1, type: "swish" }, { t: T.sell + 0.1, type: "thud" }, { t: T.farms - 0.1, type: "pop" }, { t: T.big - 0.05, type: "swish" },
    { t: T.y2018 - 0.1, type: "pop" }, { t: T.nestle - 0.1, type: "swish" }, { t: T.one - 0.1, type: "whoosh", dur: 0.5 }, { t: T.evart - 0.1, type: "pop" },
    { t: T.n250 - 0.1, type: "swish" }, { t: T.w400 - 0.35, type: "rise", dur: 0.5 }, { t: T.w400 + 0.1, type: "thud" },
    { t: T.n210 - 0.1, type: "rise", dur: 0.8 }, { t: T.million + 0.25, type: "thud" }, { t: T.nearly - 0.1, type: "whoosh", dur: 0.5 }, { t: T.n16 - 0.1, type: "pop" },
    { t: T.comments - 0.1, type: "whoosh", dur: 0.6 }, { t: T.n80 - 0.1, type: "pop" }, { t: T.yes - 0.05, type: "thud" },
    { t: T.apply - 0.1, type: "swish" }, { t: T.paid - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n5000 - 0.1, type: "pop" },
    { t: T.reveal - 0.1, type: "swish" }, { t: T.yearly - 0.05, type: "rise", dur: Math.max(0.4, T.n200 - T.yearly - 0.1) }, { t: T.n200 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
