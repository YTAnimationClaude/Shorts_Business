// Apple's third founder sold his share for $800 (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: the founding partnership as a pie drawn to scale (Jobs 45%, Wozniak 45%, Wayne 10%),
// with Wayne's gold slice carrying a price tag: "$800" in the first line, "?" in the last line until the answer.
// Scale:
//   Pie: 45 / 45 / 10 percent of the circle (162, 162 and 36 degrees).
//   Bills: one slab = one $100 bill. $800 = 8 slabs, $1,500 = 15 slabs, same slab height, so the towers are to scale with each other.
//   The 2011 auction ($1,594,500) and the reveal are not drawn as bills (16,000 and 5 billion slabs): a stamp and the tag carry them.
// Reveal arithmetic: $355.58 (close, Nov 25, 2026) x 14,532,182,000 shares (10-K cover, Oct 23, 2026) = $5,167.4 billion; 10% = $516.7 billion -> "more than $500 billion".
// No Apple logo or product: the company is a plain pie; the contract reads "Apple Computer Co.", the partnership's name.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const DEG = Math.PI / 180;
const A = { gold: [-90, -54], jobs: [-54, 108], woz: [108, 270] }; // degrees, clockwise from the top: 10%, 45%, 45%

function mix(a, b, k) { // two #rrggbb colours
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(k)))).join(",")})`;
}

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    third: wt("hook", /third/), sold: wt("hook", /sold/), share: wt("hook", /share/), n800: wt("hook", /800/),
    start: B.start.start, april: wt("start", /April/), y1976: wt("start", /1976/), jobs: wt("start", /Jobs/), woz: wt("start", /Wozniak/), signed: wt("start", /signed/), partnership: wt("start", /partnership/), thirdman: wt("start", /third/), wayne: wt("start", /Wayne/),
    split: B.split.start, j45: wt("split", /45/), wozS: wt("split", /Wozniak/), w45: wt("split", /45/, 1), wayneS: wt("split", /Wayne/), n10: wt("split", /10/), deciding: wt("split", /deciding/), vote: wt("split", /vote/),
    risk: B.risk.start, every: wt("risk", /every/), owes: wt("risk", /owes/), debts: wt("risk", /debts/), said: wt("risk", /said/), only: wt("risk", /only/), assets: wt("risk", /assets/), lose: wt("risk", /lose/),
    exit: B.exit.start, twelve: wt("exit", /Twelve/), days: wt("exit", /days/), signedOut: wt("exit", /signed/), out: wt("exit", /out/), e800: wt("exit", /800/),
    more: B.more.start, took: wt("more", /took/), n1500: wt("more", /1,500/), claim: wt("more", /claim/),
    auction: B.auction.start, y2011: wt("auction", /2011/), papers: wt("auction", /papers/), soldA: wt("auction", /sold/), auctionW: wt("auction", /auction/), m16: wt("auction", /1\.6/), million: wt("auction", /million/),
    reveal: B.reveal.start, ten: wt("reveal", /Ten/), apple: wt("reveal", /Apple/), today: wt("reveal", /today/), worth: wt("reveal", /worth/), n500: wt("reveal", /500/), billion: wt("reveal", /billion/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- art ----------
  /** The founding partnership as a pie, to scale. o: { fill: {gold, jobs, woz} 0..1 sweep, explode, absorb (gold slice turns partners' green), labels, dim, check }. */
  function pie(ctx, cx, cy, R, t, o) {
    const f = o.fill || { gold: 1, jobs: 1, woz: 1 };
    const wedge = (a0, a1, k, color, dx = 0, dy = 0, alpha = 1) => {
      if (k <= 0) return;
      ctx.save(); ctx.globalAlpha *= alpha;
      ctx.beginPath(); ctx.moveTo(cx + dx, cy + dy); ctx.arc(cx + dx, cy + dy, R, a0 * DEG, (a0 + (a1 - a0) * k) * DEG); ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = color; ctx.fill();
      ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    };
    // empty plate under the slices
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.stroke(); ctx.restore();
    const dim = o.dim || 0;
    wedge(...A.jobs, f.jobs, C.green, 0, 0, 1 - 0.55 * dim);
    wedge(...A.woz, f.woz, C.paper, 0, 0, 1 - 0.55 * dim);
    const ex = (o.explode || 0) * (1 - (o.absorb || 0)), ga = -72 * DEG, gdx = Math.cos(ga) * ex, gdy = Math.sin(ga) * ex;
    wedge(...A.gold, f.gold, o.absorb ? mix(C.gold, C.green, o.absorb) : C.gold, gdx, gdy);
    const la = o.labels || 0;
    if (la > 0) {
      const at = (deg, r) => [cx + Math.cos(deg * DEG) * r, cy + Math.sin(deg * DEG) * r];
      const lab = (str, x, y, size, fill, a, maxW) => { const s = Math.min(size, size * maxW / measure(ctx, str, FONT, size)); text(ctx, str, x, y, { font: FONT, size: s, fill, alpha: a }); };
      const nl = o.names ?? 1, jk = clamp((f.jobs - 0.6) * 3) * la * nl, wk = clamp((f.woz - 0.6) * 3) * la * nl, gk = clamp((f.gold - 0.6) * 3) * la * (1 - (o.absorb || 0));
      let [x, y] = at(27, R * 0.5); lab("JOBS", x, y - R * 0.13, R * 0.16, C.ink, jk * (1 - 0.5 * dim), R * 0.7); lab("45%", x, y + R * 0.1, R * 0.24, C.ink, jk * (1 - 0.5 * dim), R * 0.7);
      [x, y] = at(189, R * 0.5); lab("WOZNIAK", x, y - R * 0.13, R * 0.16, C.ink, wk * (1 - 0.5 * dim), R * 0.72); lab("45%", x, y + R * 0.1, R * 0.24, C.ink, wk * (1 - 0.5 * dim), R * 0.72);
      [x, y] = at(-72, R * 0.7); lab("10%", x + gdx, y + gdy, R * 0.15, C.ink, gk, R * 0.34);
      if (o.name > 0) { [x, y] = at(-72, R + 70); text(ctx, "WAYNE", x + gdx + 40, y + gdy + 10, { font: FONT, size: R * 0.2, fill: C.gold, stroke: C.ink, sw: 12, alpha: o.name * (1 - (o.absorb || 0)) }); }
    }
    if (o.check > 0) { // the deciding vote: a check mark on Wayne's slice
      const [x, y] = [cx + Math.cos(-72 * DEG) * R * 0.98 + gdx, cy + Math.sin(-72 * DEG) * R * 0.98 + gdy];
      ctx.save(); ctx.translate(x + 64, y + 20); ctx.scale(o.check, o.check);
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke();
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-6, 18); ctx.lineTo(22, -16); ctx.stroke();
      ctx.restore();
    }
    return { tip: [cx + Math.cos(-72 * DEG) * R + gdx, cy + Math.sin(-72 * DEG) * R + gdy], center: (deg) => [cx + Math.cos(deg * DEG) * R * 0.55, cy + Math.sin(deg * DEG) * R * 0.55] };
  }
  /** A handwritten signature, drawn left to right with k. */
  function scribble(ctx, x, y, w, seed, k, color = C.ink) {
    if (k <= 0) return;
    const n = 40, m = Math.max(2, Math.floor(n * clamp(k)));
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i < m; i++) {
      const u = i / (n - 1), px = x - w / 2 + u * w + Math.sin(u * 31 + seed) * 10;
      const py = y + Math.sin(u * 19 + seed * 2) * 22 * (1 - Math.abs(u - 0.4)) + Math.cos(u * 7 + seed) * 8;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke(); ctx.restore();
  }
  /** The partnership contract, 700 x 860, centred on (x, y). sig: [k1, k2, k3] signature progress; dateK, nameK: reveal date and Wayne's name. */
  function contract(ctx, x, y, s, rot, t, { sig = [1, 1, 1], dateK = 1, third = 1, hl = 0 } = {}) {
    const w = 700, h = 860;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 110); ctx.restore();
    text(ctx, "PARTNERSHIP", 0, -h / 2 + 57, { font: FONT, size: 58, fill: C.gold, ls: 3 });
    text(ctx, "APPLE COMPUTER CO.", 0, -248, { font: FONT, size: 44, fill: C.ink, ls: 1 });
    if (dateK > 0) text(ctx, "APRIL 1, 1976", 0, -178, { font: FONT, size: 48 * (0.8 + 0.2 * dateK), fill: RED, alpha: clamp(dateK * 2) });
    ctx.fillStyle = "rgba(3,16,11,.14)"; [-118, -88, -58].forEach((ly, i) => { rrect(ctx, -270, ly, 540 - i * 70, 12, 6); ctx.fill(); });
    const names = ["STEVE JOBS", "STEVE WOZNIAK", "RONALD WAYNE"];
    names.forEach((nm, i) => {
      const ry = 40 + i * 128;
      if (i === 2 && hl > 0) { ctx.save(); ctx.globalAlpha *= hl; rrect(ctx, -300, ry - 82, 600, 136, 18); ctx.fillStyle = "rgba(255,197,61,.45)"; ctx.fill(); ctx.restore(); }
      scribble(ctx, 0, ry - 32, 300, i * 2.3 + 1, sig[i], i === 2 ? "#7A5A00" : C.ink);
      ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.fillRect(-230, ry, 460, 4);
      const nk = i < 2 ? clamp(sig[i] * 3) : third;
      if (i === 2 && third <= 0) return;
      text(ctx, i === 2 && sig[2] <= 0 ? "?" : nm, 0, ry + 34, { font: FONT, size: i === 2 && sig[2] <= 0 ? 44 : 32, fill: i === 2 ? RED : C.ink, alpha: nk, ls: 2 });
    });
    ctx.restore();
  }
  /** One $100 bill seen edge-on: a slab 170 x 20. */
  function slab(ctx, x, y, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x - 85, y - 10, 170, 20, 5); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(x - 14, y - 10, 28, 20); ctx.strokeRect(x - 14, y - 10, 28, 20);
    ctx.restore();
  }
  function calendar(ctx, x, y, k, day) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.04);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; rrect(ctx, -130, -140, 260, 280, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -130, -140, 260, 280, 22); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(-130, -140, 260, 76); ctx.restore();
    text(ctx, "APRIL", 0, -101, { font: FONT, size: 44, fill: C.white, ls: 3 });
    text(ctx, String(day), 0, 42, { font: FONT, size: 140, fill: C.ink });
    ctx.restore();
  }
  function house(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(-80, -10); ctx.lineTo(0, -82); ctx.lineTo(80, -10); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.fillStyle = C.paper; ctx.fillRect(-62, -12, 124, 88); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; rrect(ctx, -16, 22, 32, 54, 6); ctx.fill(); ctx.fillRect(-48, 6, 24, 22); ctx.fillRect(24, 6, 24, 22);
    ctx.restore();
  }
  function debtBlock(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(255,81,72,.5)"; ctx.shadowBlur = 30; rrect(ctx, -200, -64, 400, 128, 22); ctx.fillStyle = RED; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "DEBTS", 0, 4, { font: FONT, size: 76, fill: C.white, ls: 4 });
    ctx.restore();
  }
  function gavel(ctx, x, y, k, swing) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -90, 70, 180, 30, 10); ctx.fillStyle = "#8A6A2A"; ctx.fill(); // sound block
    ctx.rotate(-0.7 + 0.7 * swing);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    rrect(ctx, -12, -150, 24, 170, 10); ctx.fillStyle = C.paper; ctx.fill();
    rrect(ctx, -70, -190, 140, 64, 18); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** The price tag hanging from Wayne's slice. lines: [{str, size, fill}]. Width follows the text; text centred in it. */
  function tag(ctx, x, y, lines, k, tip) {
    if (k <= 0) return;
    const wMin = 300, w = Math.max(wMin, ...lines.map((l) => measure(ctx, l.str, FONT, l.size, 1) + 120)), hgt = lines.reduce((s, l) => s + l.size * 1.12, 0) + 70;
    if (tip) { // string from the slice to the tag's hole
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
      ctx.bezierCurveTo(tip[0] + 260, tip[1] + 60, x + w / 2 + 40, y - hgt / 2 - 160, x + w / 2 - 50, y - hgt / 2 + 34); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.03 * Math.sin(ctx.__t * 2 || 0)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -hgt / 2, w, hgt, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2 - 50, -hgt / 2 + 34, 12, 0, 7); ctx.fillStyle = C.bgB; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gold; ctx.stroke();
    let yy = -hgt / 2 + 35;
    lines.forEach((l) => { yy += l.size * 0.56; text(ctx, l.str, 0, yy + 4, { font: FONT, size: l.size, fill: l.fill, ls: 1 }); yy += l.size * 0.56; });
    ctx.restore();
  }
  function stamp(ctx, x, y, k, rot, amount) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    const w = amount ? Math.max(600, measure(ctx, amount, FONT, 84) + 110) : 600, h = amount ? 230 : 140;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = "rgba(3,16,11,.93)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.gold; ctx.stroke();
    if (amount) { text(ctx, "SOLD", 0, -50, { font: FONT, size: 58, fill: C.paper, ls: 6 }); text(ctx, amount, 0, 40, { font: FONT, size: 84, fill: C.gold }); }
    else text(ctx, "SOLD", 0, 4, { font: FONT, size: 80, fill: C.paper, ls: 6 });
    ctx.restore();
  }

  // ---------- timeline ----------
  const contractIn = (t) => tw(t, T.start - 0.1, T.start + 0.4, out) * (1 - tw(t, T.split - 0.25, T.split + 0.1));
  const pieA = (t) => (1 - tw(t, T.start - 0.1, T.start + 0.25)) + tw(t, T.split - 0.05, T.split + 0.3) * (1 - tw(t, T.auction - 0.1, T.auction + 0.3)) + tw(t, T.reveal - 0.1, T.reveal + 0.3);
  const pieGeo = (t) => keys(t, [
    [0, [540, 800, 260]], [T.start, [540, 800, 260]],
    [T.split - 0.05, [540, 900, 300]], [T.risk - 0.05, [540, 900, 300]], [T.risk + 0.45, [540, 780, 250]],
    [T.exit - 0.05, [540, 780, 250]], [T.exit + 0.45, [310, 720, 175]],
    [T.auction, [310, 720, 175]], [T.reveal - 0.1, [540, 780, 250]],
  ]);
  const TOW = [{ x: 650, n: 8, t0: T.e800 - 0.35, t1: T.e800 + 0.35, label: "$800" }, { x: 880, n: 15, t0: T.n1500 - 0.45, t1: T.n1500 + 0.45, label: "+$1,500" }];
  const BASE = 1290, STEP = 21;

  function buck(ctx, t) {
    let x, y, s = 0.26, run = false, look = [0.6, -0.6], flip = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.e800 - 0.4) {
      x = lerp(-90, 165, tw(t, 0, 1.2, out)); run = t < 1.2;
      y = 1335 - hop(T.n800, 0.4, 50) - hop(T.jobs) - hop(T.woz) - hop(T.wayne, 0.4, 50) - hop(T.n10) - hop(T.debts, 0.4, 55) - hop(T.assets);
      look = t < T.start ? [0.7, -0.6] : [0.8, -0.8];
    } else if (t < T.auction) {
      const k = tw(t, T.e800 - 0.4, T.e800 + 0.3); x = lerp(165, 470, k); run = k > 0.02 && k < 0.98;
      y = 1335 - hop(T.e800 + 0.2, 0.4, 40) - hop(T.n1500 + 0.2, 0.45, 60) - hop(T.claim); look = [0.9, -0.4];
    } else if (t < T.reveal) {
      const k = tw(t, T.auction, T.auction + 0.6); x = lerp(470, 170, k); run = k > 0.02 && k < 0.98; flip = run;
      y = 1335 - hop(T.auctionW) - hop(T.m16 + 0.1, 0.45, 60); look = [0.8, -0.8];
    } else {
      const k = tw(t, T.reveal - 0.1, T.reveal + 0.4); x = lerp(170, 112, k); run = k > 0.02 && k < 0.98; flip = run;
      y = lerp(1335, 1358, k) - hop(T.apple) - hop(T.billion, 0.45, 50); look = [0.8, -0.8];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    ctx.__t = t;
    const shake = bump(t, T.n800, 0.35) + 0.8 * bump(t, T.debts, 0.35) + 0.7 * bump(t, T.e800 + 0.3, 0.3) + bump(t, T.m16, 0.4) + 1.2 * bump(t, T.billion, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.third, 0.35) + bump(t, T.n800) + bump(t, T.y1976) + bump(t, T.wayne) + bump(t, T.n10) + bump(t, T.debts) + bump(t, T.assets, 0.35) + bump(t, T.twelve) + bump(t, T.e800) + bump(t, T.n1500) + bump(t, T.m16, 0.5) + bump(t, T.today, 0.35) + 1.4 * bump(t, T.n500, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "APPLE'S THIRD FOUNDER", "SOLD HIS SHARE FOR $800", 1, { size: 104, k2: 1 + 0.1 * bump(t, T.n800) });

    // ===== the pie: hook, split, risk, exit/more, reveal =====
    const pa = clamp(pieA(t));
    let geo = null;
    if (pa > 0) {
      const [cx, cy0, R] = pieGeo(t), cy = cy0 + Math.sin(t * 1.2) * 5;
      const inSplit = t >= T.split - 0.1 && t < T.reveal - 0.1;
      const fill = inSplit
        ? { jobs: tw(t, T.split - 0.05, T.j45 + 0.1, out), woz: tw(t, T.wozS - 0.1, T.w45 + 0.1, out), gold: tw(t, T.wayneS - 0.1, T.n10 + 0.1, out) }
        : { jobs: 1, woz: 1, gold: 1 };
      const explode = inSplit ? 34 * tw(t, T.n10, T.n10 + 0.4, back) : 40 + 6 * Math.sin(t * 2.4);
      const absorb = inSplit ? tw(t, T.signedOut - 0.05, T.out + 0.3) : 0;
      const dim = inSplit ? tw(t, T.only - 0.1, T.only + 0.25) * (1 - tw(t, T.exit - 0.1, T.exit + 0.2)) : 0;
      const name = inSplit ? clamp((t - T.wayneS + 0.05) / 0.2) * (1 - tw(t, T.exit - 0.1, T.exit + 0.3)) : 0;
      const check = inSplit ? pop(t, T.deciding - 0.05, 0.3) * (1 - tw(t, T.risk - 0.1, T.risk + 0.2)) : 0;
      ctx.save(); ctx.globalAlpha = pa;
      geo = pie(ctx, cx, cy, R * (1 + 0.05 * bump(t, T.share, 0.4) + 0.05 * bump(t, T.apple, 0.4)), t, { fill, explode, absorb, labels: 1, dim, name, check, names: inSplit ? 1 - tw(t, T.exit - 0.1, T.exit + 0.3) : 0 });
      ctx.restore();
      // the debts: every partner is chained to them; Wayne had the house
      const dA = win(t, T.owes - 0.1, T.exit + 0.1, 0.2, 0.3);
      if (dA > 0 && geo) {
        ctx.save(); ctx.globalAlpha = dA;
        const by = 1125 - 260 * (1 - tw(t, T.debts - 0.35, T.debts + 0.05, ease.easeBounceOut));
        const ck = tw(t, T.debts, T.debts + 0.4);
        if (ck > 0) [[27], [189], [-72]].forEach(([deg], i) => {
          const [px, py] = geo.center(deg), ex = lerp(540, px, ck), ey = lerp(by - 50, py, ck);
          ctx.setLineDash([18, 12]); ctx.lineWidth = 8; ctx.strokeStyle = RED; ctx.beginPath(); ctx.moveTo(540 + (i - 1) * 120, by - 50); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
        });
        debtBlock(ctx, 540, by, pop(t, T.debts - 0.35, 0.3), t);
        ctx.restore();
        const hk = pop(t, T.assets - 0.1, 0.3) * (1 - tw(t, T.exit - 0.1, T.exit + 0.2));
        if (hk > 0) {
          const [tx, ty] = geo.tip;
          ctx.save(); ctx.globalAlpha = 0.6 * hk * (0.6 + 0.4 * Math.sin(t * 8)); ctx.beginPath(); ctx.arc(tx + 230, ty + 70, 120, 0, 7); ctx.fillStyle = "rgba(255,81,72,.35)"; ctx.fill(); ctx.restore();
          house(ctx, tx + 230, ty + 80, hk * (1 + 0.12 * bump(t, T.lose, 0.35)), t);
        }
      }
      // price tag: "$800" in the hook, "?" then the answer in the reveal
      const hookTag = 1 - tw(t, T.start - 0.1, T.start + 0.2);
      if (hookTag > 0 && geo) {
        const k = (0.92 + 0.08 * pop(t, T.n800 - 0.05, 0.3)) * (1 + 0.12 * bump(t, T.n800 + 0.25, 0.4));
        ctx.save(); ctx.globalAlpha = hookTag; tag(ctx, 560, 1165, [{ str: "$800", size: 120, fill: C.gold }], k, geo.tip); ctx.restore();
      }
      const revTag = tw(t, T.reveal - 0.05, T.reveal + 0.35);
      if (revTag > 0 && geo) {
        const ans = t >= T.n500 - 0.05;
        const lines = ans
          ? [{ str: "MORE THAN", size: 46, fill: C.paper }, { str: `$${Math.round(500 * tw(t, T.n500 - 0.05, T.billion, out))} BILLION`, size: 86, fill: C.gold }]
          : [{ str: "?", size: 150 * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold }];
        const k = revTag * (ans ? (0.85 + 0.15 * pop(t, T.n500 - 0.05, 0.3)) * (1 + 0.1 * bump(t, T.billion + 0.2, 0.45)) : 1);
        tag(ctx, 540, 1160, lines, k, geo.tip);
      }
    }

    // ===== the contract: April 1, 1976 =====
    const ci = contractIn(t);
    if (ci > 0) {
      ctx.save(); ctx.globalAlpha = clamp(ci * 1.5);
      contract(ctx, 540, lerp(1500, 905, ci) + Math.sin(t * 1.3) * 5, 0.96 * (1 + 0.04 * bump(t, T.partnership, 0.4)), -0.02 + 0.008 * Math.sin(t), t, {
        dateK: pop(t, T.april - 0.05, 0.3) * (1 + 0.1 * bump(t, T.y1976, 0.35)),
        sig: [tw(t, T.jobs - 0.15, T.jobs + 0.45), tw(t, T.woz - 0.15, T.woz + 0.5), tw(t, T.wayne - 0.15, T.wayne + 0.5)],
        third: pop(t, T.thirdman - 0.05, 0.3), hl: clamp((t - T.wayne + 0.1) / 0.25),
      });
      ctx.restore();
    }

    // ===== Twelve days, then the money: $800 and $1,500, slabs to scale =====
    const cal = pop(t, T.twelve - 0.1, 0.3) * (1 - tw(t, T.more - 0.1, T.more + 0.25));
    if (cal > 0) calendar(ctx, 800, 690, cal * (1 + 0.08 * bump(t, T.days, 0.35)), Math.round(lerp(1, 12, tw(t, T.twelve - 0.05, T.days + 0.25))));
    const mA = win(t, T.e800 - 0.5, T.auction + 0.1, 0.1, 0.3);
    if (mA > 0) {
      ctx.save(); ctx.globalAlpha = mA;
      const [pcx, pcy] = pieGeo(t);
      TOW.forEach((tw_, j) => {
        if (t < tw_.t0) return;
        for (let i = 0; i < tw_.n; i++) {
          const t0 = lerp(tw_.t0, tw_.t1, i / (tw_.n - 1)), k = tw(t, t0, t0 + 0.4); if (t < t0) continue;
          slab(ctx, lerp(pcx + 60, tw_.x, k), lerp(pcy, BASE - i * STEP, k) - Math.sin(Math.PI * k) * 120, 1);
        }
        const lk = pop(t, tw_.t1 - 0.05, 0.3);
        if (lk > 0) text(ctx, tw_.label, tw_.x, BASE - tw_.n * STEP - 50, { font: FONT, size: 62 * lk * (1 + 0.1 * bump(t, tw_.t1 + 0.25, 0.4)), fill: C.gold, stroke: C.ink, sw: 12 });
      });
      ctx.restore();
    }

    // ===== 2011: the papers at auction =====
    const aA = win(t, T.auction - 0.05, T.reveal + 0.05, 0.35, 0.3);
    if (aA > 0) {
      const enter = tw(t, T.auction - 0.05, T.auction + 0.45, out);
      ctx.save(); ctx.globalAlpha = aA;
      contract(ctx, 520, lerp(1500, 820, enter) + Math.sin(t * 1.3) * 5, 0.78 * (1 + 0.04 * bump(t, T.papers, 0.4)), 0.03, t, { hl: 0 });
      const swing = Math.max(bump(t, T.auctionW, 0.35), bump(t, T.m16, 0.35));
      gavel(ctx, 900, 1250, 0.85 * pop(t, T.soldA - 0.2, 0.3), 1 - swing);
      const sk = pop(t, T.soldA - 0.05, 0.25);
      const amt = t >= T.m16 - 0.05 ? `$${(1.6 * tw(t, T.m16 - 0.05, T.m16 + 0.3, out)).toFixed(1)} MILLION` : null;
      stamp(ctx, 520, 860, sk * (1 + 0.1 * bump(t, T.m16, 0.4)), -0.08, amt);
      ctx.restore();
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.third - 0.04, type: "pop" }, { t: T.n800 - 0.05, type: "ding" },
    { t: T.start - 0.1, type: "whoosh", dur: 0.5 }, { t: T.april - 0.05, type: "pop" }, { t: T.jobs - 0.1, type: "swish" }, { t: T.woz - 0.1, type: "swish" }, { t: T.thirdman - 0.05, type: "pop" }, { t: T.wayne - 0.1, type: "swish" },
    { t: T.split - 0.05, type: "whoosh", dur: 0.4 }, { t: T.j45, type: "pop" }, { t: T.w45, type: "pop" }, { t: T.n10, type: "ding" }, { t: T.deciding - 0.05, type: "beep" },
    { t: T.debts - 0.35, type: "whoosh", dur: 0.35 }, { t: T.debts, type: "thud" }, { t: T.assets - 0.1, type: "pop" },
    { t: T.twelve - 0.1, type: "pop" }, { t: T.signedOut - 0.05, type: "swish" }, { t: T.e800 - 0.35, type: "rise", dur: 0.7 }, { t: T.e800 + 0.35, type: "ding" },
    { t: T.n1500 - 0.45, type: "rise", dur: 0.9 }, { t: T.n1500 + 0.45, type: "ding" },
    { t: T.auction - 0.05, type: "whoosh", dur: 0.45 }, { t: T.soldA - 0.05, type: "pop" }, { t: T.auctionW, type: "thud" }, { t: T.m16, type: "thud" }, { t: T.million, type: "ding" },
    { t: T.reveal - 0.05, type: "whoosh", dur: 0.45 }, { t: T.n500 - 0.05, type: "rise", dur: Math.max(0.4, T.billion - T.n500 + 0.1) }, { t: T.billion, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
