// Thieves stole $18 million from one warehouse (The Scheme): the Quebec maple syrup heist, 2011-2012.
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a padlocked warehouse, the $18 MILLION tag punches in on the number
// -> inside: farmers roll barrels onto the stack, a price line wobbles, then goes flat on "steady"
// -> a cash stack, crossed out ("never touched any cash"); one barrel in cutaway: the gold drains out through a hose
//    (Buck runs after it: that is where the money went), blue water fills it back up, it slides back onto the stack
// -> a wall of barrels fills in, 9,500 in a box, the barrels go pale as they are drained
// -> true scale: one barrel's worth (gold bar, $2,000) against a barrel of oil; on "twenty" oil blocks stack up beside it
// -> an inventory check: a flashlight beam, the barrel turns to cutaway: water, a splash
// -> prison bars slam down, 8 YEARS
// -> the reveal: the barrels turn amber with a leaf, a stack of pancakes, MAPLE SYRUP on the last words.
// Arithmetic (sources in script.json):
//   C$18.7 million / 9,500 barrels = C$1,968 a barrel ("almost $2,000"); C$ was about at par with US$ in 2012.
//   WTI crude 2012 average $94.05: 1,968 / 94.05 = 20.9. Bars to scale: gold 680 px -> oil 680 / 20.9 = 32.5 px a barrel;
//   twenty oil blocks = 650 px, just short of the gold bar (20.9 times).
// The liquid is drawn gold (the channel's money colour) until the last beat; "maple syrup", the leaf and the pancakes appear only there.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const VALUE = 1968, OIL = 94.05, BAR_H = 680, OIL_H = BAR_H * OIL / VALUE; // px, true scale
const WATER = "#5FB4FF", AMBER = "#C8741E";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    stole: wt("hook", /stole/), mil: wt("hook", /million/), one: wt("hook", /^one$/i), wh: wt("hook", /warehouse/), quebec: wt("hook", /Quebec/),
    how: B.how.start, farmers: wt("how", /Farmers/), surplus: wt("how", /surplus/), barrels: wt("how", /barrels/), price: wt("how", /price/), steady: wt("how", /steady/), bad: wt("how", /bad/),
    scheme: B.scheme.start, never: wt("scheme", /never/), cash: wt("scheme", /cash/), drained: wt("scheme", /drained/), barrels2: wt("scheme", /barrels/), refilled: wt("scheme", /refilled/), water: wt("scheme", /water/), put: wt("scheme", /put/), back: wt("scheme", /back/),
    count: B.count.start, about: wt("count", /about/), barrels3: wt("count", /barrels/), drained2: wt("count", /drained/), way: wt("count", /way/),
    value: B.value.start, worth: wt("value", /worth/), almost: wt("value", /almost/), about2: wt("value", /about/), times: wt("value", /times/), oil: wt("value", /oil/),
    caught: B.caught.start, noticed: wt("caught", /noticed/), inventory: wt("caught", /inventory/), check: wt("caught", /check/),
    court: B.court.start, got: wt("court", /got/), eight: wt("court", /eight/i), years: wt("court", /years/), prison: wt("court", /prison/),
    rev: B.reveal.start, strategic: wt("reveal", /strategic/), reserve: wt("reveal", /reserve/), of: wt("reveal", /^of$/), maple: wt("reveal", /maple/i), syrup: wt("reveal", /syrup/i),
  };
  // spoken amounts start just after the word before them (the transcript may only time the whole number)
  T.n18 = T.stole + 0.22; T.n95 = T.about + 0.3; T.n2000 = T.almost + 0.35; T.n20 = T.about2 + 0.18;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;
  const CY = 900; // centre of the stage

  // ---------- art ----------
  /** A steel drum, 200 x 280 at s = 1, centred on (x, y). level: liquid height 0..1 shown in cutaway (cut > 0). */
  function barrel(ctx, x, y, s, { a = 1, cut = 0, level = 1, liquid = C.gold, water = 0, leaf = 0, tint = 0, rot = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    const w = 200, h = 280;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, "#56685F"); g.addColorStop(0.35, "#B9C7C0"); g.addColorStop(0.6, "#8FA39A"); g.addColorStop(1, "#465850");
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    if (tint > 0) { ctx.globalAlpha *= 1; ctx.fillStyle = `rgba(200,116,30,${0.75 * tint})`; rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fill(); }
    // cutaway: the inside, with the liquid level
    if (cut > 0) {
      ctx.save(); ctx.globalAlpha *= cut;
      rrect(ctx, -w / 2 + 18, -h / 2 + 22, w - 36, h - 44, 16); ctx.fillStyle = "#0B1F17"; ctx.fill(); ctx.clip();
      const ih = h - 44, top = h / 2 - 22 - ih * level;
      if (level > 0.001) {
        ctx.fillStyle = water > 0 ? WATER : liquid; ctx.fillRect(-w / 2, top, w, ih * level + 4);
        ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-w / 2, top, w, 8);
      }
      ctx.restore();
    }
    // hoops and lid
    ctx.fillStyle = "rgba(3,16,11,.35)"; [-0.3, 0.3].forEach((k) => ctx.fillRect(-w / 2, k * h - 7, w, 14));
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -h / 2 + 4, w / 2 - 6, 16, 0, 0, 7); ctx.fillStyle = "#C9D4CE"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    if (leaf > 0) { mapleLeaf(ctx, 0, 6, 62 * ease.easeBackOut(leaf), C.white); }
    ctx.restore();
  }
  /** A generic maple leaf of radius r. */
  const LEAF = [[0, -1], [0.12, -0.72], [0.3, -0.8], [0.25, -0.45], [0.55, -0.56], [0.5, -0.38], [0.82, -0.38], [0.68, -0.2], [0.76, -0.06], [0.4, 0.06], [0.45, 0.22], [0.06, 0.16], [0.06, 0.55], [-0.06, 0.55], [-0.06, 0.16], [-0.45, 0.22], [-0.4, 0.06], [-0.76, -0.06], [-0.68, -0.2], [-0.82, -0.38], [-0.5, -0.38], [-0.55, -0.56], [-0.25, -0.45], [-0.3, -0.8], [-0.12, -0.72]];
  function mapleLeaf(ctx, x, y, r, color) {
    if (r <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.beginPath();
    LEAF.forEach(([px, py], i) => (i ? ctx.lineTo(px * r, py * r) : ctx.moveTo(px * r, py * r)));
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = Math.max(2, r * 0.06); ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** A warehouse: (x, y) = ground centre. door: 0 shut .. 1 open. */
  function warehouse(ctx, x, y, s, t, { a = 1, lock = 1, door = 0 } = {}) {
    if (s <= 0 || a <= 0) return;
    const w = 780, h = 440;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = "#2E5E49"; ctx.fillRect(-w / 2, -h, w, h); ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.18)"; for (let xx = -w / 2 + 20; xx < w / 2; xx += 40) ctx.fillRect(xx, -h, 8, h); // corrugation
    ctx.beginPath(); ctx.moveTo(-w / 2 - 40, -h); ctx.lineTo(0, -h - 150); ctx.lineTo(w / 2 + 40, -h); ctx.closePath(); ctx.fillStyle = "#1D4232"; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.strokeRect(-w / 2, -h, w, h);
    // windows
    ctx.fillStyle = "rgba(255,197,61,.55)"; [-280, -180, 180, 280].forEach((wx) => { rrect(ctx, wx - 36, -h + 60, 72, 50, 8); ctx.fill(); });
    // roller door (rolls up)
    const dw = 320, dh = 300;
    ctx.fillStyle = "#0B1F17"; ctx.fillRect(-dw / 2, -dh, dw, dh);
    const up = dh * (1 - door);
    ctx.fillStyle = "#B9C7C0"; ctx.fillRect(-dw / 2, -dh, dw, up);
    ctx.fillStyle = "rgba(3,16,11,.3)"; for (let yy = -dh + 22; yy < -dh + up; yy += 26) ctx.fillRect(-dw / 2, yy, dw, 6);
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(-dw / 2, -dh, dw, dh);
    // padlock
    if (lock > 0 && door < 0.1) {
      ctx.save(); ctx.translate(0, -60); ctx.scale(lock, lock);
      ctx.lineWidth = 12; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.arc(0, -26, 26, Math.PI, 0); ctx.stroke();
      rrect(ctx, -40, -26, 80, 64, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  /** Generic person (head + body), feet at (x, y). hat: a farmer's brim; cap: an inspector's cap. */
  function person(ctx, x, y, s, color, { a = 1, hat = false, cap = false } = {}) {
    if (s <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = color; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    rrect(ctx, -70, -200, 140, 200, 60); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -262, 60, 0, 7); ctx.fill(); ctx.stroke();
    if (hat) {
      ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(0, -300, 110, 22, 0, 0, 7); ctx.fill(); ctx.stroke();
      rrect(ctx, -52, -362, 104, 66, 20); ctx.fill(); ctx.stroke();
    }
    if (cap) {
      ctx.fillStyle = "#24543F"; rrect(ctx, -64, -340, 128, 52, 22); ctx.fill(); ctx.stroke();
      rrect(ctx, 10, -300, 90, 18, 9); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
  /** A stack of bills standing on baseY. */
  function cash(ctx, cx, baseY, w, h, a = 1) {
    if (h <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
    rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.clip();
    ctx.fillStyle = "rgba(3,16,11,.25)"; for (let yy = baseY - 16; yy > baseY - h; yy -= 16) ctx.fillRect(cx - w / 2, yy, w, 4);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, baseY - h / 2, w * 0.22, h * 0.3, 0, 0, 7); ctx.fillStyle = "rgba(3,16,11,.2)"; ctx.fill();
    text(ctx, "$", cx, baseY - h / 2 + 4, { font: FONT, size: h * 0.5, fill: "rgba(3,16,11,.55)" });
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rrect(ctx, cx - w / 2, baseY - h, w, h, 10); ctx.stroke();
    ctx.restore();
  }
  /** Big red cross drawn in two strokes (k: 0..1). */
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 30; ctx.strokeStyle = C.red; ctx.shadowColor = "rgba(255,81,72,.6)"; ctx.shadowBlur = 20;
    const k1 = clamp(k * 2), k2 = clamp(k * 2 - 1);
    ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * k1, y - r + 2 * r * k1); ctx.stroke();
    if (k2 > 0) { ctx.beginPath(); ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * k2, y - r + 2 * r * k2); ctx.stroke(); }
    ctx.restore();
  }
  /** Number in a dark box, centred (the only text on the stage at that moment). */
  function bigBox(ctx, str, x, y, k, { color = C.gold, size = 140, maxW = 760, edge = "rgba(255,197,61,.6)" } = {}) {
    if (k <= 0) return;
    const sz = Math.min(size, size * maxW / measure(ctx, str, FONT, size, 2));
    const w = measure(ctx, str, FONT, sz, 2) + 120, h = sz * 1.55;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 28); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = edge; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size: sz, fill: color, ls: 2 });
    ctx.restore();
  }
  /** Pancake stack with syrup, plate at (x, y). pour: 0..1 the syrup running down. */
  function pancakes(ctx, x, y, s, pour, t) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 230, 46, 0, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const py = -30 - i * 44;
      ctx.beginPath(); ctx.ellipse(0, py, 180, 40, 0, 0, 7); ctx.fillStyle = "#D99A4E"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, py - 10, 172, 32, 0, 0, 7); ctx.fillStyle = "#F0C27A"; ctx.fill();
    }
    // syrup on top and running down the sides
    const top = -30 - 4 * 44 - 10;
    ctx.fillStyle = AMBER; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, top, 150 * (0.4 + 0.6 * pour), 26 * (0.4 + 0.6 * pour), 0, 0, 7); ctx.fill();
    [-120, -40, 70, 135].forEach((dx, i) => { const len = 150 * clamp(pour * 1.4 - i * 0.12); if (len > 0) { rrect(ctx, dx - 13, top, 26, len, 13); ctx.fill(); } });
    // the pour from above
    const sw = 22 * (1 - clamp(pour * 1.6 - 1));
    if (sw > 1) { rrect(ctx, -sw / 2, top - 420, sw, 420, sw / 2); ctx.fill(); }
    ctx.fillStyle = C.gold; rrect(ctx, -26, top - 30, 18, 30, 9); ctx.fill(); // butter
    ctx.restore();
  }
  /** Flashlight beam from (x0, y0) to (x1, y1). */
  function beam(ctx, x0, y0, x1, y1, r, a) {
    if (a <= 0) return;
    const ang = Math.atan2(y1 - y0, x1 - x0), len = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x0, y0); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, len, 0); g.addColorStop(0, "rgba(255,240,180,.75)"); g.addColorStop(1, "rgba(255,240,180,.12)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(len, -r); ctx.lineTo(len, r); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ---------- layout ----------
  const GRID = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) GRID.push({ x: 155 + c * 110, y: 640 + r * 128, r, c });
  const ROW = [0, 1, 2, 3, 4].map((i) => ({ x: 220 + i * 160 })); // the stack in the store room
  const BAR_X = 340, OIL_X = 750, BASE = 1300, BW = 300; // the scale in beat 5

  function buckPos(t) {
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    // hook and how: in the lane at bottom left
    if (t < T.drained - 0.1) {
      const x = lerp(-20, 150, tw(t, 0, 0.7, out));
      return { x, y: 1330 - hop(T.n18, 50) - hop(T.one, 30) - hop(T.steady, 36) - hop(T.cash, 30), run: t < 0.9, look: [0.7, -0.8] };
    }
    // scheme: Buck runs after the gold as it drains into the tank on the right, then back
    if (t < T.count - 0.05) {
      const go = tw(t, T.drained - 0.1, T.barrels2 + 0.4, ease.easeSinInOut), ret = tw(t, T.put - 0.1, T.back + 0.3, ease.easeSinInOut);
      const x = lerp(150, 820, go * (1 - ret));
      return { x, y: 1330 - Math.sin(Math.PI * go) * 60 * (1 - ret) - hop(T.water, 30), run: (go > 0 && go < 1) || (ret > 0 && ret < 1), streaks: go > 0.15 && go < 0.85, look: ret > 0 ? [-0.8, -0.3] : [0.9, -0.2], flip: ret > 0 && ret < 1 };
    }
    // count: in the lane, hopping on the number and on "drained"
    if (t < T.value - 0.05) return { x: 150, y: 1330 - hop(T.n95, 44) - hop(T.drained2, 30), run: false, look: [0.6, -0.9] };
    // value: up onto the gold bar
    if (t < T.caught - 0.05) {
      const k = tw(t, T.value - 0.05, T.value + 0.55, out), arc = Math.sin(Math.PI * k) * 200;
      return { x: lerp(150, BAR_X, k), y: lerp(1330, BASE - BAR_H - 62, k) - arc - hop(T.n2000, 34) - hop(T.n20, 30) - hop(T.oil, 30), run: k < 1, look: t > T.n20 ? [1, 0.5] : [0.5, -0.6] };
    }
    // caught and court: back in the lane
    if (t < T.rev - 0.05) {
      const k = tw(t, T.caught - 0.05, T.caught + 0.5, out), arc = Math.sin(Math.PI * k) * 180;
      return { x: lerp(BAR_X, 150, k), y: lerp(BASE - BAR_H - 62, 1330, k) - arc - hop(T.check, 50) - hop(T.eight, 36), run: k < 1, look: [0.7, -0.6], shake: t > T.prison && t < T.prison + 0.4 };
    }
    // reveal: beside the pancakes, a jump on "maple"
    return { x: 150, y: 1330 - hop(T.strategic, 30) - hop(T.maple, 70), run: false, look: [0.8, -0.6] };
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.n18, 0.35) + 0.5 * bump(t, T.cash, 0.3) + 0.6 * bump(t, T.n95, 0.35) + 0.5 * bump(t, T.n2000, 0.3) + 0.6 * bump(t, T.check, 0.35) + 0.8 * bump(t, T.got + 0.1, 0.35) + 0.9 * bump(t, T.maple, 0.45);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n18, 0.5) + bump(t, T.one, 0.4) + bump(t, T.barrels, 0.4) + bump(t, T.steady, 0.4) + bump(t, T.cash, 0.4) + bump(t, T.water, 0.4) + bump(t, T.n95, 0.5) + bump(t, T.n2000, 0.5) + bump(t, T.n20, 0.4) + bump(t, T.check, 0.5) + bump(t, T.eight, 0.5) + bump(t, T.strategic, 0.4) + bump(t, T.maple, 0.7));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ===== beat 1: the padlocked warehouse, $18 MILLION =====
    const h1 = win(t, -1, T.how + 0.15, 0.1, 0.3);
    if (h1 > 0) {
      const gone = tw(t, T.how - 0.2, T.how + 0.25, inn);
      const s = 1.05 * (1 + 0.06 * bump(t, T.one, 0.45) + 0.05 * bump(t, T.wh, 0.45)) * (1 + 1.6 * gone);
      warehouse(ctx, 540, 1260 + 520 * gone, s, t, { a: h1 * (1 - gone), lock: 1 });
      bigBox(ctx, "$18 MILLION", 540, 570, pop(t, T.n18 - 0.05, 0.3) * (1 + 0.06 * bump(t, T.mil, 0.4)) * (1 - gone), { size: 130 });
    }
    // ===== beat 2: farmers roll barrels onto the stack; the price line goes flat =====
    const f2 = win(t, T.how - 0.15, T.scheme + 0.2, 0.25, 0.3);
    if (f2 > 0) {
      const out2 = tw(t, T.scheme - 0.15, T.scheme + 0.25, inn), dy = 1000 * out2 * out2;
      ctx.save(); ctx.globalAlpha = f2;
      // the stack: two rows of five; barrels arrive one after another from "Farmers" to "barrels"
      const n = 10 * tw(t, T.farmers - 0.1, T.barrels + 0.25, ease.easeSinOut);
      for (let i = 0; i < 10; i++) {
        const k = clamp(n - i); if (k <= 0) continue;
        const row = i < 5 ? 0 : 1, p = ROW[i % 5];
        barrel(ctx, p.x + 600 * (1 - ease.easeCubicOut(k)), 1170 - row * 300 + dy, 0.72, { a: clamp(k * 3), rot: 0.3 * (1 - k) });
      }
      // the farmer pushing them in from the right
      const fk = pop(t, T.farmers - 0.12, 0.3) * (1 - tw(t, T.price - 0.2, T.price + 0.1));
      person(ctx, 930 - 30 * Math.sin(t * 6), 1300 + dy, 0.62 * fk, C.paper, { hat: true });
      // the price line in a dark card: wobbles, then flat on "steady"
      const pk = pop(t, T.price - 0.15, 0.3);
      if (pk > 0) {
        ctx.save(); ctx.translate(540, 560 + dy); ctx.scale(pk, pk);
        rrect(ctx, -330, -120, 660, 240, 28); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.2)"; ctx.stroke();
        const amp = 70 * (1 - tw(t, T.steady - 0.08, T.steady + 0.35, out)) + 4 * bump(t, T.bad, 0.5) * 0;
        const col = amp > 20 ? C.red : C.green;
        ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 16;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const px = -270 + i * 13.5, py = amp * Math.sin(i * 0.75 + t * 3) * (0.6 + 0.4 * Math.sin(i * 0.31)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    }
    // ===== beat 3: no cash touched; one barrel drained, filled with water, put back =====
    const s3 = win(t, T.scheme - 0.1, T.count + 0.2, 0.2, 0.3);
    if (s3 > 0) {
      const out3 = tw(t, T.count - 0.15, T.count + 0.25, inn), dy = 1000 * out3 * out3;
      ctx.save(); ctx.globalAlpha = s3;
      // the cash: untouched, crossed out
      const cIn = pop(t, T.scheme - 0.05, 0.3), cOut = tw(t, T.drained - 0.25, T.drained + 0.1, inn);
      if (cOut < 1) {
        ctx.save(); ctx.translate(-900 * cOut * cOut, 0);
        ctx.save(); ctx.translate(540, 1000 + dy); ctx.scale(cIn, cIn); ctx.translate(-540, -1000 - dy);
        cash(ctx, 540, 1200 + dy, 420, 380);
        ctx.restore();
        cross(ctx, 540, 1010 + dy, 230, tw(t, T.cash - 0.1, T.cash + 0.3, out));
        ctx.restore();
      }
      // the barrel in cutaway: gold drains out (hose to a tank), water fills it, it slides back onto the stack
      const bIn = tw(t, T.drained - 0.2, T.drained + 0.2, back);
      if (bIn > 0) {
        const drain = tw(t, T.drained, T.refilled - 0.05, ease.easeSinInOut);
        const fill = tw(t, T.refilled, T.water + 0.4, ease.easeSinInOut);
        const away = tw(t, T.put - 0.05, T.back + 0.35, ease.easeCubicInOut);
        const bx = lerp(400, 300, away), by = lerp(980, 760, away) + dy, bs = lerp(1.45, 0.7, away);
        // the rest of the stack waiting at the top left, so "put back" has somewhere to go
        const st = tw(t, T.put - 0.3, T.put + 0.1);
        [140, 460].forEach((x0) => barrel(ctx, x0, 760 + dy, 0.7, { a: st * 0.9 }));
        // hose and tank (only while draining)
        const hoseA = tw(t, T.drained - 0.1, T.drained + 0.15) * (1 - tw(t, T.refilled - 0.1, T.refilled + 0.15));
        if (hoseA > 0) {
          ctx.save(); ctx.globalAlpha *= hoseA;
          ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.strokeStyle = C.ink;
          ctx.beginPath(); ctx.moveTo(bx + 60, by + 160); ctx.bezierCurveTo(bx + 220, by + 330, 640, 1280, 760, 1180); ctx.stroke();
          ctx.lineWidth = 14; ctx.strokeStyle = C.gold; ctx.setLineDash([30, 22]); ctx.lineDashOffset = -t * 240;
          ctx.beginPath(); ctx.moveTo(bx + 60, by + 160); ctx.bezierCurveTo(bx + 220, by + 330, 640, 1280, 760, 1180); ctx.stroke(); ctx.setLineDash([]);
          // the tank: fills as the barrel empties
          rrect(ctx, 760, 880, 220, 400, 30); ctx.fillStyle = "#0B1F17"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.save(); rrect(ctx, 778, 898, 184, 364, 20); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(760, 1262 - 364 * drain, 220, 364 * drain + 4); ctx.restore();
          ctx.restore();
        }
        // the water pours in from above
        const pourA = tw(t, T.refilled - 0.1, T.refilled + 0.1) * (1 - tw(t, T.water + 0.3, T.water + 0.5));
        if (pourA > 0) { ctx.save(); ctx.globalAlpha *= pourA; ctx.fillStyle = WATER; rrect(ctx, bx - 18, 430 + dy, 36, by - 430 - dy - 120 * bs + 20, 18); ctx.fill(); ctx.restore(); }
        const level = fill > 0 ? 0.85 * fill : 1 - drain;
        barrel(ctx, bx, by, bs * bIn, { cut: 1 - 0.85 * away, level, water: fill > 0 ? 1 : 0 });
      }
      ctx.restore();
    }
    // ===== beat 4: a wall of barrels, 9,500, drained =====
    const c4 = win(t, T.count - 0.1, T.value + 0.15, 0.2, 0.3);
    if (c4 > 0) {
      const gone = tw(t, T.value - 0.15, T.value + 0.2, inn), dy = 1100 * gone * gone;
      ctx.save(); ctx.globalAlpha = c4;
      const n = GRID.length * tw(t, T.count - 0.05, T.n95 - 0.1, ease.easeSinOut);
      const sweep = tw(t, T.drained2 - 0.2, T.way + 0.3, ease.easeSinInOut); // the drain sweeps across the wall
      GRID.forEach((g, i) => {
        const k = clamp(n - i); if (k <= 0) return;
        const pale = clamp(sweep * 10 - (g.c + g.r) * 0.7);
        barrel(ctx, g.x, g.y + dy, 0.4 * ease.easeBackOut(k), { cut: pale, level: 0.85, water: 1 });
      });
      bigBox(ctx, "9,500", 540, 960 + dy, pop(t, T.n95 - 0.06, 0.3) * (1 + 0.07 * bump(t, T.barrels3, 0.4)), { size: 170 });
      ctx.restore();
    }
    // ===== beat 5: one barrel's worth against a barrel of oil, to scale =====
    const v5 = win(t, T.value - 0.1, T.caught + 0.15, 0.2, 0.3);
    if (v5 > 0) {
      const gone = tw(t, T.caught - 0.15, T.caught + 0.2, inn), dy = 1100 * gone * gone;
      ctx.save(); ctx.globalAlpha = v5;
      const gh = BAR_H * tw(t, T.value - 0.05, T.n2000 + 0.1, out);
      rrect(ctx, BAR_X - BW / 2, BASE - gh + dy, BW, Math.max(1, gh), 18); ctx.fillStyle = C.gold; ctx.shadowColor = "rgba(255,197,61,.5)"; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      if (gh > 200) {
        const lk = pop(t, T.n2000 - 0.05, 0.3);
        ctx.save(); ctx.translate(BAR_X, BASE - BAR_H / 2 + dy); ctx.scale(lk, lk);
        text(ctx, "$2,000", 0, 0, { font: FONT, size: Math.min(80, 80 * (BW - 30) / measure(ctx, "$2,000", FONT, 80)), fill: C.ink });
        ctx.restore();
      }
      // a barrel of oil: one black block, then twenty stacked on "twenty"
      const oA = pop(t, T.about2 - 0.1, 0.25);
      const nOil = 1 + 19 * tw(t, T.n20, T.oil + 0.1, ease.easeSinIn);
      for (let i = 0; i < 20; i++) {
        const k = clamp(nOil - i); if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha *= oA * clamp(k * 2);
        rrect(ctx, OIL_X - BW / 2, BASE - (i + 1) * OIL_H - 60 * (1 - k) + dy, BW, OIL_H - 3, 8); ctx.fillStyle = "#1C1C1A"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#6B6B60"; ctx.stroke();
        ctx.restore();
      }
      chip(ctx, "OIL", OIL_X, BASE + 70 + dy, oA, { size: 56 });
      ctx.restore();
    }
    // ===== beat 6: the inventory check finds water =====
    const i6 = win(t, T.caught - 0.1, T.court + 0.15, 0.2, 0.3);
    if (i6 > 0) {
      const gone = tw(t, T.court - 0.15, T.court + 0.2, inn), dy = 1100 * gone * gone;
      ctx.save(); ctx.globalAlpha = i6;
      const pk = pop(t, T.caught - 0.05, 0.3);
      person(ctx, 380, 1290 + dy, 0.75 * pk, "#7FB8FF", { cap: true });
      // clipboard
      if (pk > 0) { ctx.save(); ctx.translate(480, 1110 + dy); ctx.rotate(-0.15); ctx.scale(pk, pk); rrect(ctx, -60, -80, 120, 160, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = "rgba(3,16,11,.35)"; [-40, -5, 30].forEach((yy) => ctx.fillRect(-40, yy, 80, 10)); ctx.restore(); }
      const open = tw(t, T.check - 0.1, T.check + 0.3, out);
      beam(ctx, 480, 1060 + dy, 720, 900 + dy, 160, tw(t, T.inventory - 0.2, T.inventory + 0.1) * (1 - 0.6 * open));
      barrel(ctx, 720, 900 + dy, 1.4 * (1 + 0.05 * bump(t, T.check, 0.4)), { cut: open, level: 0.85, water: 1 });
      // the splash
      for (let i = 0; i < 9; i++) {
        const u = clamp((t - T.check) / 0.9); if (u <= 0 || u >= 1) continue;
        const ang = -Math.PI / 2 + (i - 4) * 0.28, r = 260 * u;
        ctx.beginPath(); ctx.arc(720 + Math.cos(ang) * r, 700 + dy + Math.sin(ang) * r + 500 * u * u, 18 * (1 - u * 0.5), 0, 7); ctx.fillStyle = WATER; ctx.globalAlpha = i6 * (1 - u); ctx.fill();
      }
      ctx.restore();
    }
    // ===== beat 7: eight years =====
    const p7 = win(t, T.court - 0.1, T.rev + 0.15, 0.2, 0.3);
    if (p7 > 0) {
      const gone = tw(t, T.rev - 0.15, T.rev + 0.2, inn), dy = 1100 * gone * gone;
      ctx.save(); ctx.globalAlpha = p7;
      person(ctx, 540, 1300 + dy, 0.95 * pop(t, T.court - 0.05, 0.3), "#3C6E58");
      const bars = tw(t, T.got - 0.05, T.got + 0.25, ease.easeBounceOut || out);
      if (bars > 0) {
        const top = lerp(-200, 720, bars) + dy;
        ctx.fillStyle = "#9AA8A1"; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
        for (let i = 0; i < 6; i++) { rrect(ctx, 300 + i * 96 - 14, top, 28, 600, 14); ctx.fill(); ctx.stroke(); }
        rrect(ctx, 270, top - 10, 540, 34, 10); ctx.fill(); ctx.stroke();
        rrect(ctx, 270, top + 590, 540, 34, 10); ctx.fill(); ctx.stroke();
      }
      bigBox(ctx, "8 YEARS", 540, 560 + dy, pop(t, T.eight - 0.06, 0.3) * (1 + 0.06 * bump(t, T.years, 0.4)), { size: 140 });
      ctx.restore();
    }
    // ===== beat 8: the reserve, and what was in it =====
    const r8 = win(t, T.rev - 0.15, D + 1, 0.25, 0.3);
    if (r8 > 0) {
      ctx.save(); ctx.globalAlpha = r8;
      const rk = tw(t, T.rev - 0.15, T.rev + 0.35, out);
      const mk = tw(t, T.maple - 0.05, T.maple + 0.25, out); // the reveal
      // the reserve: a wall of barrels (gold-lit), turning amber with a leaf on "maple"
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        const k = clamp(rk * 2 - (r * 5 + c) * 0.06);
        barrel(ctx, 160 + c * 190, 1220 - r * 230 - 200 * mk * 0, 0.68 * ease.easeBackOut(k), { a: clamp(k * 2) * (1 - 0.55 * mk), tint: mk, leaf: tw(t, T.maple - 0.05 + (r * 5 + c) * 0.015, T.maple + 0.3 + (r * 5 + c) * 0.015) });
      }
      chip(ctx, "STRATEGIC RESERVE", 540, 560, pop(t, T.strategic - 0.08, 0.3) * (1 - mk), { size: 60, ...CHIP.gold });
      pancakes(ctx, 600, 1240, 1.15 * pop(t, T.maple - 0.08, 0.32), tw(t, T.maple, T.syrup + 0.5, ease.easeSinOut), t);
      bigBox(ctx, "MAPLE SYRUP", 540, 545, pop(t, T.maple - 0.06, 0.3) * (1 + 0.06 * bump(t, T.syrup, 0.4)), { size: 130, color: C.gold });
      ctx.restore();
    }

    const b = buckPos(t);
    drawBuck(ctx, b.x + (b.shake ? 8 * Math.sin(t * 40) : 0), b.y, { s: 0.28, t, run: b.run, look: b.look, streaks: !!b.streaks, flip: !!b.flip });
    ctx.restore();
    // the headline stays outside the camera moves, so a punch-in never crops it
    if (!bare) headline(ctx, "ONE WAREHOUSE", "$18 MILLION STOLEN", 1, { k2: 1 + 0.06 * bump(t, T.n18, 0.5) });
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.n18 - 0.06, type: "thud" }, { t: T.one - 0.05, type: "pop" },
    { t: T.how - 0.15, type: "whoosh", dur: 0.45 },
    ...Array.from({ length: 5 }, (_, i) => ({ t: T.farmers + i * ((T.barrels - T.farmers) / 5), type: "swish" })),
    { t: T.price - 0.15, type: "pop" }, { t: T.steady - 0.08, type: "rise", dur: 0.5 },
    { t: T.scheme - 0.1, type: "whoosh", dur: 0.45 }, { t: T.cash - 0.1, type: "thud" },
    { t: T.drained - 0.15, type: "whoosh", dur: 0.5 }, { t: T.refilled - 0.1, type: "swish" }, { t: T.water - 0.05, type: "pop" }, { t: T.put - 0.05, type: "swish" },
    { t: T.count - 0.1, type: "whoosh", dur: 0.45 }, { t: T.count + 0.2, type: "rise", dur: 1.2 }, { t: T.n95 - 0.06, type: "thud" }, { t: T.drained2 - 0.2, type: "swish" },
    { t: T.value - 0.1, type: "whoosh", dur: 0.45 }, { t: T.n2000 - 0.05, type: "pop" }, { t: T.n20, type: "rise", dur: 0.9 }, { t: T.oil - 0.05, type: "pop" },
    { t: T.caught - 0.1, type: "whoosh", dur: 0.45 }, { t: T.inventory - 0.2, type: "swish" }, { t: T.check - 0.05, type: "thud" },
    { t: T.court - 0.1, type: "whoosh", dur: 0.45 }, { t: T.got - 0.02, type: "thud" }, { t: T.eight - 0.06, type: "pop" },
    { t: T.rev - 0.15, type: "whoosh", dur: 0.5 }, { t: T.strategic - 0.08, type: "pop" }, { t: T.maple - 0.08, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
