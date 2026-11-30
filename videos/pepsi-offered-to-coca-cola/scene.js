// Pepsi went bankrupt and offered itself to Coca-Cola (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a Pepsi bottle and a Coke bottle under the headline; BANKRUPT stamped on Pepsi, Buck pushes it toward Coke
// -> 1923: a sugar sack, its price line zigzags and crashes, the bottle falls over
// -> 1931: BANKRUPT again; a candy store slides in, Buck runs from it to the bottle, a $10,500 tag
// -> a SALES panel whose line goes nowhere, then dips red (nearly broke); the bottle comes back with a FOR SALE tag and is pushed to Coke
// -> NO BID stamped on the Coke bottle, Pepsi is pushed back
// -> the 12-ounce Pepsi for a nickel, then the 6.5-ounce Coke for the same nickel (heights drawn in the ratio 12 : 6.5)
// -> 1965: a chip bag slides in and merges with the bottle
// -> 2025: the bottle and the bag shrink into PepsiCo's base, its revenue rises as a column of bills ($94 billion, Buck rides it);
//    on "almost twice" Coca-Cola's column rises to 51% of it, and a dashed copy stacked on top reaches just past PepsiCo's top (the reveal).
// Arithmetic: PepsiCo 2025 net revenue $93.9 billion / Coca-Cola 2025 net revenues $47.9 billion = 1.96 ("almost twice"); the video says $94 billion.
//   Column heights: Coca-Cola = 47.9 / 93.9 = 0.510 of PepsiCo; two Coca-Cola columns = 1.020 of PepsiCo (just past its top: "almost").
//   Bottles: 6.5 / 12 = 0.542, so the Coke bottle is 0.542 of the Pepsi bottle's height.
// No logos and no brand colours: names are plain text in the channel type; bottles, sack, store and bag are generic drawings.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const GLASS = "#2B160D", COLA = "#4A2614";
const PEP = 93.9, COK = 47.9; // $ billion, 2025
const BASE = 1240; // floor line for the bottles
const BOTTLE_H = 600; // full-size bottle
const H12 = 640, H65 = H12 * 6.5 / 12; // 12 oz and 6.5 oz, true ratio
const COL_BASE = 1030, COL_MAX = 450, COL_W = 300, PX = 330, KX = 750; // the reveal's columns

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    bankH: wt("hook", /bankrupt/), offH: wt("hook", /offered/), cokeH: wt("hook", /Coca/),
    sug: B.sugar.start, y23: wt("sugar", /1923/), bad: wt("sugar", /bad/), sugar: wt("sugar", /sugar/), prices: wt("sugar", /prices/), sank: wt("sugar", /sank/),
    ag: B.again.start, y31: wt("again", /1931/), bankA: wt("again", /bankrupt/), again: wt("again", /again/), candy: wt("again", /candy/), bought: wt("again", /bought/), forA: wt("again", /^for$/), n105: wt("again", /10,500/),
    off: B.offer.start, sales: wt("offer", /Sales/), nowhere: wt("offer", /nowhere/), broke: wt("offer", /broke/), offered: wt("offer", /offered/), whole: wt("offer", /whole/), toCoke: wt("offer", /Coca/),
    nb: B.nobid.start, cokeN: wt("nobid", /Coca/), even: wt("nobid", /even/), bid: wt("nobid", /bid/),
    nk: B.nickel.start, sold: wt("nickel", /sold/), n12: wt("nickel", /^12$/), ounces: wt("nickel", /ounces/), nickel: wt("nickel", /nickel/), coke: wt("nickel", /Coke/), n65: wt("nickel", /6\.5/),
    ch: B.chips.start, y65: wt("chips", /1965/), merged: wt("chips", /merged/), chip: wt("chips", /^chip$/), frito: wt("chips", /Frito/),
    rev: B.reveal.start, y25: wt("reveal", /2025/), pepsico: wt("reveal", /PepsiCo/), chipsR: wt("reveal", /chips/), took: wt("reveal", /took/), n94: wt("reveal", /\$94/), bil: wt("reveal", /billion/),
    almost: wt("reveal", /Almost/), twice: wt("reveal", /twice/), last: wt("reveal", /Coca/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn, io = ease.easeCubicInOut;

  // ---------- art ----------
  /** A generic glass soda bottle standing on (x, base), h tall at s = 1. rot turns it around its base. */
  function bottle(ctx, x, base, h, s, t, { a = 1, rot = 0, name = "", fill = 1, cap = C.gold } = {}) {
    if (a <= 0 || s <= 0) return;
    const bw = 170, nw = 58, bodyTop = -h * 0.58, sh = -h * 0.8, top = -h;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, base); ctx.rotate(rot); ctx.scale(s, s);
    const shape = () => {
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 16, 0); ctx.lineTo(bw / 2 - 16, 0); ctx.quadraticCurveTo(bw / 2, 0, bw / 2, -16);
      ctx.lineTo(bw / 2, bodyTop); ctx.bezierCurveTo(bw / 2, bodyTop + (sh - bodyTop) * 0.65, nw / 2, bodyTop + (sh - bodyTop) * 0.45, nw / 2, sh);
      ctx.lineTo(nw / 2, top + 22); ctx.lineTo(nw / 2 + 7, top + 22); ctx.lineTo(nw / 2 + 7, top); ctx.lineTo(-nw / 2 - 7, top); ctx.lineTo(-nw / 2 - 7, top + 22); ctx.lineTo(-nw / 2, top + 22);
      ctx.lineTo(-nw / 2, sh); ctx.bezierCurveTo(-nw / 2, bodyTop + (sh - bodyTop) * 0.45, -bw / 2, bodyTop + (sh - bodyTop) * 0.65, -bw / 2, bodyTop);
      ctx.lineTo(-bw / 2, -16); ctx.quadraticCurveTo(-bw / 2, 0, -bw / 2 + 16, 0); ctx.closePath();
    };
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    shape(); ctx.fillStyle = "rgba(214,232,224,.16)"; ctx.fill(); ctx.shadowColor = "transparent";
    // the cola inside, up to the fill level
    ctx.save(); shape(); ctx.clip();
    const lv = -h * 0.86 * clamp(fill);
    const g = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, COLA); g.addColorStop(0.5, GLASS); g.addColorStop(1, "#1A0C06");
    ctx.fillStyle = g; ctx.fillRect(-bw, lv, bw * 2, -lv + 2);
    // bubbles
    ctx.fillStyle = "rgba(255,255,255,.18)";
    for (let i = 0; i < 7; i++) { const by = -((t * 60 + i * 53) % Math.max(1, -lv)); ctx.beginPath(); ctx.arc(-50 + i * 17, by, 4, 0, 7); ctx.fill(); }
    // glass highlight
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(-bw / 2 + 18, bodyTop + 10, 14, -bodyTop - 40);
    ctx.restore();
    shape(); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.stroke();
    // cap
    rrect(ctx, -nw / 2 - 12, top - 22, nw + 24, 28, 6); ctx.fillStyle = cap; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    // label band, the name centred in it
    if (name) {
      const ly = -h * 0.42, lh = Math.min(96, h * 0.22);
      rrect(ctx, -bw / 2 - 4, ly - lh / 2, bw + 8, lh, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      const size = Math.min(52, 52 * (bw - 26) / measure(ctx, name, FONT, 52, 1));
      text(ctx, name, 0, ly + 2, { font: FONT, size, fill: C.ink, ls: 1 });
    }
    ctx.restore();
  }
  /** A burlap sugar sack standing on (x, base). */
  function sack(ctx, x, base, s, t, { a = 1, rot = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, base); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-130, 0); ctx.quadraticCurveTo(-150, -150, -95, -270); ctx.lineTo(-60, -300); ctx.lineTo(60, -300); ctx.lineTo(95, -270); ctx.quadraticCurveTo(150, -150, 130, 0); ctx.closePath();
    ctx.fillStyle = "#D8C8A0"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // tied neck
    ctx.beginPath(); ctx.moveTo(-60, -300); ctx.lineTo(-40, -340); ctx.lineTo(0, -318); ctx.lineTo(40, -340); ctx.lineTo(60, -300); ctx.fillStyle = "#C9B78A"; ctx.fill(); ctx.stroke();
    rrect(ctx, -70, -306, 140, 16, 6); ctx.fillStyle = "#8A6B3A"; ctx.fill();
    text(ctx, "SUGAR", 0, -140, { font: FONT, size: 54, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  /** A price line drawn progressively (k 0..1): up, up, then a crash; red, with an arrow head. */
  function crash(ctx, x, y, k) {
    if (k <= 0) return;
    const P = [[-200, 120], [-130, 40], [-80, 80], [-10, -60], [40, -20], [90, -110], [140, 180]];
    let tot = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); tot += d; }
    let left = tot * clamp(k), ex = P[0][0], ey = P[0][1], ang = 0;
    ctx.save(); ctx.translate(x, y); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.red; ctx.lineWidth = 16;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length && left > 0; i++) {
      const f = Math.min(1, left / seg[i - 1]); ex = lerp(P[i - 1][0], P[i][0], f); ey = lerp(P[i - 1][1], P[i][1], f);
      ang = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); ctx.lineTo(ex, ey); left -= seg[i - 1];
    }
    ctx.stroke();
    ctx.translate(ex, ey); ctx.rotate(ang); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -22); ctx.lineTo(-14, 22); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** A 1930s candy store front, (x, y) = middle of the facade, 460 x 420. */
  function candyStore(ctx, x, y, s, t, { a = 1 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 460, h = 420;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = "#1B3F33"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.stroke();
    rrect(ctx, -w / 2 + 22, -h / 2 + 20, w - 44, 90, 14); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "CANDY", 0, -h / 2 + 67, { font: FONT, size: 64, fill: C.paper, ls: 4 });
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.paper : C.red; ctx.fillRect(-w / 2 + 22 + i * ((w - 44) / 8), -h / 2 + 118, (w - 44) / 8, 32); }
    const wx = -w / 2 + 32, wy = -h / 2 + 168, ww = w - 64, wh = 210;
    rrect(ctx, wx, wy, ww, wh, 10); ctx.fillStyle = "rgba(255,197,61,.55)"; ctx.fill();
    // jars of candy on two shelves
    const cols = [C.red, C.green, C.paper, C.gold];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
      const jx = wx + 42 + c * ((ww - 84) / 4), jy = wy + 62 + r * 96;
      rrect(ctx, jx - 28, jy - 34, 56, 70, 12); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill();
      ctx.fillStyle = cols[(r * 5 + c) % 4]; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(jx - 12 + k * 12, jy + 14 - (k % 2) * 14, 10, 0, 7); ctx.fill(); }
      ctx.fillStyle = C.ink; ctx.fillRect(jx - 30, jy - 40, 60, 10);
    }
    ctx.fillStyle = "rgba(3,16,11,.45)"; ctx.fillRect(wx + 8, wy + 92, ww - 16, 8);
    ctx.restore();
  }
  /** Price tag on a string, text centred. */
  function tag(ctx, x, y, k, str, t, { rot = 0, bg = C.gold, fg = C.ink, size = 64 } = {}) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 1) + 90, h = size * 1.85;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + 0.05 * Math.sin(t * 2.3)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 28, 0, 9, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, str, 14, 4, { font: FONT, size, fill: fg, ls: 1 });
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = C.red, size = 96) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 4) + 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 5, { font: FONT, size, fill: color, ls: 4 });
    ctx.restore();
  }
  /** The SALES panel: a line that goes nowhere (k), then dips red at the end (dip). Text centred on the panel. */
  function salesPanel(ctx, x, y, s, t, { a = 1, k = 0, dip = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 660, h = 400;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.stroke();
    text(ctx, "SALES", 0, -h / 2 + 64, { font: FONT, size: 60, fill: C.white, ls: 4 });
    // axes
    ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-260, -90); ctx.lineTo(-260, 150); ctx.lineTo(270, 150); ctx.stroke();
    // the line: flat with tiny wiggles; the last part bends down when he is nearly broke
    const n = 60, upto = Math.round(n * clamp(k));
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 14;
    const pt = (i) => { const f = i / n, xx = -240 + 500 * f; let yy = 30 + 8 * Math.sin(i * 1.7); if (f > 0.7) yy += 120 * dip * ((f - 0.7) / 0.3) ** 1.6; return [xx, yy]; };
    for (let i = 1; i <= upto; i++) {
      const [x0, y0] = pt(i - 1), [x1, y1] = pt(i);
      ctx.strokeStyle = dip > 0 && i / n > 0.7 ? C.red : C.green; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
  }
  /** A nickel: silver coin with "5¢" centred. */
  function coin(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * Math.abs(Math.cos(0.3 * Math.sin(t * 2))), k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    const g = ctx.createLinearGradient(-60, -60, 60, 60); g.addColorStop(0, "#E8ECEF"); g.addColorStop(0.5, "#A9B1B8"); g.addColorStop(1, "#DDE2E6");
    ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke();
    text(ctx, "5¢", 0, 4, { font: FONT, size: 54, fill: C.ink });
    ctx.restore();
  }
  /** A generic chip bag standing on (x, base): crimped top and bottom, a few chips drawn on it, the maker's name centred. */
  function chipBag(ctx, x, base, s, t, { a = 1, rot = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 270, h = 380;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, base); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(0, -h / 2);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2 + 20);
    for (let i = 0; i <= 12; i++) ctx.lineTo(-w / 2 + (w * i) / 12, -h / 2 + (i % 2 ? 0 : 20));
    ctx.quadraticCurveTo(w / 2 + 18, 0, w / 2, h / 2 - 20);
    for (let i = 12; i >= 0; i--) ctx.lineTo(-w / 2 + (w * i) / 12, h / 2 - (i % 2 ? 0 : 20));
    ctx.quadraticCurveTo(-w / 2 - 18, 0, -w / 2, -h / 2 + 20); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // a green band with the name centred
    rrect(ctx, -w / 2 + 8, -72, w - 16, 92, 8); ctx.fillStyle = C.green; ctx.fill();
    const size = Math.min(50, 50 * (w - 50) / measure(ctx, "FRITO-LAY", FONT, 50, 1));
    text(ctx, "FRITO-LAY", 0, -24, { font: FONT, size, fill: C.ink, ls: 1 });
    // chips
    [[-60, 90, 0.3], [10, 110, -0.4], [70, 82, 0.9]].forEach(([cx, cy, r]) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(r + 0.05 * Math.sin(t * 2 + cx));
      ctx.beginPath(); ctx.moveTo(-34, 22); ctx.quadraticCurveTo(0, -48, 34, 22); ctx.quadraticCurveTo(0, 30, -34, 22); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }
  /** A column of strapped bills, base at COL_BASE, height hgt, centred on x. */
  function column(ctx, x, hgt, t, { a = 1, dashed = false, y0 = COL_BASE } = {}) {
    if (a <= 0 || hgt <= 1) return;
    ctx.save(); ctx.globalAlpha *= a;
    if (dashed) {
      rrect(ctx, x - COL_W / 2, y0 - hgt, COL_W, hgt, 10); ctx.fillStyle = "rgba(43,227,138,.12)"; ctx.fill();
      ctx.setLineDash([22, 14]); ctx.lineWidth = 7; ctx.strokeStyle = C.green; ctx.stroke(); ctx.setLineDash([]);
      ctx.restore(); return;
    }
    ctx.shadowColor = "rgba(43,227,138,.45)"; ctx.shadowBlur = 30;
    rrect(ctx, x - COL_W / 2, y0 - hgt, COL_W, hgt, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, x - COL_W / 2, y0 - hgt, COL_W, hgt, 10); ctx.clip();
    ctx.fillStyle = "rgba(3,16,11,.22)"; for (let y = y0 - 34; y > y0 - hgt; y -= 34) ctx.fillRect(x - COL_W / 2, y, COL_W, 4);
    ctx.fillStyle = "rgba(244,238,220,.55)"; for (let y = y0 - 17; y > y0 - hgt; y -= 68) ctx.fillRect(x - 30, y - 9, 60, 18); // paper straps
    ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, x - COL_W / 2, y0 - hgt, COL_W, hgt, 10); ctx.stroke();
    ctx.restore();
  }
  function flash(ctx, x, y, k, r = 260) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = C.gold; ctx.lineWidth = 14 * (1 - k) + 2;
    ctx.beginPath(); ctx.arc(x, y, 40 + r * k, 0, 7); ctx.stroke(); ctx.restore();
  }

  // ---------- positions of the Pepsi bottle through the video ----------
  function pepsiPos(t) {
    // returns [x, base, h, scale, rot, alpha, fill]
    let x = 380, base = BASE, h = BOTTLE_H, s = 1, rot = 0, a = 1, fill = 1;
    // hook: pushed toward Coke on "offered"
    x = lerp(x, 520, tw(t, T.offH - 0.1, T.offH + 0.45, out));
    rot = 0.1 * tw(t, T.offH - 0.1, T.offH + 0.3) * (1 - tw(t, T.cokeH, T.sug));
    // sugar: back to centre, then it falls over on "sank"
    x = lerp(x, 470, tw(t, T.sug - 0.15, T.sug + 0.35, io));
    const fall = tw(t, T.sank - 0.05, T.sank + 0.4, ease.easeBounceOut);
    rot += -1.45 * fall; fill = lerp(1, 0.25, tw(t, T.sank, T.sank + 0.8));
    // again: stands up on "1931", moves left on "candy", gets bought
    const up = tw(t, T.ag - 0.1, T.ag + 0.4, back); rot += 1.45 * up * (t >= T.ag - 0.1 ? 1 : 0);
    x = lerp(x, 540, up); x = lerp(x, 300, tw(t, T.candy - 0.15, T.candy + 0.35, io));
    // offer: leaves left for the sales panel, comes back with a FOR SALE tag and is pushed to Coke
    x = lerp(x, -260, tw(t, T.off - 0.1, T.off + 0.3, inn));
    x = lerp(x, 330, tw(t, T.offered - 0.2, T.offered + 0.3, out));
    x = lerp(x, 500, tw(t, T.toCoke - 0.2, T.toCoke + 0.35, out));
    fill = lerp(fill, 1, tw(t, T.offered - 0.2, T.offered + 0.3));
    // no bid: pushed back
    x = lerp(x, 340, tw(t, T.bid - 0.05, T.bid + 0.3, out)); rot += -0.12 * bump(t, T.bid, 0.5);
    // nickel: centre, 12 oz; moves left when the Coke comes in
    x = lerp(x, 540, tw(t, T.nk - 0.1, T.nk + 0.35, io)); h = lerp(h, H12, tw(t, T.nk - 0.1, T.nk + 0.35));
    x = lerp(x, 360, tw(t, T.coke - 0.2, T.coke + 0.25, io));
    // chips: back to normal size at the left, merges with the bag on "Frito-Lay"
    x = lerp(x, 380, tw(t, T.ch - 0.1, T.ch + 0.35, io)); h = lerp(h, BOTTLE_H, tw(t, T.ch - 0.1, T.ch + 0.35));
    x = lerp(x, 430, tw(t, T.frito - 0.15, T.frito + 0.25, back));
    // reveal: shrinks into the base of PepsiCo's column
    const r = tw(t, T.rev - 0.1, T.rev + 0.4, io);
    x = lerp(x, PX - 55, r); base = lerp(base, 1250, r); s = lerp(s, 0.36, r);
    return [x, base, h, s, rot, a, fill];
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 150, y = 1330, s = 0.28, run = false, look = [0.8, -0.6], flip = false;
    const hop = (t0, hh = 34) => hh * bump(t, t0, 0.35);
    if (t < T.sug) { // already in at frame 0; pushes the bottle on "offered"
      const k = tw(t, T.offH - 0.15, T.offH + 0.45, out); x = lerp(150, 330, k); run = k > 0.02 && k < 0.98; y -= hop(T.bankH, 40);
    } else if (t < T.ag) { // back to his lane, looks at the sack, startled on "sank"
      const k = tw(t, T.sug - 0.1, T.sug + 0.5); x = lerp(330, 960, k); run = k > 0.02 && k < 0.98; flip = k >= 0.98; y -= hop(T.sugar, 30) + hop(T.sank, 56); look = t > T.prices ? [0.9, -0.9] : [0.8, -0.5];
    } else if (t < T.off) { // on "bought" he runs from the candy store to the bottle (the $10,500)
      if (t < T.bought - 0.1) { const k = tw(t, T.ag - 0.1, T.ag + 0.5); x = lerp(960, 150, k); run = k > 0.02 && k < 0.98; flip = run; y -= hop(T.bankA, 40); look = [0.9, -0.6]; }
      else { const k1 = tw(t, T.bought - 0.1, T.bought + 0.25, io), k2 = tw(t, T.bought + 0.25, T.forA + 0.5, io); x = k2 > 0 ? lerp(900, 430, k2) : lerp(150, 900, k1); run = (k1 > 0.02 && k1 < 0.98) || (k2 > 0.02 && k2 < 0.98); flip = k1 >= 0.98 && k2 < 0.98; y -= hop(T.n105, 40); look = [-0.8, -0.6]; if (k2 >= 0.98) flip = true; }
    } else if (t < T.nb) { // watches the sales line, then pushes the bottle to Coke
      const k0 = tw(t, T.off - 0.1, T.off + 0.4); x = lerp(430, 150, k0);
      const k = tw(t, T.offered - 0.2, T.toCoke + 0.35, io); x = lerp(x, 330, k); run = (k0 > 0.02 && k0 < 0.98) || (k > 0.02 && k < 0.98); flip = k0 > 0.02 && k0 < 0.98;
      y -= hop(T.broke, 30) + hop(T.whole, 36); look = [0.8, -0.7];
    } else if (t < T.nk) { // pushed back with the bottle
      x = lerp(330, 170, tw(t, T.bid - 0.05, T.bid + 0.3, out)); y -= hop(T.bid, 50); look = [0.9, -0.5];
    } else if (t < T.ch) { x = 150; y -= hop(T.n12, 36) + hop(T.nickel, 40) + hop(T.n65, 40); look = t > T.coke ? [0.9, -0.4] : [0.8, -0.8]; }
    else if (t < T.rev) { x = 150; y -= hop(T.y65, 30) + hop(T.frito, 46); look = [0.8, -0.8]; }
    else { // runs to the right, then rides the top of PepsiCo's column as it rises
      const hP = COL_MAX * tw(t, T.pepsico - 0.1, T.bil + 0.2, io);
      const k = tw(t, T.rev, T.rev + 0.6, io);
      if (t < T.took - 0.25) { x = lerp(150, 950, k); run = k > 0.02 && k < 0.98; look = [-0.8, -0.6]; if (k >= 0.98) flip = true; y = 1330 - hop(T.pepsico, 30) - hop(T.chipsR, 30); }
      else { const j = tw(t, T.took - 0.25, T.took + 0.05, io); x = lerp(950, PX, j); y = lerp(1330, COL_BASE - hP - 78, j); run = j > 0.02 && j < 0.98; flip = j < 0.98; y -= hop(T.bil, 40) + hop(T.twice, 40) + hop(T.last, 50); look = [0.9, 0.3]; }
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run });
  }

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.bankH, 0.35) + 0.9 * bump(t, T.sank + 0.1, 0.35) + 0.7 * bump(t, T.bankA, 0.35) + 0.8 * bump(t, T.bid, 0.35) + 0.6 * bump(t, T.bil, 0.35) + 0.5 * bump(t, T.last, 0.3);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.bankH) + bump(t, T.offH) + bump(t, T.sugar) + bump(t, T.sank + 0.1) + bump(t, T.bankA) + bump(t, T.candy) + bump(t, T.n105, 0.5) + bump(t, T.broke) + bump(t, T.whole) + bump(t, T.bid) + bump(t, T.n12) + bump(t, T.nickel) + bump(t, T.n65) + bump(t, T.frito) + bump(t, T.n94, 0.5) + bump(t, T.twice) + bump(t, T.last, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "PEPSI WENT BANKRUPT AND", "OFFERED ITSELF TO COKE", 1, { k2: 1 + 0.06 * bump(t, T.cokeH) });

    // ===== the Coke bottle: hook, offer / no bid, nickel (6.5 oz), reveal (base of its column) =====
    {
      let x = 720, h = BOTTLE_H, s = 1, base = BASE, a = 1;
      x = lerp(x, 1400, tw(t, T.sug - 0.15, T.sug + 0.3, inn)); // leaves for the sugar story
      if (t >= T.offered - 0.25) x = lerp(1400, 760, tw(t, T.offered - 0.25, T.offered + 0.3, out)); // back for the offer
      if (t >= T.nk - 0.15) x = lerp(760, 1400, tw(t, T.nk - 0.15, T.nk + 0.2, inn)); // leaves while Pepsi shows 12 oz
      if (t >= T.coke - 0.25) { x = lerp(1400, 740, tw(t, T.coke - 0.25, T.coke + 0.2, out)); h = H65; } // the 6.5 oz Coke
      if (t >= T.ch - 0.15) x = lerp(740, 1400, tw(t, T.ch - 0.15, T.ch + 0.2, inn));
      if (t >= T.almost - 0.25) { const k = tw(t, T.almost - 0.25, T.almost + 0.15, out); x = lerp(1300, KX, k); h = BOTTLE_H; s = 0.36; base = 1250; }
      if (x < 1350) bottle(ctx, x, base, h, s * (1 + 0.05 * bump(t, T.cokeH) + 0.05 * bump(t, T.cokeN) + 0.06 * bump(t, T.coke) + 0.1 * bump(t, T.last, 0.5)), t, { a, name: "COKE", rot: 0.04 * Math.sin(t * 1.3) * (s < 1 ? 0 : 1) });
    }

    // ===== beat 2: the sugar sack and the crashing price =====
    const skA = win(t, T.sugar - 0.1, T.ag + 0.1, 0.05, 0.25);
    if (skA > 0) {
      const drop = tw(t, T.sugar - 0.12, T.sugar + 0.25, ease.easeBounceOut);
      sack(ctx, 820, lerp(-200, BASE, drop), 0.95 * (1 + 0.05 * bump(t, T.sugar + 0.15)), t, { a: skA, rot: 0.05 * Math.sin(t * 1.4) });
      crash(ctx, 790, 760, tw(t, T.prices - 0.1, T.sank + 0.1, ease.easeQuadIn) * skA);
    }

    // ===== beat 3: the candy store =====
    const csIn = tw(t, T.candy - 0.15, T.candy + 0.35, back), csOut = tw(t, T.off - 0.15, T.off + 0.25, inn);
    if (csIn > 0 && csOut < 1) candyStore(ctx, lerp(1400, 770, csIn) + 900 * csOut, 980, 0.95 * (1 + 0.04 * bump(t, T.candy + 0.2)), t);

    // ===== the Pepsi bottle =====
    const [px, pb, ph, ps, pr, pa, pf] = pepsiPos(t);
    bottle(ctx, px, pb, ph, ps * (1 + 0.05 * bump(t, 0.02, 0.6) + 0.05 * bump(t, T.offH) + 0.05 * bump(t, T.whole) + 0.06 * bump(t, T.n12)), t, { a: pa, rot: pr + 0.03 * Math.sin(t * 1.1), name: "PEPSI", fill: pf });

    // ===== beat 4: the sales panel =====
    const spA = win(t, T.off - 0.1, T.offered - 0.05, 0.15, 0.25);
    if (spA > 0) salesPanel(ctx, 540, 840, lerp(1.1, 1.3, tw(t, T.off - 0.1, T.off + 0.3, back)), t, { a: spA, k: tw(t, T.off, T.nowhere + 0.4), dip: tw(t, T.broke - 0.15, T.broke + 0.45, out) });

    // ===== chip bag (1965) =====
    const cbIn = tw(t, T.chip - 0.2, T.chip + 0.3, back);
    if (cbIn > 0) {
      let bx = lerp(1400, 740, cbIn), bb = BASE, bs = 1;
      bx = lerp(bx, 640, tw(t, T.frito - 0.15, T.frito + 0.25, back));
      const r = tw(t, T.rev - 0.1, T.rev + 0.4, io); bx = lerp(bx, PX + 55, r); bb = lerp(bb, 1250, r); bs = lerp(bs, 0.42, r);
      chipBag(ctx, bx, bb, bs * (1 + 0.06 * bump(t, T.frito) + 0.12 * bump(t, T.chipsR, 0.5)), t, { rot: 0.04 * Math.sin(t * 1.6) });
    }
    flash(ctx, 530, BASE - 250, tw(t, T.frito, T.frito + 0.5), 300);
    flash(ctx, PX + 55, 1170, tw(t, T.chipsR, T.chipsR + 0.45), 120);

    // ===== labels and stamps: one at a time =====
    stamp(ctx, "BANKRUPT", 380, BASE - 300, pop(t, T.bankH - 0.05, 0.26) * win(t, T.bankH - 0.05, T.offH - 0.05, 0.05, 0.2), -0.14, C.red, 84);
    chip(ctx, "1923", 540, 505, pop(t, T.y23 - 0.05, 0.28) * win(t, T.y23 - 0.05, T.ag, 0.1, 0.2), { size: 64, ...CHIP.paper });
    chip(ctx, "1931", 540, 505, pop(t, T.y31 - 0.05, 0.28) * win(t, T.y31 - 0.05, T.candy, 0.1, 0.2), { size: 64, ...CHIP.paper });
    stamp(ctx, "BANKRUPT AGAIN", 540, BASE - 300, pop(t, T.bankA - 0.05, 0.26) * win(t, T.bankA - 0.05, T.candy - 0.1, 0.05, 0.2), -0.12, C.red, 76);
    tag(ctx, px + 10, BASE - 690, pop(t, T.forA, 0.3) * win(t, T.forA, T.off, 0.05, 0.2) * (1 + 0.08 * bump(t, T.n105, 0.4)), "$10,500", t, { rot: -0.06 });
    tag(ctx, px, BASE - 700, pop(t, T.offered - 0.1, 0.3) * win(t, T.offered - 0.1, T.nk, 0.05, 0.2), "FOR SALE", t, { rot: -0.06, bg: C.paper, size: 56 });
    stamp(ctx, "NO BID", 760, BASE - 300, pop(t, T.bid - 0.04, 0.26) * win(t, T.bid - 0.04, T.nk + 0.05, 0.05, 0.2), 0.12, C.red, 88);
    // nickel: 12 OZ over Pepsi, a nickel under it; 6.5 OZ over Coke, a nickel under it too
    const nkA = win(t, T.n12 - 0.1, T.ch, 0.1, 0.2);
    if (nkA > 0) {
      const [qx] = pepsiPos(t);
      chip(ctx, "12 OZ", qx, BASE - H12 - 80, nkA * pop(t, T.n12 - 0.1, 0.28) * (1 + 0.08 * bump(t, T.ounces, 0.4)), { size: 60, ...CHIP.gold });
      coin(ctx, qx, BASE + 20, nkA * pop(t, T.nickel - 0.1, 0.3) * (1 + 0.1 * bump(t, T.nickel + 0.2, 0.4)), t);
      const cA = win(t, T.coke - 0.1, T.ch, 0.1, 0.2);
      chip(ctx, "6.5 OZ", 740, BASE - H65 - 80, cA * pop(t, T.n65 - 0.12, 0.28), { size: 60, ...CHIP.gold });
      coin(ctx, 740, BASE + 20, cA * pop(t, T.n65 - 0.12, 0.3), t);
    }
    chip(ctx, "1965", 540, 505, pop(t, T.y65 - 0.05, 0.28) * win(t, T.y65 - 0.05, T.rev, 0.1, 0.2), { size: 64, ...CHIP.paper });

    // ===== the reveal: 2025 revenue as columns of bills, true scale =====
    if (t > T.rev - 0.1) {
      chip(ctx, "2025", 540, 505, pop(t, T.y25 - 0.05, 0.28), { size: 64, ...CHIP.paper });
      const hP = COL_MAX * tw(t, T.pepsico - 0.1, T.bil + 0.2, io);
      column(ctx, PX, hP * (1 + 0.03 * bump(t, T.bil, 0.4)), t);
      // the value, centred inside the column
      const vA = pop(t, T.n94 - 0.1, 0.3);
      if (vA > 0) {
        ctx.save(); ctx.translate(PX, COL_BASE - COL_MAX / 2); ctx.scale(vA * (1 + 0.08 * bump(t, T.bil, 0.4)), vA * (1 + 0.08 * bump(t, T.bil, 0.4)));
        rrect(ctx, -126, -100, 252, 200, 24); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,197,61,.6)"; ctx.stroke();
        text(ctx, "$94", 0, -26, { font: FONT, size: 104, fill: C.gold });
        text(ctx, "BILLION", 0, 58, { font: FONT, size: 44, fill: C.white, ls: 2 });
        ctx.restore();
      }
      const hK = COL_MAX * (COK / PEP) * tw(t, T.almost - 0.1, T.twice + 0.1, io);
      column(ctx, KX, hK * (1 + 0.04 * bump(t, T.last, 0.4)), t);
      // "almost twice": a dashed copy of Coca-Cola's column stacked on top, just past PepsiCo's top
      const dk = tw(t, T.twice - 0.05, T.twice + 0.35, out);
      if (dk > 0) column(ctx, KX, COL_MAX * (COK / PEP) * dk, t, { dashed: true, y0: COL_BASE - hK });
      if (dk > 0) { ctx.save(); ctx.globalAlpha = dk * 0.7; ctx.setLineDash([10, 10]); ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(PX - COL_W / 2, COL_BASE - COL_MAX); ctx.lineTo(KX + COL_W / 2, COL_BASE - COL_MAX); ctx.stroke(); ctx.restore(); }
      // names under the columns
      chip(ctx, "PEPSICO", PX, 1315, pop(t, T.pepsico - 0.1, 0.28) * (1 + 0.06 * bump(t, T.n94, 0.4)), { size: 52, ...CHIP.paper });
      chip(ctx, "COCA-COLA", KX, 1315, pop(t, T.almost - 0.1, 0.28) * (1 + 0.1 * bump(t, T.last, 0.4)), { size: 52, ...CHIP.paper });
      flash(ctx, KX, COL_BASE - hK, tw(t, T.last, T.last + 0.45), 180);
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.bankH - 0.05, type: "thud" }, { t: T.offH - 0.12, type: "swish" },
    { t: T.sug - 0.15, type: "whoosh", dur: 0.45 }, { t: T.y23 - 0.05, type: "pop" }, { t: T.sugar - 0.1, type: "thud" }, { t: T.prices - 0.1, type: "swish" }, { t: T.sank, type: "thud" },
    { t: T.y31 - 0.05, type: "pop" }, { t: T.bankA - 0.05, type: "thud" }, { t: T.candy - 0.15, type: "whoosh", dur: 0.45 }, { t: T.bought - 0.1, type: "swish" }, { t: T.forA, type: "pop" },
    { t: T.off - 0.1, type: "whoosh", dur: 0.4 }, { t: T.broke - 0.15, type: "swish" }, { t: T.offered - 0.25, type: "whoosh", dur: 0.45 }, { t: T.toCoke - 0.2, type: "swish" },
    { t: T.bid - 0.04, type: "thud" },
    { t: T.n12 - 0.1, type: "pop" }, { t: T.nickel - 0.1, type: "pop" }, { t: T.coke - 0.25, type: "swish" }, { t: T.n65 - 0.12, type: "pop" },
    { t: T.y65 - 0.05, type: "pop" }, { t: T.chip - 0.2, type: "whoosh", dur: 0.4 }, { t: T.frito - 0.15, type: "thud" },
    { t: T.rev - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y25 - 0.05, type: "pop" }, { t: T.pepsico - 0.1, type: "rise", dur: T.bil + 0.3 - T.pepsico }, { t: T.n94 - 0.1, type: "pop" },
    { t: T.almost - 0.1, type: "rise", dur: T.twice - T.almost + 0.2 }, { t: T.twice - 0.05, type: "pop" }, { t: T.last - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
