// Blockbuster could have bought Netflix for $50 million (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: the video store and the DVD mailer -> the mailer opens, a DVD, "late fees" crossed out, the 2000 loss
// -> a plane to Dallas, the store, the mailer offered with its $50 million tag -> NO stamped on it, the founder's account of a held-back laugh
// -> the store becomes one dot of a grid that fills to 9,094 dots (one per store, true count, 2004)
// -> 2010: BANKRUPT, the grid turns red -> Netflix's 2025 revenue as 904 squares of $50 million (one gold: the price)
// -> back to the grid: every dot goes dark but one, which becomes the store in Bend, Oregon (the reveal, on the last line).
// Arithmetic: $45.2 billion (Netflix, full year 2025) / $50 million = 904 squares (the video says "$45 billion", rounded down).
//   2010 - 2000 = 10 years. Netflix 2000 net loss $57,363 thousand (Form S-1, 2002) -> "$57 million".
//   9,094 stores in 2004 (Wikipedia, citing The New York Times, 2011): 9,094 dots, 91 columns x 100 rows minus 6.
// No logos and no brand colours: the names are plain text in the channel type, the store, mailer and DVD are generic drawings.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const WALL = "#1B3F33";

// the 9,094-dot grid: 91 columns, 100 rows (the last row holds 85), centred under the headline
const NS = 9094, GC = 91, GP = 8, GX0 = 540 - (GC * GP) / 2 + GP / 2, GY0 = 575;
const gpos = (i) => [GX0 + (i % GC) * GP, GY0 + Math.floor(i / GC) * GP];
const LAST = 41 * GC + 22; // the one dot that stays lit (no geography implied)
// a fixed pseudo-random order for the dots going dark (same in every frame)
const darkAt = new Float32Array(NS);
for (let i = 0, s = 7; i < NS; i++) { s = (s * 16807) % 2147483647; darkAt[i] = (s % 100000) / 100000; }
// the 904 squares of $50 million: 30 columns
const NQ = 904, QC = 30, QP = 25, QX0 = 540 - (QC * QP) / 2 + QP / 2, QY0 = 590;
const qpos = (i) => [QX0 + (i % QC) * QP, QY0 + Math.floor(i / QC) * QP];

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    nfH: wt("hook", /Netflix/), h50: wt("hook", /\$50/),
    mail: B.mail.start, y2000: wt("mail", /2000/), dvd: wt("mail", /DVDs/), bymail: wt("mail", /^mail/), late: wt("mail", /late/), lost: wt("mail", /lost/), n57: wt("mail", /\$57/),
    off: B.offer.start, flew: wt("offer", /flew/), dallas: wt("offer", /Dallas/), offered: wt("offer", /offered/), whole: wt("offer", /whole/), o50: wt("offer", /\$50/),
    no: B.no.start, saidno: wt("no", /^no\.?$/), founder: wt("no", /founder/), laugh: wt("no", /laugh/),
    grew: B.grew.start, growing: wt("grew", /growing/), n9094: wt("grew", /9,094/), y2004: wt("grew", /2004/),
    bk: B.bankrupt.start, ten: wt("bankrupt", /Ten/), bankr: wt("bankrupt", /bankruptcy/),
    nf: B.netflix.start, nfw: wt("netflix", /Netflix/), took: wt("netflix", /took/), n45: wt("netflix", /\$45/), bil: wt("netflix", /billion/),
    rev: B.reveal.start, stores: wt("reveal", /stores/), exactly: wt("reveal", /exactly/), one: wt("reveal", /^one$/), bb: wt("reveal", /Blockbuster/), open: wt("reveal", /open/), bend: wt("reveal", /Bend/), oregon: wt("reveal", /Oregon/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;
  const CY = 900; // centre of the stage

  // ---------- art ----------
  /** A video store, front view; (x, y) = middle of the facade. 560 x 400. lit = the window glows. */
  function store(ctx, x, y, s, t, { a = 1, lit = 1, sign = true } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 560, h = 400;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = WALL; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.stroke();
    // sign band, name centred in it
    rrect(ctx, -w / 2 + 24, -h / 2 + 22, w - 48, 92, 14); ctx.fillStyle = C.ink; ctx.fill();
    if (sign) text(ctx, "BLOCKBUSTER", 0, -h / 2 + 70, { font: FONT, size: 58, fill: C.paper, ls: 2 });
    // awning stripes
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.paper : "#CFC6AD"; ctx.fillRect(-w / 2 + 24 + i * ((w - 48) / 8), -h / 2 + 122, (w - 48) / 8, 30); }
    // window with shelves of tapes, and the door
    const wx = -w / 2 + 34, wy = -h / 2 + 170, ww = 330, wh = 200;
    rrect(ctx, wx, wy, ww, wh, 10); ctx.fillStyle = lit > 0 ? `rgba(255,197,61,${0.25 + 0.65 * lit})` : "#0A1F18"; ctx.fill();
    ctx.fillStyle = `rgba(3,16,11,${0.35 + 0.3 * (1 - lit)})`;
    for (let r = 0; r < 3; r++) { ctx.fillRect(wx + 14, wy + 50 + r * 60, ww - 28, 8); for (let c = 0; c < 13; c++) ctx.fillRect(wx + 18 + c * 23, wy + 14 + r * 60, 15, 36); }
    rrect(ctx, wx + ww + 30, wy, 140, wh, 10); ctx.fillStyle = lit > 0 ? `rgba(255,197,61,${0.15 + 0.4 * lit})` : "#0A1F18"; ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(wx + ww + 150, wy + 110, 7, 0, 7); ctx.fill();
    if (lit > 0) { ctx.globalAlpha *= 0.35 * lit; ctx.shadowColor = C.gold; ctx.shadowBlur = 60; rrect(ctx, wx, wy, ww, wh, 10); ctx.fillStyle = "rgba(255,197,61,.3)"; ctx.fill(); }
    ctx.restore();
  }
  /** A cream DVD mailer, 460 x 260, "NETFLIX" centred in plain type; open 0..1 lifts the flap and slides a DVD out. */
  function mailer(ctx, x, y, s, t, { a = 1, open = 0, rot = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 460, h = 260;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (open > 0) disc(ctx, 0, -h * 0.12 - 140 * open, 118, t);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
    rrect(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    // flap (folds up when open)
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(0, -h / 2 + 110 * (1 - 2 * open)); ctx.lineTo(w / 2, -h / 2); ctx.closePath();
    ctx.fillStyle = open > 0.5 ? "#E3DAC0" : "#E9E1C9"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.stroke();
    text(ctx, "NETFLIX", 0, 52, { font: FONT, size: 66, fill: C.ink, ls: 3 });
    ctx.restore();
  }
  function disc(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2);
    const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#E6EAEE"); g.addColorStop(0.5, "#9FA9B3"); g.addColorStop(1, "#E9EDF1");
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, -0.6, 0.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, 7); ctx.fillStyle = "#C4CBD2"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.09, 0, 7); ctx.fillStyle = C.bgB; ctx.fill();
    ctx.restore();
  }
  /** A small passenger jet, side view, nose right. */
  function plane(ctx, x, y, s, rot = 0) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#CFC6AD"; ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-190, -80); ctx.lineTo(-160, -80); ctx.lineTo(-110, -14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-190, -16); ctx.lineTo(150, -24); ctx.bezierCurveTo(200, -22, 222, -4, 226, 4); ctx.bezierCurveTo(214, 18, 180, 22, 150, 22); ctx.lineTo(-180, 16); ctx.closePath(); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#B9B096"; ctx.beginPath(); ctx.moveTo(-40, 6); ctx.lineTo(50, 6); ctx.lineTo(-30, 70); ctx.lineTo(-80, 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.ink; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-120 + i * 28, -6, 6, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(176, -16); ctx.lineTo(206, -12); ctx.lineTo(196, -2); ctx.lineTo(176, -4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** Gold price tag on a string, text centred. */
  function tag(ctx, x, y, k, str, t, rot = 0) {
    if (k <= 0) return;
    const size = 64, w = measure(ctx, str, FONT, size, 1) + 80, h = 120;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot + 0.05 * Math.sin(t * 2.3)); ctx.scale(k, k);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -90); ctx.lineTo(-w / 2 + 30, -h / 2 + 30); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-w / 2 + 30, -h / 2 + 30, 10, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, str, 12, 4, { font: FONT, size, fill: C.ink, ls: 1 });
    ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = RED, size = 110) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 4) + 70;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 18); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 5, { font: FONT, size, fill: color, ls: 4 });
    ctx.restore();
  }
  /** A face holding back a laugh: eyes squeezed, lips pressed, a hand over the mouth, shaking. */
  function heldLaugh(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x + 4 * Math.sin(t * 47), y + 3 * Math.cos(t * 41)); ctx.rotate(0.08 * Math.sin(t * 11)); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineCap = "round"; ctx.lineWidth = 11; ctx.strokeStyle = C.ink;
    [-38, 38].forEach((ex) => { ctx.beginPath(); ctx.moveTo(ex - 22, -22); ctx.lineTo(ex, -36); ctx.lineTo(ex + 22, -22); ctx.stroke(); });
    ctx.fillStyle = "rgba(216,54,44,.35)"; [-62, 62].forEach((cx) => { ctx.beginPath(); ctx.ellipse(cx, 18, 22, 14, 0, 0, 7); ctx.fill(); });
    // hand over the mouth
    ctx.fillStyle = C.paper; rrect(ctx, -56, 22, 112, 62, 30); ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.lineWidth = 4; [-20, 6, 32].forEach((fx) => { ctx.beginPath(); ctx.moveTo(fx, 30); ctx.lineTo(fx, 52); ctx.stroke(); });
    // a tear of laughter
    const tp = (t * 1.4) % 1; ctx.globalAlpha = 1 - tp; ctx.fillStyle = "#9FD8FF"; ctx.beginPath(); ctx.arc(-66, -8 + 40 * tp, 9, 0, 7); ctx.fill();
    ctx.restore();
  }
  function cross(ctx, x, y, w, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2 + w * clamp(k), 0); ctx.stroke(); ctx.restore();
  }
  /** The 9,094 dots. fill = how many are shown (0..1); red = bankrupt tint; dark = how far the closing wave has gone (0..1). */
  function grid(ctx, t, { a = 1, fill = 1, red = 0, dark = 0, keepGlow = 0 } = {}) {
    if (a <= 0) return;
    const n = Math.round(NS * clamp(fill));
    ctx.save(); ctx.globalAlpha *= a;
    const lit = red > 0 ? `rgb(${Math.round(lerp(255, 255, red))},${Math.round(lerp(197, 81, red))},${Math.round(lerp(61, 72, red))})` : C.gold;
    ctx.fillStyle = lit;
    for (let i = 0; i < n; i++) {
      if (i === LAST) continue;
      if (dark > 0 && darkAt[i] < dark) continue;
      const [x, y] = gpos(i); ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    ctx.fillStyle = "rgba(255,255,255,.07)"; // the closed ones stay as faint marks
    if (dark > 0) for (let i = 0; i < n; i++) { if (i !== LAST && darkAt[i] < dark) { const [x, y] = gpos(i); ctx.fillRect(x - 3, y - 3, 6, 6); } }
    if (LAST < n) { const [x, y] = gpos(LAST); ctx.fillStyle = keepGlow > 0 ? C.gold : lit; ctx.fillRect(x - 3, y - 3, 6, 6); }
    ctx.restore();
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    let x = 160, y = 1330, s = 0.28, run = false, look = [0.7, -0.6], flip = false;
    const hop = (t0, h = 34) => h * bump(t, t0, 0.35);
    if (t < T.mail) { x = lerp(-120, 170, tw(t, 0, 1.0, out)); run = t < 1.0; y -= hop(T.nfH) + hop(T.h50, 44); look = [0.8, -0.5]; }
    else if (t < T.off) { x = 170; y -= hop(T.dvd) + hop(T.n57, 20); look = t > T.lost ? [0.3, 0.4] : [0.8, -0.8]; }
    else if (t < T.no) { const k = tw(t, T.offered - 0.2, T.offered + 0.5); x = lerp(170, 140, k); run = k > 0.02 && k < 0.98; y -= hop(T.o50, 44); look = [0.8, -0.6]; }
    else if (t < T.grew) { x = 140; y -= hop(T.saidno + 0.05, 50) + hop(T.laugh, 30); look = t < T.laugh ? [0.8, -0.4] : [0.8, -1]; }
    else if (t < T.nf) { const k = tw(t, T.grew - 0.1, T.grew + 0.5); x = lerp(140, 92, k); y = 1330 - hop(T.n9094, 40) - hop(T.bankr, 30); run = k > 0.02 && k < 0.98; look = [0.6, -1]; }
    else { // runs across to the money, then watches the last dot
      const k = tw(t, T.took - 0.1, T.took + 0.8); x = lerp(92, 988, k); y = 1330 - hop(T.bil, 46) - hop(T.one, 40) - hop(T.bend, 40); run = k > 0.02 && k < 0.98;
      flip = t > T.took + 0.8 && t < T.rev - 0.1; look = flip ? [0.6, -1] : t >= T.rev ? [-0.8, -0.8] : [0.8, -0.6];
      if (t >= T.rev - 0.1) flip = true;
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run });
  }

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.saidno + 0.02, 0.35) + 0.7 * bump(t, T.bankr + 0.1, 0.35) + 0.6 * bump(t, T.bil, 0.35) + 0.5 * bump(t, T.lost + 0.1, 0.3);
    const sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.nfH, 0.35) + bump(t, T.h50) + bump(t, T.dvd) + bump(t, T.n57, 0.5) + bump(t, T.dallas) + bump(t, T.o50, 0.5) + bump(t, T.saidno + 0.02, 0.4) + bump(t, T.n9094, 0.5) + bump(t, T.bankr + 0.1, 0.4) + bump(t, T.bil, 0.5) + bump(t, T.bend, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "BLOCKBUSTER COULD BUY", "NETFLIX FOR $50 MILLION", 1, { k2: 1 + 0.08 * bump(t, T.h50) });

    // ===== beat 1: the store and the mailer =====
    const s1 = tw(t, T.mail - 0.1, T.mail + 0.4, inn); // the store slides away for the mailer
    if (s1 < 1) store(ctx, 330 - 900 * s1, CY - 40 + Math.sin(t * 1.1) * 5, 0.9 * (1 + 0.05 * bump(t, 0.05, 0.6)), t);

    // ===== beats 1-4: the mailer =====
    if (t < T.grew + 0.3) {
      // hook: right of the store; beat 2: centre stage, big; beat 3-4: small, on the table in front of the store
      const toC = tw(t, T.mail - 0.1, T.mail + 0.45, back), toT = tw(t, T.offered - 0.25, T.offered + 0.35, out), away = tw(t, T.grew - 0.15, T.grew + 0.3, inn);
      const enter = tw(t, 0, 0.8, out); // already in place at frame 0, settling
      let mx = lerp(lerp(850, 805, enter), 540, toC), my = lerp(CY + 90, CY + 40, toC), ms = lerp(0.62, 1.15, toC);
      mx = lerp(mx, 330, toT); my = lerp(my, CY + 270, toT); ms = lerp(ms, 0.62, toT);
      const flyOff = tw(t, T.off - 0.1, T.off + 0.3, inn) * (1 - toT); // leaves for Dallas, comes back on the table
      my -= 1200 * flyOff;
      const pushed = tw(t, T.saidno - 0.05, T.saidno + 0.35, out); // pushed back across the table
      mx -= 120 * pushed;
      const open = tw(t, T.dvd - 0.25, T.dvd + 0.3, back) * (1 - tw(t, T.lost - 0.3, T.lost + 0.1));
      mailer(ctx, mx, my + Math.sin(t * 1.5) * 5 + 1300 * away, ms * (1 + 0.05 * bump(t, T.nfH, 0.4)), t, { open, rot: -0.03 + 0.06 * pushed });
      // the price tag on the offer
      tag(ctx, 700, my - 20 + 1300 * away, pop(t, T.o50 - 0.08, 0.3) * (1 + 0.1 * bump(t, T.o50 + 0.3, 0.4)), "$50 MILLION", t, 0.04);
      stamp(ctx, "NO", mx, my - 10 + 1300 * away, pop(t, T.saidno - 0.03, 0.26), -0.14);
    }
    // beat 2: the year, then "late fees" crossed out, then the loss: one label at a time, centred under the mailer
    const yA = win(t, T.y2000 - 0.05, T.off, 0.15, 0.25);
    chip(ctx, "2000", 540, 520, yA * pop(t, T.y2000 - 0.05, 0.28), { size: 60, ...CHIP.paper });
    const lfA = win(t, T.late - 0.1, T.lost - 0.05, 0.12, 0.15);
    if (lfA > 0) { chip(ctx, "LATE FEES", 540, CY + 290, pop(t, T.late - 0.1, 0.28) * lfA, { size: 64 }); cross(ctx, 540, CY + 290, 400, tw(t, T.late + 0.1, T.late + 0.45) * lfA); }
    const lossA = win(t, T.lost - 0.05, T.off + 0.05, 0.12, 0.2);
    chip(ctx, "−$57 MILLION", 540, CY + 290, lossA * pop(t, T.lost - 0.05, 0.3) * (1 + 0.1 * bump(t, T.n57, 0.4)), { size: 76, ...CHIP.red });

    // ===== beat 3: a plane to Dallas, the store, the offer =====
    const pk = tw(t, T.off - 0.1, T.dallas + 0.3, ease.easeQuadInOut);
    if (pk > 0 && pk < 1) plane(ctx, lerp(-260, 1340, pk), CY - 120 - 160 * Math.sin(pk * Math.PI) + 120 * pk, 1.1, -0.08 + 0.2 * pk);
    const stA = tw(t, T.dallas - 0.15, T.dallas + 0.4, back), stOut = tw(t, T.grew - 0.1, T.grew + 0.45, ease.easeCubicInOut);
    if (stA > 0 && t < T.grew + 0.5) {
      // on "grew" the store shrinks into its own dot of the grid
      const [gx, gy] = gpos(0);
      store(ctx, lerp(540, gx, stOut), lerp(lerp(1500, CY - 60, stA), gy, stOut), lerp(0.85, 0.011, stOut) * (1 + 0.04 * bump(t, T.saidno, 0.4)), t, { a: 1 - 0.6 * stOut * stOut });
    }
    heldLaugh(ctx, 890, CY - 300, 0.9 * pop(t, T.laugh - 0.35, 0.3) * (1 - tw(t, T.grew - 0.2, T.grew + 0.05)), t);

    // ===== beats 5-6, 8: the 9,094 stores =====
    const gIn = tw(t, T.grew - 0.05, T.grew + 0.3), gOut = tw(t, T.nf - 0.1, T.nf + 0.35, inn), gBack = tw(t, T.rev - 0.15, T.rev + 0.3, out);
    const gx = t < T.rev - 0.15 ? -1100 * gOut : 1100 * (1 - gBack);
    if (gIn > 0 && (gOut < 1 || gBack > 0)) {
      const fill = tw(t, T.growing - 0.1, T.n9094 + 0.35, ease.easeQuadIn);
      const red = tw(t, T.bankr - 0.05, T.bankr + 0.4);
      const dark = tw(t, T.stores - 0.1, T.one - 0.1, ease.easeQuadIn);
      // the closing-in on the last dot (reveal)
      const zk = tw(t, T.one - 0.05, T.bb + 0.1, ease.easeCubicInOut), [lx, ly] = gpos(LAST);
      const gz = lerp(1, 7, zk), cx = lerp(lx, lx, zk), cy = lerp(ly, ly, zk);
      ctx.save(); ctx.translate(gx, 0);
      ctx.translate(lerp(lx, 540, zk), lerp(ly, CY + 40, zk)); ctx.scale(gz, gz); ctx.translate(-cx, -cy);
      grid(ctx, t, { a: gIn, fill, red, dark, keepGlow: t > T.one - 0.1 ? 1 : 0 });
      ctx.restore();
      // the last one lights up and becomes the store
      if (t > T.one - 0.12) {
        const sx2 = 540 + gx, sy2 = CY + 40, gk = pop(t, T.one - 0.12, 0.3);
        ctx.save(); ctx.globalAlpha = 0.5 * gk * (0.7 + 0.3 * Math.sin(t * 6)); ctx.beginPath(); ctx.arc(sx2, sy2, 40 + 220 * zk, 0, 7); ctx.fillStyle = "rgba(255,197,61,.25)"; ctx.fill(); ctx.restore();
        const bk = tw(t, T.bb - 0.15, T.bb + 0.35, back);
        store(ctx, sx2, sy2, lerp(0.05, 0.9, bk), t, { a: clamp(bk * 3), lit: 1 });
        chip(ctx, "BEND, OREGON", 540 + gx, sy2 - 300, pop(t, T.bend - 0.08, 0.3) * (1 + 0.08 * bump(t, T.oregon, 0.4)), { size: 84, ...CHIP.gold });
      }
    }
    // labels for the grid: one at a time, centred over it
    const cA = win(t, T.n9094 - 0.1, T.bk + 0.05, 0.12, 0.15);
    chip(ctx, "9,094 STORES", 540, 505, cA * pop(t, T.n9094 - 0.1, 0.3) * (1 + 0.08 * bump(t, T.n9094 + 0.3, 0.4)), { size: 64, ...CHIP.gold });
    const tA = win(t, T.ten - 0.05, T.nf + 0.05, 0.12, 0.2);
    chip(ctx, "2010", 540, 505, tA * pop(t, T.ten - 0.05, 0.28), { size: 64, ...CHIP.paper });
    stamp(ctx, "BANKRUPT", 540, CY + 50, pop(t, T.bankr - 0.05, 0.26) * win(t, T.bankr - 0.05, T.nf + 0.1, 0.05, 0.2), -0.1, C.red, 100);

    // ===== beat 7: Netflix's 2025 revenue, 904 squares of $50 million =====
    const nA = win(t, T.nf - 0.1, T.rev, 0.2, 0.25);
    if (nA > 0) {
      const enter = tw(t, T.nf - 0.1, T.nf + 0.35, back), shrink = tw(t, T.took - 0.2, T.took + 0.25, ease.easeCubicInOut);
      const [q0x, q0y] = qpos(0);
      const bigX = lerp(1400, 540, enter), bigY = CY - 20;
      ctx.save(); ctx.globalAlpha = nA;
      // the price Blockbuster turned down: one gold square, then square 1 of 904
      const side = lerp(380, QP - 4, shrink), qx = lerp(bigX, q0x, shrink), qy = lerp(bigY, q0y, shrink);
      ctx.shadowColor = "rgba(255,197,61,.6)"; ctx.shadowBlur = lerp(40, 8, shrink);
      rrect(ctx, qx - side / 2, qy - side / 2, side, side, lerp(28, 3, shrink)); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      if (shrink < 0.6) text(ctx, "$50", qx, qy - 40 * (1 - shrink), { font: FONT, size: 120 * (1 - shrink), fill: C.ink, alpha: 1 - shrink / 0.6 });
      if (shrink < 0.6) text(ctx, "MILLION", qx, qy + 70 * (1 - shrink), { font: FONT, size: 66 * (1 - shrink), fill: C.ink, alpha: 1 - shrink / 0.6 });
      // the other 903 pour in, row by row
      const n = Math.round(NQ * tw(t, T.took + 0.1, T.bil + 0.1, ease.easeQuadIn));
      ctx.fillStyle = C.green;
      for (let i = 1; i < n; i++) { const [x, y] = qpos(i); ctx.fillRect(x - (QP - 4) / 2, y - (QP - 4) / 2, QP - 4, QP - 4); }
      ctx.restore();
      chip(ctx, "$45 BILLION IN 2025", 540, 505, nA * pop(t, T.n45 - 0.1, 0.3) * (1 + 0.08 * bump(t, T.bil, 0.4)), { size: 64, ...CHIP.green });
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.nfH - 0.04, type: "pop" }, { t: T.h50 - 0.04, type: "thud" },
    { t: T.mail - 0.1, type: "whoosh", dur: 0.45 }, { t: T.y2000 - 0.05, type: "pop" }, { t: T.dvd - 0.2, type: "swish" }, { t: T.late - 0.1, type: "pop" }, { t: T.late + 0.1, type: "swish" }, { t: T.lost - 0.05, type: "thud" },
    { t: T.off - 0.1, type: "whoosh", dur: 0.9 }, { t: T.dallas - 0.15, type: "thud" }, { t: T.offered - 0.25, type: "swish" }, { t: T.o50 - 0.08, type: "pop" },
    { t: T.saidno - 0.03, type: "thud" }, { t: T.laugh - 0.35, type: "pop" },
    { t: T.grew - 0.1, type: "whoosh", dur: 0.5 }, { t: T.growing - 0.1, type: "rise", dur: T.n9094 + 0.35 - T.growing }, { t: T.n9094 - 0.1, type: "pop" },
    { t: T.ten - 0.05, type: "pop" }, { t: T.bankr - 0.05, type: "thud" },
    { t: T.nf - 0.1, type: "whoosh", dur: 0.45 }, { t: T.took - 0.2, type: "swish" }, { t: T.took + 0.1, type: "rise", dur: T.bil - T.took }, { t: T.n45 - 0.1, type: "pop" },
    { t: T.rev - 0.15, type: "whoosh", dur: 0.45 }, { t: T.one - 0.12, type: "pop" }, { t: T.bb - 0.15, type: "rise", dur: 0.5 }, { t: T.bend - 0.08, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
