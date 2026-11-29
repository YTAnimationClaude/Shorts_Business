// Steve Jobs paid George Lucas $5 million for Pixar (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: the Lucasfilm sound stage and its 1980s graphics computer -> 1986, FOR SALE on the computer
// -> a door marked APPLE, Buck bursts out -> one $5 million bundle into the studio, one more into the computer (now Pixar)
// -> a red falling line on the screen, bundles pile up to ten ($50 million, 10 x the first bundle, true scale)
// -> 1995: a cinema marquee "TOY STORY", the computer plays film under it
// -> 2006: DISNEY, SOLD stamped on the computer; $7.4 billion as 1,480 cells of $5 million (the first gold), cash that turns into share certificates
// -> just over half of them (749 of 1,480) turn gold: Jobs's -> they fold into one big Disney share certificate, its seal "?" becomes "#1" (the reveal, last line).
// Arithmetic: $7.4 billion / $5 million = 1,480 cells (40 columns x 37 rows). Jobs's 50.6% of Pixar: 0.506 x 1,480 = 748.9 -> 749 cells.
//   $50 million / $5 million = 10 bundles, each drawn the same size as the $5 million bundles of 1986. 2006 - 1986 = 20 years.
// No logos, no characters, no castle: Lucasfilm, Apple, Pixar, Toy Story and Disney are plain text in the channel type.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const WALL = "#1B3F33";
const BEIGE = "#D9CFB0", BEIGE2 = "#BDB291";
// the 1,480 cells of $5 million: 40 columns x 37 rows, centred under the headline
const NQ = 1480, QC = 40, CW = 22, CH = 16, QX0 = 540 - (QC * CW) / 2 + CW / 2, QY0 = 600;
const qpos = (i) => [QX0 + (i % QC) * CW, QY0 + Math.floor(i / QC) * CH];
const JOBS = 749; // 50.6% of 1,480
const QROWS = Math.ceil(NQ / QC);
// one bundle of $5 million on screen (also the unit of the $50 million column)
const BW = 230, BH = 50, BG = 6;

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    paid: wt("hook", /paid/), lucasH: wt("hook", /Lucas/), h5: wt("hook", /\$5/), pixarH: wt("hook", /Pixar/),
    lu: B.lucas.start, y1986: wt("lucas", /1986/), lfilm: wt("lucas", /Lucasfilm/), comp: wt("lucas", /computer/), needed: wt("lucas", /needed/), cash: wt("lucas", /cash/),
    de: B.deal.start, pushed: wt("deal", /pushed/), apple: wt("deal", /Apple/), dpaid: wt("deal", /paid/), d5a: wt("deal", /\$5/, 0), d5b: wt("deal", /\$5/, 1), more: wt("deal", /more/), company: wt("deal", /company/),
    lo: B.losses.start, losing: wt("losses", /losing/), paying: wt("losses", /paying/), close: wt("losses", /close/), n50: wt("losses", /\$50/), own: wt("losses", /own/),
    ts: B.toystory.start, y1995: wt("toystory", /1995/), toy: wt("toystory", /Toy/), first: wt("toystory", /first/), entirely: wt("toystory", /entirely/), computer: wt("toystory", /computer/),
    di: B.disney.start, y2006: wt("disney", /2006/), disney: wt("disney", /Disney/, 0), bought: wt("disney", /bought/), n74: wt("disney", /\$7\.4/), bil: wt("disney", /billion/), paidS: wt("disney", /paid/), stock: wt("disney", /stock/),
    ha: B.half.start, owned: wt("half", /owned/), half: wt("half", /half/), pixarE: wt("half", /Pixar/),
    rev: B.reveal.start, twenty: wt("reveal", /Twenty/), r5: wt("reveal", /\$5/), disneys: wt("reveal", /Disney/), largest: wt("reveal", /largest/), indiv: wt("reveal", /individual/), share: wt("reveal", /shareholder/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn, io = ease.easeCubicInOut;
  const CY = 930; // centre of the stage

  // ---------- art ----------
  /** A film studio sound stage, front view; (x, y) = middle of the building. 540 x 400. */
  function studio(ctx, x, y, s, t, { a = 1 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 540, h = 300;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    // arched roof
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 40); ctx.quadraticCurveTo(0, -h / 2 - 150, w / 2, -h / 2 + 40); ctx.closePath(); ctx.fillStyle = "#CFC6AD"; ctx.fill();
    rrect(ctx, -w / 2, -h / 2 + 30, w, h, 14); ctx.fillStyle = WALL; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.lineWidth = 4;
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 70, -h / 2 + 40 - 130 * (1 - (i / 4) ** 2)); ctx.lineTo(i * 70, -h / 2 + 30); ctx.stroke(); }
    // sign band, name centred in it
    rrect(ctx, -w / 2 + 30, -h / 2 + 50, w - 60, 84, 14); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "LUCASFILM", 0, -h / 2 + 94, { font: FONT, size: 58, fill: C.paper, ls: 3 });
    // big roller door, with slats
    const dw = 250, dh = 150, dy = h / 2 + 30 - dh;
    rrect(ctx, -dw / 2, dy, dw, dh, 6); ctx.fillStyle = "#0E271F"; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 7; i++) ctx.fillRect(-dw / 2 + 8, dy + 10 + i * 20, dw - 16, 6);
    // little lamps either side
    [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.arc(sd * 200, dy + 30, 12, 0, 7); ctx.fillStyle = C.gold; ctx.globalAlpha *= 0.85 + 0.15 * Math.sin(t * 3 + sd); ctx.fill(); ctx.globalAlpha = a; });
    ctx.restore();
  }
  /** A beige 1980s computer: CRT and keyboard. (x, y) = middle of the screen box, 330 x 270. screen: "sphere" | "loss" | "film". */
  function computer(ctx, x, y, s, t, { a = 1, label = 0, screen = "sphere", glow = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 330, h = 270;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = BEIGE; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 5; ctx.strokeStyle = BEIGE2; ctx.stroke();
    // stand and keyboard
    ctx.fillStyle = BEIGE2; ctx.fillRect(-50, h / 2, 100, 26);
    rrect(ctx, -w / 2 + 10, h / 2 + 26, w - 20, 44, 10); ctx.fillStyle = BEIGE; ctx.fill(); ctx.strokeStyle = BEIGE2; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = BEIGE2; for (let r = 0; r < 2; r++) for (let c = 0; c < 12; c++) ctx.fillRect(-w / 2 + 26 + c * 24, h / 2 + 34 + r * 16, 18, 10);
    // screen
    const sw = w - 60, sh = 170, sx = -sw / 2, sy = -h / 2 + 24;
    rrect(ctx, sx, sy, sw, sh, 18); ctx.fillStyle = "#061A12"; ctx.fill();
    ctx.save(); rrect(ctx, sx, sy, sw, sh, 18); ctx.clip();
    ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.globalAlpha *= 0.9;
    const cx = 0, cy = sy + sh / 2;
    if (screen === "sphere") { // a turning wireframe sphere: computer graphics, 1986
      const r = 62, rot = t * 0.9;
      for (let i = 1; i < 6; i++) { const yy = -r + (2 * r * i) / 6, rr = Math.sqrt(r * r - yy * yy); ctx.beginPath(); ctx.ellipse(cx, cy + yy, rr, rr * 0.22, 0, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const ph = rot + (i * Math.PI) / 6, rx = Math.abs(Math.cos(ph)) * r; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 0.5, r, 0, 0, 7); ctx.stroke(); }
    } else if (screen === "loss") { // a falling red line
      const k = tw(t, T.losing - 0.1, T.losing + 0.7);
      ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.beginPath();
      const pts = [[-110, -50], [-70, -30], [-40, -40], [0, 0], [30, -6], [70, 30], [110, 55]];
      const n = 1 + (pts.length - 1) * k;
      pts.forEach(([px, py], i) => { if (i > n) return; const f = Math.min(1, n - i + 1); i === 0 ? ctx.moveTo(px, cy + py) : ctx.lineTo(lerp(pts[i - 1][0], px, f), cy + lerp(pts[i - 1][1], py, f)); });
      ctx.stroke();
    } else if (screen === "film") { // film frames rolling across
      ctx.fillStyle = "rgba(255,197,61,.85)";
      const off = (t * 120) % 90;
      for (let i = -2; i < 5; i++) { rrect(ctx, -sw / 2 + i * 90 + off, cy - 46, 74, 92, 8); ctx.fill(); }
      ctx.fillStyle = "#061A12"; for (let i = -4; i < 12; i++) { ctx.fillRect(-sw / 2 + i * 26 + (off % 26), cy - 66, 14, 10); ctx.fillRect(-sw / 2 + i * 26 + (off % 26), cy + 56, 14, 10); }
    }
    ctx.restore();
    if (glow > 0) { ctx.save(); ctx.globalAlpha *= glow; ctx.shadowColor = C.green; ctx.shadowBlur = 50; rrect(ctx, sx, sy, sw, sh, 18); ctx.strokeStyle = C.green; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
    // name on the bezel, centred in the strip under the screen
    if (label > 0) text(ctx, "PIXAR", 0, sy + sh + 38, { font: FONT, size: 44, fill: C.ink, ls: 4, alpha: clamp(label) });
    ctx.restore();
  }
  /** One bundle of bills ($5 million on screen), centre (x, y). */
  function bundle(ctx, x, y, s = 1, { a = 1, gold = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    rrect(ctx, -BW / 2, -BH / 2, BW, BH, 8); ctx.fillStyle = gold ? C.gold : C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-BW / 2 + 6, -BH / 2 + i * (BH / 4)); ctx.lineTo(BW / 2 - 6, -BH / 2 + i * (BH / 4)); ctx.stroke(); }
    ctx.fillStyle = C.paper; ctx.fillRect(-20, -BH / 2, 40, BH);
    ctx.restore();
  }
  /** Gold tag, text centred. */
  function tag(ctx, x, y, k, str, t, rot = 0) {
    if (k <= 0) return;
    const size = 58, w = measure(ctx, str, FONT, size, 1) + 70, h = 106;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + 0.04 * Math.sin(t * 2.3)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: C.ink, ls: 1 });
    ctx.restore();
  }
  /** A paper sign on a string, swinging: FOR SALE. */
  function forSale(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 * Math.sin(t * 2.6)); ctx.scale(k, k);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(0, -70); ctx.lineTo(90, 0); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -170, 0, 340, 110, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = RED; ctx.stroke();
    text(ctx, "FOR SALE", 0, 58, { font: FONT, size: 62, fill: RED, ls: 2 });
    ctx.restore();
  }
  /** An office door with a name plate; open 0..1 swings it. */
  function door(ctx, x, y, k, open) {
    if (k <= 0) return;
    const w = 260, h = 420;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2 - 22, -h / 2 - 22, w + 44, h + 22, 10); ctx.fillStyle = "#CFC6AD"; ctx.fill(); ctx.shadowColor = "transparent";
    // the light behind the door
    ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillRect(-w / 2, -h / 2, w, h);
    // the door leaf, narrowing as it swings open
    const lw = w * (1 - 0.82 * open);
    ctx.fillStyle = "#3B2A1E"; ctx.fillRect(-w / 2, -h / 2, lw, h);
    ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(-w / 2 + lw - 26, 10, 10, 0, 7); ctx.fill();
    // name plate on the frame, centred
    rrect(ctx, -120, -h / 2 - 92, 240, 70, 12); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "APPLE", 0, -h / 2 - 55, { font: FONT, size: 48, fill: C.paper, ls: 3 });
    ctx.restore();
  }
  /** A cinema marquee with bulbs around it and one name in lights, centred. */
  function marquee(ctx, x, y, k, t, str) {
    if (k <= 0) return;
    const w = 760, h = 210;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 14;
    rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    const n = 26;
    for (let i = 0; i < n; i++) {
      const on = (Math.floor(t * 6) + i) % 3 !== 0;
      const p = i / n, per = 2 * (w + h) - 80;
      let d = p * per, bx, by;
      if (d < w - 40) { bx = -w / 2 + 20 + d; by = -h / 2 + 18; } else if ((d -= w - 40) < h - 40) { bx = w / 2 - 18; by = -h / 2 + 20 + d; } else if ((d -= h - 40) < w - 40) { bx = w / 2 - 20 - d; by = h / 2 - 18; } else { d -= w - 40; bx = -w / 2 + 18; by = h / 2 - 20 - d; }
      ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fillStyle = on ? "#FFE7A3" : "rgba(255,197,61,.3)"; ctx.fill();
    }
    text(ctx, str, 0, 6, { font: FONT, size: 108, fill: C.paper, ls: 6, shadow: { color: "rgba(255,197,61,.8)", blur: 30, y: 0 } });
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 100) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 4) + 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 5, { font: FONT, size, fill: color, ls: 4 });
    ctx.restore();
  }
  /** The big share certificate of the reveal: cream, gold border, DISNEY, a seal ("?" until the reveal, then "#1"). */
  function certificate(ctx, x, y, k, t, { seal = "?", sealK = 1 } = {}) {
    if (k <= 0) return;
    const w = 700, h = 440;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.02 + 0.01 * Math.sin(t * 1.3)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = C.gold; rrect(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(160,120,30,.6)"; rrect(ctx, -w / 2 + 34, -h / 2 + 34, w - 68, h - 68, 8); ctx.stroke();
    // guilloche waves
    ctx.strokeStyle = "rgba(160,120,30,.25)"; ctx.lineWidth = 2;
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const xx = -w / 2 + 60 + i * ((w - 120) / 60), yy = 20 + j * 22 + 8 * Math.sin(i * 0.6 + j); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    text(ctx, "DISNEY", 0, -h / 2 + 110, { font: FONT, size: 104, fill: C.ink, ls: 6 });
    // seal
    ctx.save(); ctx.translate(0, h / 2 - 108); ctx.scale(sealK, sealK);
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(-14, -66); ctx.lineTo(0, -84); ctx.lineTo(14, -66); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, seal, seal === "#1" ? -2 : 0, 6, { font: FONT, size: seal === "#1" ? 70 : 84, fill: C.ink });
    ctx.restore();
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 160, y = 1340, s = 0.28, run = false, look = [0.7, -0.6], flip = false, streaks = false;
    const hop = (t0, h = 34) => h * bump(t, t0, 0.35);
    if (t < T.de) { // runs in from the right toward the studio, carrying the money
      const k = tw(t, 0, 1.1, out); x = lerp(1180, 900, k); run = t < 1.1; flip = true; y -= hop(T.h5, 44) + hop(T.pixarH) + hop(T.cash, 30); look = [0.8, -0.6];
    } else if (t < T.lo) { // bursts out of the Apple door, runs to the studio, then to the computer
      const kOut = tw(t, T.apple - 0.2, T.apple + 0.35, out), kA = tw(t, T.d5a - 0.3, T.d5a + 0.3, io), kB = tw(t, T.d5b - 0.3, T.d5b + 0.3, io);
      x = lerp(lerp(lerp(900, 540, tw(t, T.de, T.pushed, io)), 540, kOut), 420, kA); x = lerp(x, 640, kB);
      y = 1340 - 60 * Math.sin(kOut * Math.PI) - hop(T.d5a, 40) - hop(T.d5b, 40);
      run = (t > T.de && t < T.pushed) || (kA > 0.02 && kA < 0.98) || (kB > 0.02 && kB < 0.98); flip = t < T.pushed || (kA > 0.02 && kA < 0.98); streaks = run;
      look = [0.8, -0.8];
    } else if (t < T.ts) { // next to the growing column, watching it rise
      x = lerp(640, 470, tw(t, T.lo, T.lo + 0.5, io)); y = 1340 - hop(T.paying, 30) - hop(T.n50, 46); look = [0.6, -1]; run = t < T.lo + 0.5 && t > T.lo;
    } else if (t < T.di) { // under the marquee
      x = lerp(470, 200, tw(t, T.ts, T.ts + 0.6, io)); y = 1340 - hop(T.toy, 40) - hop(T.computer, 34); look = [0.8, -0.8]; run = t > T.ts && t < T.ts + 0.6;
    } else if (t < T.rev) { // runs under the wall of shares
      const k = tw(t, T.n74 - 0.2, T.n74 + 0.6, io); x = lerp(200, 950, k); y = 1340 - hop(T.bil, 40) - hop(T.stock, 30) - hop(T.half, 44); run = k > 0.02 && k < 0.98; streaks = run; flip = t > T.n74 + 0.6; look = flip ? [0.6, -1] : [0.8, -0.6];
    } else { // beside the certificate
      flip = true; x = 950; y = 1340 - hop(T.largest, 60) - hop(T.share, 40); look = [0.7, -1];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.h5, 0.3) + 0.6 * bump(t, T.apple, 0.3) + 0.7 * bump(t, T.n50 + 0.1, 0.35) + 0.6 * bump(t, T.bought + 0.05, 0.35) + 0.6 * bump(t, T.bil, 0.35) + 0.9 * bump(t, T.largest, 0.4);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.h5, 0.35) + bump(t, T.pixarH) + bump(t, T.lfilm) + bump(t, T.cash) + bump(t, T.apple) + bump(t, T.d5a) + bump(t, T.d5b) + bump(t, T.n50, 0.5) + bump(t, T.toy) + bump(t, T.entirely) + bump(t, T.bought) + bump(t, T.bil, 0.5) + bump(t, T.stock) + bump(t, T.half, 0.5) + bump(t, T.largest, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "JOBS PAID LUCAS", "$5 MILLION FOR PIXAR", 1, { k2: 1 + 0.08 * bump(t, T.h5) });

    // ===== beats 1-3: the studio =====
    const stLeave = tw(t, T.lo - 0.1, T.lo + 0.4, inn), stLeft = tw(t, T.de - 0.1, T.de + 0.4, io);
    const stX = lerp(lerp(300, 270, tw(t, 0, 1, out)), 250, stLeft) - 900 * stLeave, stY = CY - 30 + Math.sin(t * 1.1) * 5;
    const stS = lerp(1.0, 0.85, stLeft) * (1 + 0.06 * bump(t, T.lfilm, 0.5));
    const dim = 0.8 * win(t, T.de - 0.1, T.dpaid + 0.05, 0.2, 0.25); // the Apple door has the stage to itself
    if (stLeave < 1) studio(ctx, stX, stY, stS, t, { a: 1 - dim });

    // ===== the computer (Pixar), beats 1-6 =====
    if (t < T.n74 + 0.4) {
      // hook/lucas: in front of the studio, right; deal: right; losses: left; Toy Story: centre under the marquee; Disney: centre, then off
      const toL = tw(t, T.lo - 0.1, T.lo + 0.45, io), toC = tw(t, T.toy - 0.3, T.toy + 0.3, io), off = tw(t, T.n74 - 0.25, T.n74 + 0.3, inn);
      let cx = lerp(810, 800, tw(t, 0, 1, out)), cy = CY + 40, cs = 1.0;
      cx = lerp(cx, 310, toL); cy = lerp(cy, CY - 10, toL); cs = lerp(cs, 0.95, toL);
      cx = lerp(cx, 540, toC); cy = lerp(cy, CY + 230, toC); cs = lerp(cs, 1.1, toC);
      const toD = tw(t, T.di - 0.1, T.di + 0.4, io); cy = lerp(cy, CY + 60, toD); cs = lerp(cs, 1.2, toD);
      cy += 1300 * off;
      const screen = t > T.toy - 0.3 ? "film" : t > T.lo ? "loss" : "sphere";
      const bz = 1 + 0.07 * (bump(t, T.pixarH, 0.4) + bump(t, T.comp, 0.4) + bump(t, T.computer, 0.4) + bump(t, T.company, 0.4));
      computer(ctx, cx, cy + Math.sin(t * 1.5) * 5, cs * bz, t, { a: 1 - dim, label: tw(t, T.pixarH - 0.1, T.pixarH + 0.2), screen, glow: bump(t, T.comp, 0.7) + bump(t, T.computer, 0.7) + bump(t, T.pixarH, 0.6) });
      // FOR SALE, hung on the computer when Lucas needs the cash, taken down when Jobs pays
      ctx.save(); ctx.globalAlpha *= 1 - dim; forSale(ctx, cx, cy - 250 * cs, pop(t, T.needed - 0.05, 0.3) * (1 - tw(t, T.dpaid - 0.1, T.dpaid + 0.15)) * 0.8, t); ctx.restore();
      // 2006: DISNEY, then SOLD
      chip(ctx, "DISNEY", 540, 560, pop(t, T.disney - 0.08, 0.3) * win(t, T.disney - 0.08, T.n74 - 0.05, 0.1, 0.2), { size: 70, ...CHIP.paper });
      stamp(ctx, "SOLD", cx, cy - 20, pop(t, T.bought - 0.03, 0.26), -0.12, RED, 96);
    }

    // ===== beat 3: the door marked APPLE =====
    const dA = win(t, T.de - 0.1, T.dpaid + 0.1, 0.15, 0.25);
    if (dA > 0) door(ctx, 540, CY + 20, dA * pop(t, T.de - 0.1, 0.3), tw(t, T.pushed - 0.15, T.apple, back));

    // ===== beat 3: two bundles of $5 million (equal, true scale) =====
    const fly = (t0, x0, y0, x1, y1) => { const k = tw(t, t0 - 0.25, t0 + 0.3, io); return [lerp(x0, x1, k), lerp(y0, y1, k) - 160 * Math.sin(k * Math.PI), k]; };
    // A: hook carries it in with Buck, at "$5" of the deal it lands at the studio door
    if (t < T.lo + 0.4) {
      const hk = pop(t, T.h5 - 0.08, 0.3);
      let [ax, ay] = [lerp(1180, 900, tw(t, 0, 1.1, out)), 1240];
      if (t >= T.de) { const [fx, fy] = fly(T.d5a, 540, 1240, stX, stY + 165 * stS + 6); ax = lerp(900, fx, tw(t, T.de, T.de + 0.01)); ay = fy; if (t < T.d5a - 0.25) { ax = lerp(900, 540, tw(t, T.de, T.pushed, io)); ay = 1240; } }
      bundle(ctx, ax, ay, 0.9 * (t < T.de ? hk : 1), { a: 1 - stLeave });
      tag(ctx, Math.min(ax, 760), ay - 110, (t < T.de ? hk : 0) * win(t, 0, T.lu + 0.1, 0.01, 0.2), "$5 MILLION", t, -0.04);
      tag(ctx, 540, 1200, pop(t, T.d5a - 0.05, 0.3) * win(t, T.d5a - 0.05, T.d5b - 0.15, 0.01, 0.15), "$5 MILLION", t, -0.03);
    }
    // B: into the computer, then the base of the column
    const colX = 780, colBase = 1250;
    if (t > T.d5b - 0.3 && t < T.ts + 0.4) {
      const [bx, by] = fly(T.d5b, 640, 1240, 800, CY + 230);
      const toCol = tw(t, T.lo - 0.1, T.lo + 0.45, io), gone = tw(t, T.ts - 0.1, T.ts + 0.35, inn);
      bundle(ctx, lerp(bx, colX, toCol) + 1200 * gone, lerp(by, colBase, toCol), 0.9 * lerp(1, 1 / 0.9, toCol));
      tag(ctx, 540, 1200, pop(t, T.d5b - 0.05, 0.3) * win(t, T.d5b - 0.05, T.lo, 0.01, 0.2), "$5 MILLION MORE", t, 0.04);
    }
    // ===== beat 4: the column grows to ten bundles: about $50 million =====
    if (t > T.lo && t < T.ts + 0.4) {
      const gone = tw(t, T.ts - 0.1, T.ts + 0.35, inn);
      const n = 1 + Math.floor(9 * tw(t, T.paying - 0.15, T.n50 + 0.25, ease.easeLinear) + 1e-6);
      for (let i = 1; i < n; i++) {
        const k = clamp((tw(t, T.paying - 0.15, T.n50 + 0.25, ease.easeLinear) * 9 - (i - 1)) * 3);
        bundle(ctx, colX + 1200 * gone, colBase - i * (BH + BG) - 120 * (1 - out(clamp(k))), 1, { a: clamp(k * 2) });
      }
      const topY = colBase - 9 * (BH + BG) - 110;
      chip(ctx, "CLOSE TO $50 MILLION", 540 + 1200 * gone, 560, pop(t, T.n50 - 0.1, 0.3) * (1 + 0.08 * bump(t, T.n50 + 0.3, 0.4)), { size: 60, ...CHIP.gold });
      void topY;
    }

    // ===== beats 2, 5, 6: the years, one at a time, under the headline =====
    chip(ctx, "1986", 540, 520, pop(t, T.y1986 - 0.05, 0.28) * win(t, T.y1986 - 0.05, T.de, 0.12, 0.2), { size: 60, ...CHIP.paper });
    chip(ctx, "1995", 540, 520, pop(t, T.y1995 - 0.05, 0.28) * win(t, T.y1995 - 0.05, T.di, 0.12, 0.2), { size: 60, ...CHIP.paper });
    chip(ctx, "2006", 540, 520, pop(t, T.y2006 - 0.05, 0.28) * win(t, T.y2006 - 0.05, T.disney - 0.05, 0.12, 0.15), { size: 60, ...CHIP.paper });

    // ===== beat 5: the marquee =====
    const mA = win(t, T.toy - 0.3, T.di + 0.2, 0.01, 0.3);
    if (mA > 0) marquee(ctx, 540, lerp(-200, CY - 170, tw(t, T.toy - 0.3, T.toy + 0.15, back)) - 900 * tw(t, T.di - 0.1, T.di + 0.3, inn), 0.95 * (1 + 0.06 * bump(t, T.toy + 0.1, 0.5)), t, "TOY STORY");

    // ===== beats 6-7: $7.4 billion as 1,480 cells of $5 million; cash -> stock; Jobs's half turns gold =====
    const qA = win(t, T.n74 - 0.2, T.rev + 0.6, 0.15, 0.4);
    if (qA > 0) {
      const enter = tw(t, T.n74 - 0.2, T.n74 + 0.2, back), shrink = tw(t, T.n74 + 0.15, T.n74 + 0.5, io);
      const nCells = Math.round(NQ * tw(t, T.n74 + 0.35, T.bil + 0.55, ease.easeQuadIn));
      const flip = tw(t, T.paidS - 0.1, T.stock + 0.35, ease.easeLinear); // wave, row by row
      const gold = tw(t, T.half - 0.35, T.half + 0.35, ease.easeLinear);
      const fold = tw(t, T.rev - 0.05, T.rev + 0.55, io); // the gold half folds into one certificate
      ctx.save(); ctx.globalAlpha = qA;
      for (let i = 1; i < nCells; i++) {
        const [x, y] = qpos(i), row = Math.floor(i / QC);
        const isPaper = flip * (QROWS + 6) > row + 3 * ((i % QC) / QC);
        const isGold = i < JOBS && gold * (JOBS / QC + 2) > row;
        if (isGold && fold > 0) { // flies to the certificate
          const fx = lerp(x, 540, fold), fy = lerp(y, CY + 20, fold);
          ctx.globalAlpha = qA * (1 - fold); ctx.fillStyle = C.gold; ctx.fillRect(fx - (CW - 4) / 2, fy - (CH - 4) / 2, CW - 4, CH - 4); ctx.globalAlpha = qA; continue;
        }
        ctx.globalAlpha = qA * (1 - 0.75 * fold);
        ctx.fillStyle = isGold ? C.gold : isPaper ? C.paper : C.green;
        ctx.fillRect(x - (CW - 4) / 2, y - (CH - 4) / 2, CW - 4, CH - 4);
        if (isPaper && !isGold) { ctx.fillStyle = "rgba(160,120,30,.6)"; ctx.fillRect(x + 3, y - 2, 4, 4); }
      }
      ctx.globalAlpha = qA;
      // cell 0: the $5 million of 1986, gold, first big then shrunk into its place
      const [q0x, q0y] = qpos(0), side = lerp(300, CH - 4, shrink), qx = lerp(lerp(1400, 540, enter), q0x, shrink), qy = lerp(CY, q0y, shrink);
      const g0 = fold > 0 ? 1 - fold : 1;
      ctx.globalAlpha = qA * g0;
      ctx.shadowColor = "rgba(255,197,61,.6)"; ctx.shadowBlur = lerp(40, 6, shrink);
      rrect(ctx, qx - lerp(300, CW - 4, shrink) / 2, qy - side / 2, lerp(300, CW - 4, shrink), side, lerp(26, 2, shrink)); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      if (shrink < 0.6) { text(ctx, "$5", qx, qy - 34 * (1 - shrink), { font: FONT, size: 120 * (1 - shrink), fill: C.ink, alpha: 1 - shrink / 0.6 }); text(ctx, "MILLION", qx, qy + 64 * (1 - shrink), { font: FONT, size: 60 * (1 - shrink), fill: C.ink, alpha: 1 - shrink / 0.6 }); }
      ctx.restore();
      chip(ctx, "$7.4 BILLION", 540, 520, pop(t, T.n74 - 0.1, 0.3) * win(t, T.n74 - 0.1, T.ha, 0.1, 0.2) * (1 + 0.08 * bump(t, T.bil, 0.4)), { size: 64, ...CHIP.gold });
      chip(ctx, "IN DISNEY STOCK", 540, 1290, pop(t, T.stock - 0.1, 0.3) * win(t, T.stock - 0.1, T.ha + 0.1, 0.1, 0.2), { size: 56, ...CHIP.paper });
      // Jobs's share: the name centred on the gold part
      const gRows = JOBS / QC;
      chip(ctx, "JOBS", 540, QY0 + (gRows * CH) / 2 - CH / 2, pop(t, T.half - 0.05, 0.3) * win(t, T.half - 0.05, T.rev + 0.1, 0.1, 0.2), { size: 72, ...CHIP.gold });
    }

    // ===== beat 8: the certificate (the reveal) =====
    const cK = tw(t, T.rev + 0.2, T.rev + 0.7, back);
    if (cK > 0) {
      const isOne = t >= T.largest - 0.04;
      certificate(ctx, 540, CY + 20, cK * (1 + 0.05 * bump(t, T.disneys, 0.4)), t, { seal: isOne ? "#1" : "?", sealK: isOne ? pop(t, T.largest - 0.04, 0.32) * (1 + 0.1 * bump(t, T.largest + 0.3, 0.4)) : 1 });
      chip(ctx, "LARGEST INDIVIDUAL", 540, 560, pop(t, T.largest - 0.06, 0.3), { size: 58, ...CHIP.gold });
      chip(ctx, "SHAREHOLDER", 540, 665, pop(t, T.share - 0.06, 0.3), { size: 66, ...CHIP.gold });
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.h5 - 0.08, type: "pop" }, { t: T.pixarH - 0.05, type: "swish" },
    { t: T.y1986 - 0.05, type: "pop" }, { t: T.lfilm - 0.05, type: "swish" }, { t: T.needed - 0.05, type: "pop" },
    { t: T.de - 0.1, type: "whoosh", dur: 0.45 }, { t: T.apple - 0.05, type: "thud" }, { t: T.d5a - 0.3, type: "swish" }, { t: T.d5a - 0.05, type: "pop" }, { t: T.d5b - 0.3, type: "swish" }, { t: T.d5b - 0.05, type: "pop" },
    { t: T.lo - 0.1, type: "whoosh", dur: 0.45 }, { t: T.losing - 0.1, type: "swish" }, { t: T.paying - 0.15, type: "rise", dur: T.n50 + 0.25 - T.paying }, { t: T.n50 - 0.1, type: "thud" },
    { t: T.ts - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y1995 - 0.05, type: "pop" }, { t: T.toy - 0.3, type: "swish" }, { t: T.toy + 0.05, type: "thud" }, { t: T.entirely - 0.05, type: "pop" },
    { t: T.di - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y2006 - 0.05, type: "pop" }, { t: T.disney - 0.08, type: "pop" }, { t: T.bought - 0.03, type: "thud" },
    { t: T.n74 - 0.2, type: "whoosh", dur: 0.4 }, { t: T.n74 + 0.35, type: "rise", dur: T.bil + 0.2 - T.n74 }, { t: T.paidS - 0.1, type: "swish" }, { t: T.stock - 0.1, type: "pop" },
    { t: T.half - 0.35, type: "rise", dur: 0.6 }, { t: T.half - 0.05, type: "pop" },
    { t: T.rev - 0.05, type: "whoosh", dur: 0.5 }, { t: T.largest - 0.06, type: "thud" }, { t: T.share - 0.06, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
