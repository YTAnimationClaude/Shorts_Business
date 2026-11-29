// Jeff Bezos' parents put $245,573 into Amazon (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard, one picture at a time:
//   hook    the parents' check to Amazon, $245,573 counting up in its amount box
//   garage  the check flies into a garage near Seattle (1995): books inside, an empty screen (no website yet)
//   odds    a dial drawn to scale: 70% red (lose it all), 30% green
//   bought  a share certificate: 1.4 MILLION SHARES
//   ipo     1997: a gold $18 tag on the certificate
//   split   one share splits 2, 3, 2 and 20 ways: a grid of exactly 240 squares, x240
//   grow    two bars to scale: 1.4 million against 343 million (1 : 240)
//   unknown the tall bar disappears into fog under a "?"
//   reveal  back to the check: its amount box shows "?", then MORE THAN $80 BILLION
// Arithmetic: 582,528 + 847,716 = 1,430,244 shares; x 240 = 343,258,560; x $254.12 (close, Nov 27, 2026) = $87.23 billion -> "more than $80 billion".
// No Amazon logo or product: the company is a garage and the plain word AMAZON on the check.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const DEG = Math.PI / 180;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    parents: wt("hook", /parents/), put: wt("hook", /put/), amt: wt("hook", /245/), into: wt("hook", /into/), amazon: wt("hook", /Amazon/),
    garage: B.garage.start, y1995: wt("garage", /1995/), amazon2: wt("garage", /Amazon/), bookstore: wt("garage", /bookstore/), garageW: wt("garage", /garage/), seattle: wt("garage", /Seattle/), website: wt("garage", /website/), yet: wt("garage", /yet/),
    odds: B.odds.start, investors: wt("odds", /investors/), n70: wt("odds", /70/), chance: wt("odds", /chance/), lose: wt("odds", /lose/), all: wt("odds", /all/),
    bought: B.bought.start, boughtW: wt("bought", /bought/), n14: wt("bought", /1\.4/), million: wt("bought", /million/), shares: wt("bought", /shares/), anyway: wt("bought", /anyway/),
    ipo: B.ipo.start, y1997: wt("ipo", /1997/), publicW: wt("ipo", /public/), n18: wt("ipo", /18/), share: wt("ipo", /share/),
    split: B.split.start, every: wt("split", /every/), splitW: wt("split", /split/), n240: wt("split", /240/),
    grow: B.grow.start, g14: wt("grow", /1\.4/), now: wt("grow", /now/), n343: wt("grow", /343/), gmillion: wt("grow", /million/, 1),
    unknown: B.unknown.start, nobody: wt("unknown", /Nobody/), family: wt("unknown", /family/), kept: wt("unknown", /kept/),
    reveal: B.reveal.start, keptR: wt("reveal", /kept/), every2: wt("reveal", /every/), bet: wt("reveal", /bet/), worth: wt("reveal", /worth/), n80: wt("reveal", /80/), billion: wt("reveal", /billion/), today: wt("reveal", /today/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- art ----------
  /** A handwritten signature, drawn left to right with k. */
  function scribble(ctx, x, y, w, seed, k, color = C.ink) {
    if (k <= 0) return;
    const n = 40, m = Math.max(2, Math.floor(n * clamp(k)));
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i < m; i++) {
      const u = i / (n - 1), px = x - w / 2 + u * w + Math.sin(u * 31 + seed) * 10;
      const py = y + Math.sin(u * 19 + seed * 2) * 20 * (1 - Math.abs(u - 0.4)) + Math.cos(u * 7 + seed) * 7;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke(); ctx.restore();
  }
  /** The parents' check, 900 x 460, centred on (x, y): payee on top, the amount box centred under it, the signature at the bottom right. */
  function check(ctx, x, y, s, rot, { lines, boxK = 1, sig = 1, payee = 1 } = {}) {
    const w = 900, h = 460;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip(); ctx.fillStyle = C.green; ctx.fillRect(-w / 2, -h / 2, w, 26); ctx.fillRect(-w / 2, h / 2 - 26, w, 26); ctx.restore();
    if (payee > 0) text(ctx, "AMAZON", 0, -140, { font: FONT, size: 66, fill: C.ink, alpha: payee, ls: 4 });
    ctx.fillStyle = "rgba(3,16,11,.45)"; ctx.fillRect(-220, -98, 440, 5);
    scribble(ctx, 250, 162, 220, 2.1, sig);
    if (boxK > 0 && lines) {
      const bw = Math.min(800, Math.max(420, ...lines.map((l) => measure(ctx, l.str, FONT, l.size, 1) + 90))), lh = lines.reduce((a, l) => a + l.size * 1.15, 0), bh = Math.max(170, lh + 50);
      ctx.save(); ctx.translate(0, 22); ctx.scale(boxK, boxK);
      ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      rrect(ctx, -bw / 2, -bh / 2, bw, bh, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
      let yy = -lh / 2;
      lines.forEach((l) => { yy += l.size * 0.575; text(ctx, l.str, 0, yy + 4, { font: FONT, size: l.size, fill: l.fill, ls: 1 }); yy += l.size * 0.575; });
      ctx.restore();
    }
    ctx.restore();
  }
  /** A garage near Seattle: walls, gold roof, a roll-up door (open 0..1) with shelves of books behind it. */
  function garage(ctx, x, y, k, open, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-330, -120); ctx.lineTo(0, -330); ctx.lineTo(330, -120); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.fillStyle = C.paper; ctx.fillRect(-290, -122, 580, 400); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-330, -120); ctx.lineTo(0, -330); ctx.lineTo(330, -120); ctx.closePath(); ctx.stroke();
    // opening
    const ox = -220, oy = -60, ow = 440, oh = 338;
    ctx.fillStyle = "#0B1F18"; ctx.fillRect(ox, oy, ow, oh);
    // shelves of books
    const cols = ["#FF5148", "#2BE38A", "#FFC53D", "#F4EEDC", "#6FB7FF"];
    for (let r = 0; r < 3; r++) {
      const sy = oy + 100 + r * 100;
      ctx.fillStyle = "#8A6A2A"; ctx.fillRect(ox + 20, sy, ow - 40, 12);
      let bx = ox + 30, i = 0;
      while (bx < ox + ow - 50) {
        const bwid = 22 + ((i * 37 + r * 11) % 18), bh = 56 + ((i * 23 + r * 7) % 22);
        ctx.fillStyle = cols[(i + r * 2) % cols.length]; ctx.fillRect(bx, sy - bh, bwid, bh);
        ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(bx + bwid - 4, sy - bh, 4, bh);
        bx += bwid + 4; i++;
      }
    }
    // roll-up door
    const dh = oh * (1 - clamp(open));
    if (dh > 0) {
      ctx.fillStyle = "#C9C2AE"; ctx.fillRect(ox, oy, ow, dh);
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4;
      for (let yy = oy + 40; yy < oy + dh; yy += 42) { ctx.beginPath(); ctx.moveTo(ox, yy); ctx.lineTo(ox + ow, yy); ctx.stroke(); }
      ctx.fillStyle = C.ink; ctx.fillRect(ox + ow / 2 - 40, oy + dh - 22, 80, 10);
    }
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.strokeRect(ox, oy, ow, oh);
    ctx.restore();
  }
  /** An old computer screen with nothing on it: no website yet. */
  function screen(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.05);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -150, -120, 300, 230, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.paper; ctx.fillRect(-40, 110, 80, 40); rrect(ctx, -100, 146, 200, 22, 8); ctx.fill();
    rrect(ctx, -124, -96, 248, 180, 10); ctx.fillStyle = "#0B1F18"; ctx.fill();
    // empty page: a blinking cursor and a red cross
    if (Math.sin(t * 9) > 0) { ctx.fillStyle = C.green; ctx.fillRect(-96, -72, 16, 28); }
    ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-40, -36); ctx.lineTo(40, 44); ctx.moveTo(40, -36); ctx.lineTo(-40, 44); ctx.stroke();
    ctx.restore();
  }
  /** The odds as a dial drawn to scale: red 70% (lose it all), green 30%. */
  function dial(ctx, cx, cy, R, redK, greenK, labK, pulse) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.stroke(); ctx.restore();
    const wedge = (a0, a1, k, color, r = R) => {
      if (k <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0 * DEG, (a0 + (a1 - a0) * k) * DEG); ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = color; ctx.fill();
      ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    };
    wedge(-90, 162, redK, C.red, R * (1 + 0.04 * pulse)); // 70% = 252 degrees
    wedge(162, 270, greenK, C.green); // 30% = 108 degrees
    if (labK > 0) {
      const at = (deg, r) => [cx + Math.cos(deg * DEG) * r, cy + Math.sin(deg * DEG) * r];
      let [x, y] = at(36, R * 0.5); text(ctx, "70%", x, y, { font: FONT, size: R * 0.34 * (1 + 0.1 * pulse), fill: C.white, stroke: C.ink, sw: 12, alpha: clamp(redK * 3 - 2) * labK });
      [x, y] = at(216, R * 0.62); text(ctx, "30%", x, y, { font: FONT, size: R * 0.19, fill: C.ink, alpha: clamp(greenK * 3 - 2) * labK });
    }
  }
  /** A share certificate, 760 x 500: ornate border, gold seal, the number of shares large and centred. */
  function certificate(ctx, x, y, s, rot, numK, numStr) {
    const w = 760, h = 500;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = C.green; rrect(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 12); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.4)"; rrect(ctx, -w / 2 + 40, -h / 2 + 40, w - 80, h - 80, 8); ctx.stroke();
    // guilloche corners
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx * (w / 2 - 62), sy * (h / 2 - 62), 20, 0, 7); ctx.strokeStyle = C.green; ctx.lineWidth = 6; ctx.stroke(); });
    if (numK > 0) {
      text(ctx, numStr, 0, -40, { font: FONT, size: 94 * (0.8 + 0.2 * numK), fill: C.ink, alpha: clamp(numK * 2) });
      text(ctx, "SHARES", 0, 62, { font: FONT, size: 62, fill: C.green, alpha: clamp(numK * 2), stroke: C.ink, sw: 6, ls: 6 });
    }
    // gold seal
    ctx.save(); ctx.translate(w / 2 - 110, h / 2 - 100); ctx.rotate(-0.2);
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 50 : 60; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  /** A gold price tag with a string to (sx, sy); text centred in it. */
  function tag(ctx, x, y, str, size, k, from) {
    if (k <= 0) return;
    const w = Math.max(240, measure(ctx, str, FONT, size, 1) + 110), h = size * 1.15 + 60;
    if (from) { ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.quadraticCurveTo((from[0] + x) / 2, from[1] - 120, x - w / 2 + 40, y - h / 2 + 30); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.06); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 40, -h / 2 + 30, 11, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, str, 0, 6, { font: FONT, size, fill: C.gold, ls: 1 });
    ctx.restore();
  }
  /** One share splitting: n squares laid out in a cols x rows grid inside a box of side S centred on (cx, cy). */
  const STAGES = [[1, 1], [2, 1], [3, 2], [4, 3], [16, 15]]; // 1, 2, 6, 12, 240 squares
  function shares(ctx, cx, cy, S, stage, k) {
    const [cols, rows] = STAGES[stage], gapR = stage === 4 ? 0.14 : 0.1;
    const cell = Math.min(S / cols, S / rows), side = cell * (1 - gapR);
    const x0 = cx - (cols * cell) / 2, y0 = cy - (rows * cell) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, kk = stage === 4 ? clamp(k * 2.5 - (i / 240) * 1.2) : k;
      if (kk <= 0) continue;
      const px = x0 + c * cell + cell / 2, py = y0 + r * cell + cell / 2, sd = side * (0.6 + 0.4 * kk);
      ctx.save(); ctx.globalAlpha *= clamp(kk * 2);
      rrect(ctx, px - sd / 2, py - sd / 2, sd, sd, Math.max(3, sd * 0.12)); ctx.fillStyle = C.gold; ctx.fill();
      if (sd > 20) { ctx.lineWidth = Math.max(2, sd * 0.05); ctx.strokeStyle = C.ink; ctx.stroke(); }
      ctx.restore();
    }
  }
  /** Fog over the top of the tall bar. */
  function fog(ctx, x, y0, y1, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k;
    for (let i = 0; i < 9; i++) {
      const fx = x + Math.sin(t * 0.8 + i * 1.7) * 90, fy = lerp(y0, y1, i / 8) + Math.cos(t * 0.6 + i) * 20, r = 150 + (i % 3) * 40;
      const g = ctx.createRadialGradient(fx, fy, 10, fx, fy, r); g.addColorStop(0, "rgba(205,215,208,.55)"); g.addColorStop(1, "rgba(205,215,208,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- timeline ----------
  // check: hook, flies into the garage, comes back for the reveal
  const checkA = (t) => (1 - tw(t, T.amazon2 - 0.2, T.amazon2 + 0.2)) + tw(t, T.reveal - 0.15, T.reveal + 0.25);
  const checkGeo = (t) => keys(t, [
    [0, [540, 840, 0.98, -0.03]], [T.garage, [540, 840, 0.98, -0.03]], [T.y1995, [540, 760, 0.62, 0.08]], [T.amazon2, [540, 990, 0.18, 0.4]],
    [T.reveal - 0.15, [540, 900, 0.9, -0.03]], [T.reveal + 0.3, [540, 860, 0.98, -0.03]],
  ]);
  const garageA = (t) => win(t, T.garage + 0.05, T.odds + 0.05, 0.3, 0.3);
  const dialA = (t) => win(t, T.odds - 0.1, T.bought + 0.15, 0.3, 0.35);
  const certA = (t) => win(t, T.bought - 0.05, T.split + 0.1, 0.3, 0.3);
  const gridA = (t) => win(t, T.split - 0.05, T.grow + 0.15, 0.25, 0.3);
  const barsA = (t) => win(t, T.grow - 0.05, T.reveal + 0.05, 0.3, 0.3);

  function buck(ctx, t) {
    let x = 160, y = 1335, s = 0.26, run = false, look = [0.8, -0.7], flip = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    const path_ = [
      [0, -100], [1.1, 170], [T.amt - 0.3, 170], [T.amt + 0.4, 760], [T.garage, 760], [T.amazon2 - 0.3, 760], [T.amazon2 + 0.4, 540],
      [T.odds, 540], [T.odds + 0.5, 150], [T.bought, 150], [T.anyway - 0.1, 150], [T.anyway + 0.4, 900], [T.split, 900], [T.split + 0.5, 160],
      [T.grow, 160], [T.n343 - 0.1, 160], [T.n343 + 0.6, 770], [T.unknown, 770], [T.unknown + 0.5, 300], [T.reveal, 300], [T.reveal + 0.5, 150],
    ];
    let i = 0; while (i < path_.length - 1 && path_[i + 1][0] <= t) i++;
    const a = path_[i], b = path_[Math.min(i + 1, path_.length - 1)];
    const k = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 1;
    x = lerp(a[1], b[1], ease.easeCubicInOut(k)); run = a[1] !== b[1] && k > 0 && k < 1; flip = run && b[1] < a[1];
    y = 1335 - hop(T.parents, 0.35, 40) - hop(T.amt + 0.4, 0.4, 50) - hop(T.y1995) - hop(T.website, 0.35, 30) - hop(T.n70, 0.4, 55) - hop(T.lose, 0.3, 30) - hop(T.n14) - hop(T.n18, 0.4, 50)
      - hop(T.n240, 0.4, 60) - hop(T.gmillion, 0.45, 70) - hop(T.kept, 0.35, 30) - hop(T.n80, 0.45, 60);
    if (t > T.odds && t < T.bought) look = [0.3, -0.9];
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && Math.abs(b[1] - a[1]) > 400 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.amt + 0.6, 0.35) + 0.6 * bump(t, T.garageW, 0.3) + 0.8 * bump(t, T.lose, 0.35) + 0.7 * bump(t, T.n18, 0.3) + bump(t, T.n240, 0.4) + bump(t, T.gmillion, 0.4) + 1.2 * bump(t, T.billion, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.parents, 0.35) + bump(t, T.amt, 0.5) + bump(t, T.y1995) + bump(t, T.garageW) + bump(t, T.website) + bump(t, T.n70) + bump(t, T.lose, 0.35) + bump(t, T.n14) + bump(t, T.anyway, 0.35) + bump(t, T.y1997) + bump(t, T.n18) + bump(t, T.splitW) + bump(t, T.n240) + bump(t, T.n343, 0.5) + bump(t, T.kept, 0.35) + bump(t, T.worth, 0.35) + 1.4 * bump(t, T.n80, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "BEZOS' PARENTS PUT", "$245,573 INTO AMAZON", 1, { size: 104, k2: 1 + 0.08 * bump(t, T.amt, 0.5) });

    // ===== garage, 1995 =====
    const ga = garageA(t);
    if (ga > 0) {
      ctx.save(); ctx.globalAlpha = ga;
      const gy = lerp(1300, 900, tw(t, T.garage, T.garage + 0.5, out)) + Math.sin(t * 1.2) * 4;
      garage(ctx, 470, gy, 0.95 * (1 + 0.05 * bump(t, T.garageW, 0.4)), tw(t, T.bookstore - 0.2, T.bookstore + 0.5, out), t);
      const yk = pop(t, T.y1995 - 0.05, 0.3);
      if (yk > 0) chip(ctx, "1995", 470, 560, yk * (1 + 0.1 * bump(t, T.y1995 + 0.2, 0.4)), { size: 70, ...CHIP.gold });
      screen(ctx, 860, 1020, pop(t, T.website - 0.1, 0.3) * (1 + 0.08 * bump(t, T.yet, 0.35)), t);
      ctx.restore();
    }

    // ===== the check: hook and reveal =====
    const ca = clamp(checkA(t));
    if (ca > 0) {
      const [cx, cy, cs, cr] = checkGeo(t);
      const inReveal = t >= T.reveal - 0.15;
      let lines;
      if (!inReveal) {
        lines = [{ str: "$245,573", size: 100, fill: C.gold }];
      } else if (t < T.keptR) lines = [{ str: "$245,573", size: 100, fill: C.gold }];
      else if (t < T.n80 - 0.05) lines = [{ str: "?", size: 150 * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold }];
      else lines = [{ str: "MORE THAN", size: 46, fill: C.paper }, { str: `$${Math.round(80 * tw(t, T.n80 - 0.05, T.billion, out))} BILLION`, size: 92, fill: C.gold }];
      const boxK = inReveal
        ? (t < T.n80 - 0.05 ? 1 + 0.08 * bump(t, T.keptR, 0.3) : (0.85 + 0.15 * pop(t, T.n80 - 0.05, 0.3)) * (1 + 0.1 * bump(t, T.billion + 0.2, 0.45)))
        : (0.9 + 0.1 * pop(t, T.amt - 0.15, 0.3)) * (1 + 0.1 * bump(t, T.into, 0.4));
      ctx.save(); ctx.globalAlpha = ca;
      check(ctx, cx, cy + Math.sin(t * 1.3) * 5, cs * (1 + 0.04 * bump(t, T.amazon, 0.4)), cr, { lines, boxK, sig: inReveal ? 1 : tw(t, T.parents - 0.2, T.put + 0.5), payee: 1 });
      ctx.restore();
    }

    // ===== the odds: 70 / 30 =====
    const da = dialA(t);
    if (da > 0) {
      ctx.save(); ctx.globalAlpha = da;
      const R = 290 * (1 + 0.04 * bump(t, T.chance, 0.4)) * lerp(0.6, 1, tw(t, T.odds - 0.1, T.odds + 0.4, back));
      const redK = tw(t, T.n70 - 0.3, T.n70 + 0.3, out), greenK = tw(t, T.chance - 0.1, T.chance + 0.3, out);
      const pulse = bump(t, T.lose, 0.4) + bump(t, T.all, 0.4);
      dial(ctx, 540, 880 + Math.sin(t * 1.2) * 5, R, redK, greenK, 1, pulse);
      ctx.restore();
    }

    // ===== the certificate: 1.4 million shares, $18 in 1997 =====
    const cea = certA(t);
    if (cea > 0) {
      const enter = tw(t, T.bought - 0.05, T.bought + 0.4, out);
      const cg = keys(t, [[T.bought, [540, 860, 0.98]], [T.ipo, [540, 860, 0.98]], [T.ipo + 0.4, [500, 920, 0.86]]]);
      ctx.save(); ctx.globalAlpha = cea;
      const numK = pop(t, T.n14 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.million, 0.4));
      certificate(ctx, cg[0], lerp(1500, cg[1], enter) + Math.sin(t * 1.3) * 5, cg[2] * (1 + 0.05 * bump(t, T.anyway, 0.4)), -0.03 + 0.008 * Math.sin(t), numK, "1.4 MILLION");
      const yk = pop(t, T.y1997 - 0.05, 0.3);
      if (yk > 0) chip(ctx, "1997", 540, 580, yk * (1 + 0.1 * bump(t, T.y1997 + 0.2, 0.4)), { size: 70, ...CHIP.gold });
      const tk = pop(t, T.n18 - 0.1, 0.3) * (1 + 0.1 * bump(t, T.share, 0.4));
      tag(ctx, 800, 1190, "$18", 110, tk, [cg[0] + 260, cg[1] + 150]);
      ctx.restore();
    }

    // ===== one share splits into 240 =====
    const gra = gridA(t);
    if (gra > 0) {
      ctx.save(); ctx.globalAlpha = gra;
      const s1 = T.splitW - 0.05, s2 = s1 + 0.12, s3 = s2 + 0.12, s4 = T.n240 - 0.05;
      const stage = t < s1 ? 0 : t < s2 ? 1 : t < s3 ? 2 : t < s4 ? 3 : 4;
      const st0 = [T.split - 0.05, s1, s2, s3, s4][stage];
      const k = stage === 4 ? tw(t, st0, st0 + 0.6) : 0.5 + 0.5 * pop(t, st0, 0.2);
      const S = 640 * (1 + 0.04 * bump(t, T.every, 0.4));
      if (stage === 4 && k < 1) { ctx.save(); ctx.globalAlpha *= 1 - k; shares(ctx, 540, 860, S, 3, 1); ctx.restore(); } // the 12 fade as the 240 appear: never an empty frame
      shares(ctx, 540, 860, S, stage, stage === 0 ? pop(t, T.split - 0.05, 0.3) : k);
      const xk = pop(t, T.n240 + 0.1, 0.3);
      if (xk > 0) chip(ctx, "×240", 540, 860, xk * 1.25 * (1 + 0.1 * bump(t, T.n240 + 0.4, 0.4)), { size: 110, ...CHIP.gold });
      ctx.restore();
    }

    // ===== 1.4 million vs 343 million, to scale; then the fog =====
    const ba = barsA(t);
    if (ba > 0) {
      ctx.save(); ctx.globalAlpha = ba;
      const base = 1250, HMAX = 700, hSmall = HMAX / 240; // 1 : 240
      const grow = tw(t, T.n343 - 0.2, T.gmillion + 0.3, ease.easeCubicInOut);
      const xs = 330, xb = 750, bw = 220;
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(140, base, 800, 6);
      // small bar (a sliver: 1.4 million)
      const sk = pop(t, T.g14 - 0.1, 0.3);
      if (sk > 0) {
        ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 20; ctx.fillStyle = C.gold; ctx.fillRect(xs - bw / 2, base - Math.max(3, hSmall), bw, Math.max(3, hSmall)); ctx.restore();
        text(ctx, "1.4 MILLION", xs, base - 70, { font: FONT, size: 56 * sk, fill: C.white, stroke: C.ink, sw: 12 });
      }
      // tall bar (343 million)
      if (grow > 0) {
        const hh = HMAX * grow;
        ctx.save(); ctx.shadowColor = C.green; ctx.shadowBlur = 24; ctx.fillStyle = C.green; ctx.fillRect(xb - bw / 2, base - hh, bw, hh); ctx.restore();
        ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.strokeRect(xb - bw / 2, base - hh, bw, hh);
        const n = Math.round(1.4 + (343 - 1.4) * grow);
        const fogK = tw(t, T.nobody - 0.1, T.family + 0.2);
        text(ctx, `${n} MILLION`, xb, base - hh - 60, { font: FONT, size: 64 * (1 + 0.12 * bump(t, T.gmillion, 0.4)), fill: C.green, stroke: C.ink, sw: 12, alpha: 1 - fogK });
        // nobody knows how many they kept: the top of the bar goes into fog under a "?"
        if (fogK > 0) {
          fog(ctx, xb, base - HMAX - 40, base - 120, fogK, t);
          text(ctx, "?", xb, base - HMAX * 0.62, { font: FONT, size: 260 * (0.8 + 0.2 * pop(t, T.nobody, 0.3)) * (1 + 0.1 * bump(t, T.kept, 0.4)), fill: C.gold, stroke: C.ink, sw: 16, alpha: fogK });
        }
      }
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.parents - 0.1, type: "swish" }, { t: T.amt - 0.15, type: "rise", dur: Math.max(0.5, T.into - T.amt) }, { t: T.amt + 0.6, type: "thud" },
    { t: T.garage, type: "whoosh", dur: 0.5 }, { t: T.y1995 - 0.05, type: "pop" }, { t: T.bookstore - 0.2, type: "swish" }, { t: T.garageW, type: "thud" }, { t: T.website - 0.1, type: "pop" },
    { t: T.odds - 0.1, type: "whoosh", dur: 0.4 }, { t: T.n70 - 0.3, type: "rise", dur: 0.6 }, { t: T.lose, type: "thud" },
    { t: T.bought - 0.05, type: "whoosh", dur: 0.4 }, { t: T.n14 - 0.1, type: "pop" }, { t: T.anyway, type: "swish" },
    { t: T.y1997 - 0.05, type: "pop" }, { t: T.n18 - 0.1, type: "pop" },
    { t: T.split - 0.05, type: "whoosh", dur: 0.4 }, { t: T.splitW - 0.05, type: "pop" }, { t: T.n240 - 0.05, type: "rise", dur: 0.6 }, { t: T.n240 + 0.1, type: "thud" },
    { t: T.grow - 0.05, type: "whoosh", dur: 0.4 }, { t: T.g14 - 0.1, type: "pop" }, { t: T.n343 - 0.2, type: "rise", dur: Math.max(0.6, T.gmillion - T.n343 + 0.5) }, { t: T.gmillion, type: "thud" },
    { t: T.nobody - 0.1, type: "swish" }, { t: T.kept, type: "pop" },
    { t: T.reveal - 0.15, type: "whoosh", dur: 0.45 }, { t: T.keptR, type: "pop" }, { t: T.n80 - 0.05, type: "rise", dur: Math.max(0.4, T.billion - T.n80 + 0.1) },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
