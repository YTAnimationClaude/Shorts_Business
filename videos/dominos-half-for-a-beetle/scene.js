// Domino's started with two brothers. One traded his half away (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: the business as one pizza cut into two equal halves (Tom 50%, James 50%, to scale).
// James's half carries a hanging tag that shows "?" until the last line, where it becomes the used Volkswagen Beetle.
// Scale and figures:
//   Pizza: two halves of one circle, 50 / 50.
//   $900 borrowed in 1960 = nine $100 bills, one slab each.
//   Stores: 7,186 U.S. + 14,956 international = 22,142 at December 28, 2025 (fiscal 2025 results); the field draws 22,142 dots, one per store.
//   Sales: global retail sales $20,126.8 million in fiscal 2025 = "over $20 billion". Not drawn as a quantity (no comparison): a card carries it.
// No dollar value is put on James's half or on the car. No logos: Domino's is plain text on a generic shop sign; the car is a generic round-backed small car.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // pepperoni and sauce red that reads on cream
const CHEESE = "#F7DC8A";
const DEG = Math.PI / 180;
const NSTORES = 22142;

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    started: wt("hook", /started/), two: wt("hook", /two/), brothers: wt("hook", /brothers/), one: wt("hook", /One/), traded: wt("hook", /traded/), half: wt("hook", /half/), away: wt("hook", /away/),
    buy: B.buy.start, y1960: wt("buy", /1960/), tom: wt("buy", /Tom/), james: wt("buy", /James/), borrowed: wt("buy", /borrowed/), n900: wt("buy", /900/), bought: wt("buy", /bought/), tiny: wt("buy", /tiny/), pizza: wt("buy", /pizza/), ypsi: wt("buy", /Ypsilanti/), mich: wt("buy", /Michigan/),
    split: B.split.start, owned: wt("split", /owned/), fifty: wt("split", /fifty/), tomS: wt("split", /Tom/), ran: wt("split", /ran/), jamesS: wt("split", /James/), day: wt("split", /day/), mail: wt("split", /mail/),
    out: B.out.start, eight: wt("out", /eight/), months: wt("out", /months/), account: wt("out", /account/), jamesO: wt("out", /James/), wanted: wt("out", /wanted/), outW: wt("out", /^out/), business: wt("out", /business/),
    rename: B.rename.start, took: wt("rename", /took/), brothersR: wt("rename", /brother/), halfR: wt("rename", /half/), y1965: wt("rename", /1965/), renamed: wt("rename", /renamed/), shopR: wt("rename", /shop/), dominos: wt("rename", /Domino/),
    today: B.today.start, dominosT: wt("today", /Domino/), more: wt("today", /more/), n22k: wt("today", /22,000/), stores: wt("today", /stores/), y2025: wt("today", /2025/), rang: wt("today", /rang/), n20: wt("today", /\$20/), billion: wt("today", /billion/), sales: wt("today", /sales/),
    reveal: B.reveal.start, halfV: wt("reveal", /half/), jamesV: wt("reveal", /James/), got: wt("reveal", /got/), used: wt("reveal", /used/), vw: wt("reveal", /Volkswagen/), beetle: wt("reveal", /Beetle/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- art ----------
  // pepperoni positions in units of R, (x, y) from the centre, right half; the left half mirrors them. Kept clear of the label spot (0.45R, 0).
  const PEP = [[0.2, -0.66], [0.58, -0.5], [0.8, -0.12], [0.72, 0.38], [0.36, 0.66], [0.13, 0.3], [0.2, -0.28]];
  const PEPL = [[-0.24, -0.62], [-0.62, -0.46], [-0.82, 0.08], [-0.66, 0.46], [-0.3, 0.7], [-0.14, 0.24], [-0.2, -0.3]];
  /** One half of the pizza. side: 1 right, -1 left. Drawn around (cx, cy), the centre of the whole pizza. */
  function halfPizza(ctx, cx, cy, R, side, { dx = 0, dy = 0, rot = 0, alpha = 1, glow = 0, dim = 0 } = {}) {
    if (alpha <= 0) return;
    const a0 = side > 0 ? -90 : 90, a1 = side > 0 ? 90 : 270;
    const hx = cx + dx + side * R * 0.42, hy = cy + dy; // pivot: the half's centroid
    ctx.save(); ctx.globalAlpha *= alpha;
    ctx.translate(hx, hy); ctx.rotate(rot); ctx.translate(-hx, -hy);
    const ox = cx + dx, oy = cy + dy;
    const shape = (r) => { ctx.beginPath(); ctx.moveTo(ox, oy - r); ctx.arc(ox, oy, r, a0 * DEG, a1 * DEG); ctx.closePath(); };
    if (glow > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 60 * glow; shape(R + 6); ctx.fillStyle = `rgba(255,197,61,${0.5 * glow})`; ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14; shape(R); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
    shape(R); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    shape(R * 0.85); ctx.fillStyle = CHEESE; ctx.fill();
    (side > 0 ? PEP : PEPL).forEach(([px, py], i) => {
      ctx.beginPath(); ctx.arc(ox + px * R, oy + py * R, R * (0.085 + 0.012 * (i % 3)), 0, 7); ctx.fillStyle = RED; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    });
    if (dim > 0) { shape(R); ctx.fillStyle = `rgba(3,11,8,${0.55 * dim})`; ctx.fill(); }
    ctx.restore();
  }
  /** Label centred on a half (side 1 right, -1 left). */
  function halfLabel(ctx, cx, cy, R, side, str, k, dx = 0, dy = 0) {
    if (k <= 0) return;
    const x = cx + dx + side * R * 0.45, y = cy + dy;
    const size = Math.min(R * 0.27, R * 0.27 * (R * 0.7) / measure(ctx, str, FONT, R * 0.27));
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    text(ctx, str, 0, 0, { font: FONT, size, fill: C.ink, stroke: C.paper, sw: 10 });
    ctx.restore();
  }
  /** The cut down the middle, drawn top to bottom with k. */
  function cutLine(ctx, cx, cy, R, k) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - R - 20); ctx.lineTo(cx, cy - R - 20 + (2 * R + 40) * clamp(k)); ctx.stroke(); ctx.restore();
  }
  /** A generic round-backed small car (no badge), centred on (0, 0), about 360 x 200. */
  function car(ctx, t, k) {
    if (k <= 0) return;
    ctx.save(); ctx.scale(k, k); ctx.lineJoin = "round";
    // body: one round dome over a low skirt
    ctx.beginPath();
    ctx.moveTo(-175, 40); ctx.bezierCurveTo(-180, -10, -150, -40, -110, -48);
    ctx.bezierCurveTo(-80, -130, 80, -135, 115, -50);
    ctx.bezierCurveTo(160, -40, 182, -5, 178, 40); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // windows
    ctx.beginPath(); ctx.moveTo(-82, -52); ctx.bezierCurveTo(-60, -110, -10, -112, -6, -110); ctx.lineTo(-6, -52); ctx.closePath(); ctx.fillStyle = C.bgA; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -110); ctx.bezierCurveTo(40, -110, 76, -90, 88, -52); ctx.lineTo(6, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
    // fenders and wheels
    [-105, 105].forEach((x) => {
      ctx.beginPath(); ctx.arc(x, 40, 58, Math.PI, 0); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
      ctx.save(); ctx.translate(x, 48); ctx.rotate(t * 3);
      ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
      ctx.fillStyle = C.ink; ctx.fillRect(-3, -14, 6, 10); ctx.restore();
    });
    // bumper and lamp
    rrect(ctx, -190, 30, 26, 14, 6); ctx.fillStyle = "#9FB3AA"; ctx.fill(); rrect(ctx, 166, 30, 26, 14, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(160, -2, 11, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -50); ctx.lineTo(-6, 30); ctx.lineWidth = 4; ctx.stroke(); // door line
    ctx.restore();
  }
  /** The tag hanging from James's half: "?" until the answer, then the car. */
  function tag(ctx, x, y, k, from, { carK = 0, t = 0, label = 0 } = {}) {
    if (k <= 0) return;
    const w = lerp(240, 520, carK), h = lerp(210, label > 0 ? 400 : 330, carK);
    if (from) { // string from the half to the tag's hole
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(from[0], from[1]);
      ctx.bezierCurveTo(from[0] + 30, from[1] + 50, x - 20, y - h / 2 - 60, x, y - h / 2 + 30); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.035 * Math.sin(t * 2.2)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -h / 2 + 30, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    if (carK < 1) text(ctx, "?", 0, 18, { font: FONT, size: 140 * (1 + 0.05 * Math.sin(t * 4)) * (1 - carK), fill: C.gold, alpha: 1 - carK });
    if (carK > 0) {
      const cy = label > 0 ? -10 : 30;
      ctx.save(); ctx.translate(0, cy); car(ctx, t, 1.1 * carK); ctx.restore();
      if (label > 0) {
        const s = Math.min(64, 64 * (w - 60) / measure(ctx, "USED BEETLE", FONT, 64, 1));
        text(ctx, "USED BEETLE", 0, h / 2 - 58, { font: FONT, size: s * label, fill: C.gold, ls: 1 });
      }
    }
    ctx.restore();
  }
  /** The shop: a small storefront, 500 x 440, centred on (x, y) at its middle. sign: [old, new, flip 0..1]. */
  function shop(ctx, x, y, s, t, { flip = 0, sizeBump = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + sizeBump), s * (1 - 0.6 * sizeBump));
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -250, -150, 500, 370, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rrect(ctx, -250, -150, 500, 370, 14); ctx.stroke();
    // awning stripes
    const n = 8, aw = 540 / n;
    for (let i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(-270 + i * aw, -70); ctx.lineTo(-270 + (i + 1) * aw, -70); ctx.lineTo(-270 + (i + 1) * aw, -20);
      ctx.arc(-270 + (i + 0.5) * aw, -20, aw / 2, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = i % 2 ? C.paper : C.green; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    }
    // door and window (a pizza in the window, no lettering)
    rrect(ctx, 70, 30, 120, 190, 10); ctx.fillStyle = C.bgA; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(170, 125, 9, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    rrect(ctx, -210, 30, 240, 140, 10); ctx.fillStyle = "#1E4A3C"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-90, 100, 48, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-90, 100, 38, 0, 7); ctx.fillStyle = CHEESE; ctx.fill();
    [[-104, 88], [-76, 92], [-92, 116]].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fillStyle = RED; ctx.fill(); });
    // the sign: flips over on the rename
    const sy = -210, fk = Math.abs(Math.cos(Math.PI * clamp(flip)));
    ctx.save(); ctx.translate(0, sy); ctx.scale(1, Math.max(0.02, fk));
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; rrect(ctx, -270, -62, 540, 124, 20); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.gold; rrect(ctx, -270, -62, 540, 124, 20); ctx.stroke();
    const str = flip < 0.5 ? "DOMINICK'S" : "DOMINO'S";
    const size = Math.min(86, 86 * 470 / measure(ctx, str, FONT, 86, 2));
    text(ctx, str, 0, 4, { font: FONT, size, fill: flip < 0.5 ? C.paper : C.gold, ls: 2 });
    ctx.restore();
    ctx.restore();
  }
  /** One $100 bill seen edge-on: a slab 170 x 20. */
  function slab(ctx, x, y) {
    rrect(ctx, x - 85, y - 10, 170, 20, 5); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(x - 14, y - 10, 28, 20); ctx.strokeRect(x - 14, y - 10, 28, 20);
  }
  function pin(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-46, -60, -46, -110, 0, -112); ctx.bezierCurveTo(46, -110, 46, -60, 0, 0); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -72, 16, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function envelope(ctx, x, y, k, rot = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -95, -62, 190, 124, 12); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-95, -58); ctx.lineTo(0, 8); ctx.lineTo(95, -58); ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(48, -44, 32, 36); // stamp
    ctx.restore();
  }
  function calendar(ctx, x, y, k, n) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rrect(ctx, -200, -210, 400, 420, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -200, -210, 400, 420, 30); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(-200, -210, 400, 110); ctx.restore();
    [-120, 120].forEach((rx) => { rrect(ctx, rx - 12, -236, 24, 60, 12); ctx.fillStyle = C.ink; ctx.fill(); });
    text(ctx, "MONTHS", 0, -152, { font: FONT, size: 62, fill: C.white, ls: 4 });
    text(ctx, String(n), 0, 60, { font: FONT, size: 250, fill: C.ink });
    ctx.restore();
  }
  // the 22,142 stores: a field of dots, filled from the centre outwards
  const FIELD = (() => {
    const x0 = 90, x1 = 990, y0 = 470, y1 = 1250, cols = 168, rows = Math.ceil(NSTORES / cols);
    const dx = (x1 - x0) / cols, dy = (y1 - y0) / rows, pts = [];
    for (let i = 0; i < NSTORES; i++) { const c = i % cols, r = Math.floor(i / cols); pts.push([x0 + (c + 0.5) * dx, y0 + (r + 0.5) * dy]); }
    const cx = 540, cy = (y0 + y1) / 2;
    pts.forEach((p) => { p.push(Math.hypot((p[0] - cx) / 450, (p[1] - cy) / 390) + 0.03 * Math.sin(p[0] * 0.37 + p[1] * 0.71)); });
    pts.sort((a, b) => a[2] - b[2]);
    return { pts, r: Math.min(dx, dy) * 0.36, dx, dy };
  })();

  // ---------- timeline ----------
  // where the whole pizza sits [cx, cy, R]
  const pizzaGeo = (t) => keys(t, [
    [0, [540, 760, 265]], [T.buy - 0.1, [540, 760, 265]],
    [T.split - 0.1, [540, 790, 280]], [T.out - 0.1, [540, 790, 280]],
    [T.jamesO - 0.15, [430, 780, 250]], [T.rename + 0.6, [430, 780, 250]],
    [T.reveal - 0.1, [400, 720, 230]],
  ]);
  const pizzaA = (t) => (1 - tw(t, T.buy - 0.1, T.buy + 0.2))
    + tw(t, T.split - 0.15, T.split + 0.2) * (1 - tw(t, T.out - 0.1, T.out + 0.2))
    + tw(t, T.jamesO - 0.2, T.jamesO + 0.1) * (1 - tw(t, T.y1965 - 0.2, T.y1965 + 0.15))
    + tw(t, T.reveal - 0.1, T.reveal + 0.2);
  const shopA = (t) => tw(t, T.buy - 0.1, T.buy + 0.25) * (1 - tw(t, T.split - 0.2, T.split + 0.1))
    + tw(t, T.y1965 - 0.2, T.y1965 + 0.15) * (1 - tw(t, T.dominosT - 0.3, T.dominosT));

  function buck(ctx, t) {
    let x, y = 1365, s = 0.26, run = false, look = [0.7, -0.6], flip = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.buy) {
      x = lerp(-90, 150, tw(t, 0, 1.1, out)); run = t < 1.1;
      y -= hop(T.two) + hop(T.traded, 0.4, 55);
    } else if (t < T.split) { // carries the $900 to the shop
      const k = tw(t, T.n900 - 0.3, T.n900 + 0.6); x = lerp(150, 880, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.y1960) + hop(T.bought, 0.4, 50) + hop(T.mich);
    } else if (t < T.today) {
      const k = tw(t, T.split - 0.1, T.split + 0.6); x = lerp(880, 150, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.fifty) + hop(T.eight, 0.4, 50) + hop(T.outW + 0.1, 0.4, 50) + hop(T.took) + hop(T.dominos, 0.4, 55);
    } else if (t < T.reveal) {
      x = 150; y -= hop(T.n22k, 0.4, 50) + hop(T.billion, 0.45, 60);
    } else {
      const k = tw(t, T.reveal, T.reveal + 0.5); x = lerp(150, 120, k);
      y -= hop(T.jamesV) + hop(T.vw, 0.4, 50) + hop(T.beetle, 0.45, 60);
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.traded, 0.35) + 0.7 * bump(t, T.n900, 0.35) + 0.6 * bump(t, T.outW, 0.3) + 0.8 * bump(t, T.dominos, 0.35) + bump(t, T.n22k, 0.4) + bump(t, T.billion, 0.45) + 1.2 * bump(t, T.vw, 0.45) + 0.8 * bump(t, T.beetle, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.two, 0.35) + bump(t, T.traded) + bump(t, T.y1960) + bump(t, T.n900) + bump(t, T.fifty) + bump(t, T.mail, 0.35) + bump(t, T.eight) + bump(t, T.outW) + bump(t, T.took) + bump(t, T.y1965) + bump(t, T.dominos) + bump(t, T.n22k, 0.5) + bump(t, T.billion, 0.5) + bump(t, T.halfV, 0.35) + 1.4 * bump(t, T.vw, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "DOMINO'S: TWO BROTHERS", "ONE TRADED HIS HALF AWAY", 1, { size: 104, k2: 1 + 0.1 * bump(t, T.traded) });

    // ===== the pizza: hook, split, out, rename, reveal =====
    const pa = clamp(pizzaA(t));
    if (pa > 0) {
      const [cx, cy0, R0] = pizzaGeo(t), cy = cy0 + Math.sin(t * 1.2) * 5;
      const R = R0 * (1 + 0.04 * bump(t, T.started, 0.4));
      let tagFree = false, rdx = 0, rdy = 0, rrot = 0, ldx = 0, glow = 0, dimR = 0, cut = 1, tagK = 0, tagCar = 0, tagLabel = 0, labels = null, tagAt = null;
      if (t < T.buy) { // hook: the two halves; one slides away with a "?" tag
        cut = tw(t, T.two - 0.1, T.brothers + 0.2);
        const sep = tw(t, T.two - 0.05, T.brothers + 0.15, out) * 14;
        ldx = -sep; rdx = sep + 150 * tw(t, T.traded - 0.05, T.half + 0.25, back); rrot = 0.16 * tw(t, T.traded - 0.05, T.half + 0.25, out); rdy = -20 * tw(t, T.traded, T.half + 0.2);
        glow = tw(t, T.traded - 0.1, T.traded + 0.2);
        tagK = pop(t, T.away - 0.1, 0.3); tagAt = [cx + rdx + R * 0.5, 1150];
      } else if (t < T.out + 0.1) { // split: 50/50, Tom and James
        cut = tw(t, T.fifty - 0.2, T.fifty + 0.25);
        const sep = 14 * tw(t, T.fifty - 0.1, T.fifty + 0.3, out); ldx = -sep; rdx = sep;
        dimR = 0.6 * tw(t, T.day - 0.1, T.mail + 0.1);
        labels = { l: "50%", r: "50%", k: pop(t, T.fifty + 0.05, 0.3) };
      } else if (t < T.y1965 + 0.15) { // James wants out; his half goes to Tom; the "?" stays with James
        const goOut = tw(t, T.outW - 0.1, T.outW + 0.35, back), back2 = tw(t, T.took - 0.1, T.halfR + 0.1, out);
        ldx = -14 * (1 - back2); rdx = 14 + 240 * goOut * (1 - back2) - 14 * back2; rrot = 0.18 * goOut * (1 - back2); rdy = -30 * goOut * (1 - back2);
        glow = tw(t, T.outW - 0.1, T.outW + 0.2) * (1 - back2);
        labels = { l: back2 < 0.5 ? "50%" : "100%", r: "50%", k: back2 < 0.5 ? 1 - 2 * back2 : 2 * back2 - 1, merged: back2 >= 0.5 };
        tagK = pop(t, T.halfR - 0.05, 0.3); tagAt = [cx + 254 + R * 0.5, cy + 10]; tagFree = true; // the half went to Tom; James is left with the "?"
      } else { // reveal: his half, and what he got for it
        cut = 1; ldx = -10;
        const lift = tw(t, T.halfV - 0.1, T.halfV + 0.3, back); rdx = 10 + 70 * lift; rrot = 0.08 * lift; rdy = -10 * lift;
        glow = tw(t, T.halfV - 0.1, T.halfV + 0.25);
        tagK = pop(t, T.got - 0.1, 0.3) * (1 + 0.08 * bump(t, T.used, 0.3)) * (1 + 0.1 * bump(t, T.vw + 0.15, 0.45)) * (1 + 0.06 * bump(t, T.beetle, 0.4));
        tagCar = tw(t, T.vw - 0.05, T.vw + 0.25, back); tagLabel = pop(t, T.beetle - 0.05, 0.3);
        tagAt = [lerp(cx + rdx + R * 0.5, 640, tagCar), lerp(1130, 1150, tagCar)];
      }
      ctx.save(); ctx.globalAlpha = pa;
      halfPizza(ctx, cx, cy, R, -1, { dx: ldx });
      halfPizza(ctx, cx, cy, R, 1, { dx: rdx, dy: rdy, rot: rrot, glow, dim: dimR });
      if (cut < 1) cutLine(ctx, cx, cy, R, cut);
      if (labels && labels.k > 0) {
        if (labels.merged) { // one label for the whole pizza
          ctx.save(); ctx.translate(cx, cy); ctx.scale(labels.k, labels.k);
          text(ctx, "100%", 0, 0, { font: FONT, size: R * 0.36, fill: C.ink, stroke: C.paper, sw: 12 }); ctx.restore();
        } else {
          halfLabel(ctx, cx, cy, R, -1, labels.l, labels.k, ldx);
          halfLabel(ctx, cx, cy, R, 1, labels.r, labels.k * (1 - (labels.merged ? 1 : 0)), rdx, rdy);
        }
      }
      // names under the halves (split and out beats)
      if (t >= T.split && t < T.y1965 + 0.15) {
        const fadeAll = clamp(1 - (t - T.y1965 + 0.2) / 0.2);
        const tk = pop(t, T.tomS - 0.05, 0.3) * (1 - tw(t, T.eight - 0.3, T.eight - 0.05)) + (t > T.jamesO - 0.2 ? clamp((t - T.jamesO + 0.2) / 0.2) * fadeAll : 0);
        const jk = pop(t, T.jamesS - 0.05, 0.3) * (1 - tw(t, T.eight - 0.3, T.eight - 0.05)) + (t > T.jamesO - 0.2 ? clamp((t - T.jamesO + 0.2) / 0.2) * fadeAll : 0);
        const merge = tw(t, T.took - 0.1, T.halfR + 0.1, out);
        chip(ctx, "TOM", lerp(cx - R * 0.5 + ldx, cx, merge), cy + R + 70, clamp(tk) * (1 + 0.1 * bump(t, T.took, 0.4)), { size: 52, ...CHIP.paper });
        const jx = t < T.out ? cx + R * 0.5 + rdx : cx + 254 + R * 0.5; // James stays where his half went
        chip(ctx, "JAMES", t < T.out ? jx : lerp(cx + R * 0.5 + 14, jx, tw(t, T.outW - 0.1, T.outW + 0.35, back)), cy + R + 70, clamp(jk), { size: 52, ...CHIP.paper });
        // Tom runs the shop (a small shop pin over his half); James delivers mail (an envelope over his)
        const ek = pop(t, T.mail - 0.25, 0.3) * (1 - tw(t, T.out - 0.15, T.out + 0.1));
        envelope(ctx, cx + R * 0.55 + rdx, cy - R - 30 + Math.sin(t * 3) * 6, ek * 0.8, 0.12);
      }
      if (tagK > 0 && tagAt) tag(ctx, tagAt[0], tagAt[1], tagK, tagFree ? null : [cx + rdx + R * 0.55, cy + rdy + R * 0.8], { carK: tagCar, t, label: tagLabel });
      ctx.restore();
    }

    // ===== the shop: 1960 and 1965 =====
    const sa = clamp(shopA(t));
    if (sa > 0) {
      const first = t < T.split;
      const enter = first ? tw(t, T.buy - 0.1, T.buy + 0.4, out) : 1;
      const shrink = !first ? tw(t, T.today - 0.1, T.dominosT, ease.easeCubicIn) : 0;
      const sx0 = first ? 440 : 540, sy0 = first ? 860 : 860;
      ctx.save(); ctx.globalAlpha = sa;
      shop(ctx, sx0, lerp(1500, sy0, enter) + Math.sin(t * 1.3) * 4, lerp(first ? 0.86 : 1, 0.05, shrink), t, {
        flip: first ? 0 : tw(t, T.dominos - 0.3, T.dominos + 0.05),
        sizeBump: first ? -0.12 * bump(t, T.tiny, 0.45) : 0.06 * bump(t, T.dominos + 0.05, 0.4),
      });
      if (first) {
        chip(ctx, "1960", sx0, 520, pop(t, T.y1960 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1960 + 0.2, 0.4)), { size: 64, ...CHIP.gold });
        pin(ctx, sx0 + 200, 640 - 40 * (1 - tw(t, T.ypsi - 0.2, T.ypsi + 0.1, ease.easeBounceOut)), pop(t, T.ypsi - 0.2, 0.25));
        // $900 = nine $100 bills from Buck to the shop, stacked beside it
        if (t > T.n900 - 0.4) {
          for (let i = 0; i < 9; i++) {
            const t0 = lerp(T.n900 - 0.4, T.n900 + 0.35, i / 8), k = tw(t, t0, t0 + 0.4); if (t < t0) continue;
            const bx = 870, by = 1160 - i * 21;
            ctx.save(); const fx = lerp(150, bx, k), fy = lerp(1330, by, k) - Math.sin(Math.PI * k) * 160; slab(ctx, fx, fy); ctx.restore();
          }
          const lk = pop(t, T.n900 + 0.3, 0.3);
          if (lk > 0) text(ctx, "$900", 870, 1160 - 9 * 21 - 50, { font: FONT, size: 72 * lk * (1 + 0.1 * bump(t, T.bought, 0.4)), fill: C.gold, stroke: C.ink, sw: 12 });
        }
      } else {
        chip(ctx, "1965", 540, 540, pop(t, T.y1965 - 0.05, 0.3) * (1 - tw(t, T.today - 0.1, T.today + 0.15)), { size: 64, ...CHIP.gold });
      }
      ctx.restore();
    }

    // ===== eight months =====
    const calK = pop(t, T.out - 0.05, 0.3) * (1 - tw(t, T.jamesO - 0.3, T.jamesO - 0.05));
    if (calK > 0) calendar(ctx, 540, 820, calK * (1 + 0.08 * bump(t, T.months, 0.35)), Math.round(lerp(1, 8, tw(t, T.eight - 0.15, T.months + 0.1))));

    // ===== today: 22,142 stores, $20 billion =====
    const fA = win(t, T.today - 0.05, T.reveal + 0.05, 0.2, 0.3);
    if (fA > 0) {
      const grow = tw(t, T.dominosT - 0.1, T.stores + 0.1, ease.easeCubicIn);
      const n = Math.round(NSTORES * grow), dimF = tw(t, T.y2025 - 0.1, T.y2025 + 0.3);
      ctx.save(); ctx.globalAlpha = fA * (1 - 0.6 * dimF);
      ctx.fillStyle = C.green;
      const r = FIELD.r * (1 + 0.3 * bump(t, T.stores, 0.4));
      for (let i = 0; i < n; i++) { const p = FIELD.pts[i]; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }
      ctx.restore();
      // the count, centred on the field
      const ck = pop(t, T.n22k - 0.1, 0.3) * (1 - tw(t, T.y2025 - 0.1, T.y2025 + 0.15));
      if (ck > 0) {
        const num = Math.round(NSTORES * tw(t, T.n22k - 0.1, T.stores + 0.1, out)).toLocaleString("en-US");
        ctx.save(); ctx.globalAlpha = fA; ctx.translate(540, 860); ctx.scale(ck * (1 + 0.08 * bump(t, T.stores, 0.4)), ck * (1 + 0.08 * bump(t, T.stores, 0.4)));
        ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; rrect(ctx, -330, -150, 660, 300, 34); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.lineWidth = 8; ctx.strokeStyle = C.green; ctx.stroke();
        text(ctx, num, 0, -30, { font: FONT, size: 140, fill: C.white });
        text(ctx, "STORES", 0, 88, { font: FONT, size: 64, fill: C.green, ls: 6 });
        ctx.restore();
      }
      // $20 billion in sales, 2025
      const yk = pop(t, T.y2025 - 0.05, 0.3);
      if (yk > 0) {
        const sk = pop(t, T.n20 - 0.05, 0.3);
        ctx.save(); ctx.globalAlpha = fA; ctx.translate(540, 860);
        const s = 1 + 0.08 * bump(t, T.billion, 0.45); ctx.scale(s, s);
        ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; rrect(ctx, -360, -190, 720, 380, 34); ctx.fillStyle = "rgba(3,16,11,.95)"; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
        chip(ctx, "2025", 0, -100, yk, { size: 60, ...CHIP.paper });
        if (sk > 0) {
          const v = Math.round(20 * tw(t, T.n20 - 0.05, T.billion + 0.15, out));
          text(ctx, `$${v} BILLION`, 0, 40, { font: FONT, size: 92 * sk, fill: C.gold });
          text(ctx, "IN SALES", 0, 130, { font: FONT, size: 52 * pop(t, T.sales - 0.1, 0.3), fill: C.paper, ls: 4 });
        }
        ctx.restore();
      }
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.two - 0.05, type: "swish" }, { t: T.traded - 0.05, type: "whoosh", dur: 0.4 }, { t: T.away - 0.1, type: "pop" },
    { t: T.buy - 0.1, type: "whoosh", dur: 0.5 }, { t: T.y1960 - 0.05, type: "pop" }, { t: T.n900 - 0.4, type: "rise", dur: 0.8 }, { t: T.ypsi - 0.2, type: "thud" },
    { t: T.split - 0.15, type: "whoosh", dur: 0.4 }, { t: T.fifty - 0.2, type: "swish" }, { t: T.fifty + 0.05, type: "pop" }, { t: T.tomS - 0.05, type: "pop" }, { t: T.jamesS - 0.05, type: "pop" }, { t: T.mail - 0.25, type: "pop" },
    { t: T.out - 0.05, type: "pop" }, { t: T.eight - 0.15, type: "beep" }, { t: T.outW - 0.1, type: "whoosh", dur: 0.4 }, { t: T.halfR - 0.05, type: "pop" },
    { t: T.took - 0.1, type: "swish" }, { t: T.y1965 - 0.05, type: "pop" }, { t: T.dominos - 0.3, type: "whoosh", dur: 0.35 }, { t: T.dominos + 0.05, type: "thud" },
    { t: T.dominosT - 0.1, type: "rise", dur: Math.max(0.5, T.stores - T.dominosT + 0.2) }, { t: T.n22k - 0.1, type: "thud" },
    { t: T.y2025 - 0.05, type: "pop" }, { t: T.n20 - 0.05, type: "rise", dur: Math.max(0.4, T.billion - T.n20 + 0.2) }, { t: T.billion, type: "thud" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.4 }, { t: T.got - 0.1, type: "pop" }, { t: T.vw - 0.05, type: "thud" }, { t: T.beetle - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
