// A movie theater keeps only half of your ticket (The Real Business, idea 2).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: a ticket torn where the studio's share ends, then a dollar bill cut where the food cost ends.
// Scale (AMC 10-K, fiscal 2025, U.S. markets):
//   film exhibition costs $1,020.5M / admissions $1,992.0M = 0.512  -> the ticket is torn at 51.2% of its width
//   food and beverage costs $241.2M / food and beverage revenue $1,335.5M = 0.181 -> the bill is cut at 18.1% of its width
//   In the comparison both strips are 800 px = $1.00, so 1 cent = 8 px.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const FILM = 1020.5 / 1992.0; // 0.512
const FOOD = 241.2 / 1335.5; // 0.181
const cents = (f) => Math.round(f * 100);

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    half: wt("hook", /half/), studio: wt("hook", /studio/),
    amc: B.amc.start, chain: wt("amc", /AMC/), n51: wt("amc", /51/), year: wt("amc", /last/),
    left: B.left.start, n49: wt("left", /49/), bldg: wt("left", /building/), proj: wt("left", /projectors/), staff: wt("left", /staff/), power: wt("left", /power/),
    turn: B.turn.start, not: wt("turn", /not/), where: wt("turn", /where/),
    counter: B.counter.start, dollar: wt("counter", /dollar/), corn: wt("counter", /popcorn/), soda: wt("counter", /soda/), food: wt("counter", /food/), n18: wt("counter", /18/),
    keeps: B.keeps.start, n82: wt("keeps", /82/),
    beats: B.beats.start, d2: wt("beats", /dollar,/), machine: wt("beats", /machine/), win: wt("beats", /beats/), screen: wt("beats", /screen/),
    reveal: B.reveal.start, movie: wt("reveal", /movie/), came: wt("reveal", /came/), biz: wt("reveal", /business/), popcorn: wt("reveal", /popcorn/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;

  // ---------- art ----------
  /** Paper ticket, centred on the origin. The perforation sits at FILM of its width. */
  function ticketArt(ctx, w, h) {
    const px = -w / 2 + w * FILM;
    rrect(ctx, -w / 2, -h / 2, w, h, h * 0.1); ctx.fillStyle = C.paper; ctx.fill();
    ctx.globalCompositeOperation = "destination-out"; // notches at the perforation and the two ends
    [[px, -h / 2], [px, h / 2], [-w / 2, 0], [w / 2, 0]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, h * 0.085, 0, 7); ctx.fill(); });
    ctx.globalCompositeOperation = "source-over";
    rrect(ctx, -w / 2 + h * 0.09, -h / 2 + h * 0.09, w - h * 0.18, h - h * 0.18, h * 0.06); ctx.lineWidth = Math.max(3, h * 0.016); ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke();
    ctx.setLineDash([h * 0.045, h * 0.045]); ctx.lineWidth = Math.max(3, h * 0.014); ctx.strokeStyle = "rgba(3,16,11,.55)";
    ctx.beginPath(); ctx.moveTo(px, -h / 2 + h * 0.1); ctx.lineTo(px, h / 2 - h * 0.1); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "ADMIT", -w / 2 + w * FILM / 2, 0, { font: FONT, size: h * 0.3, fill: C.ink, ls: 2 });
    text(ctx, "ONE", px + w * (1 - FILM) / 2, 0, { font: FONT, size: h * 0.3, fill: C.ink, ls: 2 });
  }
  /** Flat dollar bill in the channel green, centred on the origin. */
  function billArt(ctx, w, h) {
    rrect(ctx, -w / 2, -h / 2, w, h, h * 0.12); ctx.fillStyle = C.green; ctx.fill();
    rrect(ctx, -w / 2 + h * 0.1, -h / 2 + h * 0.1, w - h * 0.2, h - h * 0.2, h * 0.07); ctx.lineWidth = Math.max(3, h * 0.03); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.42, h * 0.3, 0, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    text(ctx, "$1", 0, h * 0.02, { font: FONT, size: h * 0.36, fill: C.ink });
    [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([sx, sy]) => text(ctx, "1", sx * (w / 2 - h * 0.3), sy * h * 0.2, { font: FONT, size: h * 0.2, fill: "rgba(3,16,11,.6)" }));
  }
  /** One horizontal slice [f0, f1] of a strip of art that is w x h and centred on (cx, cy). */
  function piece(ctx, art, cx, cy, w, h, f0, f1, { dx = 0, dy = 0, rot = 0, s = 1, alpha = 1, tint = null, tintA = 0, glow = null } = {}) {
    if (alpha <= 0 || s <= 0) return;
    const pcx = cx - w / 2 + w * (f0 + f1) / 2, pw = w * (f1 - f0);
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(pcx + dx, cy + dy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = glow || "rgba(0,0,0,.5)"; ctx.shadowBlur = glow ? 60 : 26; ctx.shadowOffsetY = glow ? 0 : 12;
    rrect(ctx, -pw / 2 + 4, -h / 2 + 4, pw - 8, h - 8, 10); ctx.fillStyle = glow || "rgba(0,0,0,.6)"; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.rect(-pw / 2, -h / 2 - 2, pw, h + 4); ctx.clip();
    ctx.save(); ctx.translate(cx - pcx, 0); art(ctx, w, h); ctx.restore();
    if (tint && tintA > 0) { ctx.globalAlpha *= tintA; ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = tint; ctx.fillRect(-pw / 2, -h / 2 - 2, pw, h + 4); }
    ctx.restore();
  }
  /** Striped popcorn tub, generic: no brand. (x, y) is the centre of the tub body. */
  function tub(ctx, x, y, s, a = 1, glow = 0) {
    if (a <= 0 || s <= 0) return;
    const tw2 = 150, bw = 108, hh = 165; // half widths top and bottom, half height
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    // popcorn heap behind the rim
    const heap = [[-118, -178, 44], [-62, -214, 50], [4, -232, 54], [70, -212, 50], [122, -176, 44], [-30, -176, 46], [38, -178, 46], [-92, -168, 38], [96, -160, 36], [0, -196, 44]];
    ctx.save(); if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.8 * glow})`; ctx.shadowBlur = 90; }
    heap.forEach(([px, py, r], i) => { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fillStyle = i % 3 === 0 ? "#FFE9A8" : C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.stroke(); });
    ctx.restore();
    const body = () => { ctx.beginPath(); ctx.moveTo(-tw2, -hh); ctx.lineTo(tw2, -hh); ctx.lineTo(bw, hh); ctx.lineTo(-bw, hh); ctx.closePath(); };
    ctx.save(); ctx.shadowColor = glow > 0 ? `rgba(255,197,61,${0.8 * glow})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = glow > 0 ? 90 : 34; ctx.shadowOffsetY = glow > 0 ? 0 : 16; body(); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); body(); ctx.clip();
    for (let i = 0; i < 7; i += 2) { // red stripes that narrow toward the base
      const a0 = -1 + (i / 7) * 2, a1 = -1 + ((i + 1) / 7) * 2;
      ctx.beginPath(); ctx.moveTo(a0 * tw2, -hh); ctx.lineTo(a1 * tw2, -hh); ctx.lineTo(a1 * bw, hh); ctx.lineTo(a0 * bw, hh); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
    }
    ctx.restore();
    rrect(ctx, -tw2 - 10, -hh - 16, tw2 * 2 + 20, 34, 12); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    rrect(ctx, -112, -44, 224, 88, 44); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "POPCORN", 0, 3, { font: FONT, size: 38, fill: C.ink });
    ctx.restore();
  }
  /** Paper soda cup with a lid and a straw. */
  function cup(ctx, x, y, s, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(10, -120); ctx.lineTo(34, -230); ctx.lineTo(80, -244); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.moveTo(-74, -100); ctx.lineTo(74, -100); ctx.lineTo(54, 130); ctx.lineTo(-54, 130); ctx.closePath(); ctx.fillStyle = "#1E5A48"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-70, -50); ctx.lineTo(70, -50); ctx.lineTo(63, 30); ctx.lineTo(-63, 30); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    text(ctx, "SODA", 0, -8, { font: FONT, size: 34, fill: C.ink });
    rrect(ctx, -86, -128, 172, 34, 12); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
  /** Rubber stamp. */
  function stamp(ctx, str, x, y, k, rot, color = C.red, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 56;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 14); ctx.fillStyle = "rgba(3,16,11,.82)"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }

  // ---------- timeline helpers ----------
  const tear = (t) => tw(t, T.half - 0.04, T.half + 0.28, back); // the ticket splits on "half"
  const away = (t) => tw(t, T.studio - 0.1, T.studio + 0.5); // the studio's half leaves
  const focus = (t) => tw(t, T.left - 0.05, T.left + 0.5); // close in on the theater's half
  const pan = (t) => tw(t, T.counter - 0.05, T.counter + 0.55); // walk to the counter
  const cut = (t) => tw(t, T.n18 - 0.05, T.n18 + 0.3, back); // the bill is cut on "18"
  const cmp = (t) => tw(t, T.beats, T.beats + 0.5); // dollar for dollar
  const fin = (t) => tw(t, T.reveal, T.reveal + 0.4); // back to the ticket
  const TK = { x: 540, y: 850, w: 880, h: 340 }; // the whole ticket, as in frame 0
  const BL = { x: 510, y: 1196, w: 800, h: 170 }; // the popcorn dollar
  const ST = { x: 510, y: 916, w: 800, h: 130 }; // the ticket dollar in the comparison

  function buck(ctx, t) {
    let x, y, s = 0.42, run = false, look = [0.5, -0.5], flip = false;
    if (t < T.half) { x = lerp(30, 230, tw(t, 0, 1.15, out)); y = 1250; run = t < 1.15; look = [0.5, -0.8];
    } else if (t < T.left) { // follows the studio's half
      const k = away(t); x = lerp(230, 300, k); y = lerp(1250, 1130, k) - 60 * bump(t, T.half, 0.4) - 40 * bump(t, T.n51, 0.4); s = lerp(0.42, 0.36, k); run = k > 0.02 && k < 0.98; look = [0.1, -0.9];
    } else if (t < T.counter) { // comes back for what is left
      const k = tw(t, T.left, T.left + 0.6), q = tw(t, T.not - 0.1, T.not + 0.35); x = lerp(lerp(300, 540, k), 230, q); y = lerp(1130, 1258, k) - 34 * bump(t, T.where, 0.4); s = lerp(0.36, 0.31, k); run = k < 0.98 || (q > 0.02 && q < 0.98); flip = q > 0.02 && q < 0.98; look = q > 0.5 ? [0.8, -0.6] : [0, -0.9];
    } else if (t < T.beats) { // walks to the counter and stands on it
      const k = tw(t, T.counter, T.counter + 0.75); x = lerp(230, 196, k); y = lerp(1258, 877, k) - 70 * bump(t, T.n82, 0.45); s = lerp(0.31, 0.36, k); run = k < 0.98; look = [0.7, 0.7];
    } else if (t < T.reveal) { // hops down onto the popcorn dollar
      const k = tw(t, T.beats, T.beats + 0.45); x = lerp(196, 880, k); y = lerp(877, 640, k) - 46 * bump(t, T.win, 0.4); s = lerp(0.36, 0.3, k); run = k > 0.02 && k < 0.98; look = [-0.7, 0.8];
    } else { const k = fin(t); x = lerp(880, 230, k); y = lerp(640, 1250, k) - 60 * bump(t, T.popcorn, 0.4); s = lerp(0.3, 0.42, k); run = k > 0.02 && k < 0.98; flip = run; look = [0.6, -0.4]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.half, 0.4) + 0.7 * bump(t, T.n18, 0.35), sx = Math.sin(t * 90) * 14 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.03 * tw(t, 0, T.half) * (1 - tw(t, T.amc, T.amc + 0.4)) + 0.05 * (bump(t, T.n51) + bump(t, T.n49, 0.35) + bump(t, T.n18) + bump(t, T.n82, 0.5) + bump(t, T.popcorn, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "THE THEATER KEEPS", "HALF YOUR TICKET", 1, { k2: 1 + 0.1 * bump(t, T.half) });
    // the hidden slice: a "?" from the second beat, named only on the last word
    const named = t >= T.popcorn - 0.05, qK = pop(t, T.amc + 0.1, 0.3) * (1 + 0.12 * bump(t, T.where, 0.5) + 0.2 * bump(t, T.popcorn - 0.05, 0.5));
    chip(ctx, named ? "THE REAL BUSINESS: THE POPCORN" : "THE REAL BUSINESS: ?", 540, 480, qK, { size: 36, ...(named ? CHIP.green : CHIP.gold) });

    // ===== the ticket (beats 1-4, and again at the end) =====
    const p = pan(t), f = fin(t), gx = -1250 * p * (1 - (t >= T.reveal ? 1 : 0));
    const k1 = tear(t), k2 = away(t), k3 = focus(t), drift = Math.sin(t * 1.5) * 7, rot = -0.04 + 0.012 * Math.sin(t * 1.1);
    if (t < T.counter + 0.6) {
      ctx.save(); ctx.translate(gx, 0);
      const toQ = tw(t, T.where - 0.05, T.where + 0.35); // the theater's half steps aside for the question
      // studio's half: tears off, flies up to the left, then waits small in the corner
      const lx = lerp(lerp(-38 * k1, -44, k2), -160, k3), ly = lerp(lerp(0, -84, k2), -196, k3) + drift, ls = lerp(1, 0.5, k3);
      const n51 = pop(t, T.n51 - 0.04, 0.3);
      piece(ctx, ticketArt, TK.x, TK.y, TK.w, TK.h, 0, FILM, { dx: lx, dy: ly, rot: rot - 0.05 * k2, s: ls, alpha: 1 - 0.35 * k3, tint: C.ink, tintA: 0.78 * clamp((t - T.n51 + 0.1) / 0.2) });
      const lcx = TK.x - TK.w / 2 + TK.w * FILM / 2 + lx, lcy = TK.y + ly;
      if (n51 > 0) text(ctx, `${cents(FILM)}¢`, lcx, lcy + 4, { font: FONT, size: 200 * ls * (0.7 + 0.3 * n51), fill: C.gold, alpha: 1 - 0.2 * k3, stroke: C.ink, sw: 16 });
      chip(ctx, "TO THE STUDIO", lcx, lcy - TK.h / 2 - 50, pop(t, T.studio - 0.05, 0.3) * (1 - k3), { size: 40, ...CHIP.paper });
      chip(ctx, "AMC, 2025", lcx, lcy + TK.h / 2 + 52, pop(t, T.chain - 0.05, 0.3) * (1 - k3), { size: 38, ...CHIP.gold });
      // theater's half: stays, then comes to the centre and carries the costs
      const sag = 7 * (clamp((t - T.bldg) / 0.15) + clamp((t - T.proj) / 0.15) + clamp((t - T.staff) / 0.15) + clamp((t - T.power) / 0.15)) * (1 - toQ);
      const rx = lerp(lerp(38 * k1, 16, k2), -225, k3), ry = lerp(lerp(0, 74, k2), -60, k3) + drift * 0.8 + sag + lerp(0, -30, toQ), rs = lerp(lerp(1, 1.1, k3), 0.9, toQ);
      const rcx = TK.x - TK.w / 2 + TK.w * (1 + FILM) / 2 + rx, rcy = TK.y + ry, n49 = pop(t, T.n49 - 0.04, 0.3);
      piece(ctx, ticketArt, TK.x, TK.y, TK.w, TK.h, FILM, 1, { dx: rx, dy: ry, rot: rot + 0.04 * k2 * (1 - k3), s: rs, tint: C.ink, tintA: 0.78 * clamp((t - T.n49 + 0.1) / 0.2) + 0.12 * toQ });
      if (n49 > 0) text(ctx, `${cents(1 - FILM)}¢`, rcx, rcy + 4, { font: FONT, size: 176 * rs / 1.1 * (0.7 + 0.3 * n49), fill: C.white, stroke: C.ink, sw: 16 });
      chip(ctx, "THE THEATER", rcx, rcy - TK.h / 2 * rs - 44, pop(t, T.studio + 0.15, 0.3), { size: 40, ...CHIP.paper });
      // what the 49 cents has to cover (named one by one; not drawn to scale, so no slices)
      [["THE BUILDING", T.bldg, 322, 1066], ["PROJECTORS", T.proj, 758, 1066], ["THE STAFF", T.staff, 322, 1162], ["THE POWER", T.power, 758, 1162]].forEach(([s, t0, x, y]) => {
        chip(ctx, s, x, y, pop(t, t0 - 0.04, 0.26) * (1 - tw(t, T.where - 0.1, T.where + 0.2)), { size: 42 });
      });
      stamp(ctx, "NOT HERE", rcx, rcy + 4, pop(t, T.not - 0.03, 0.25), -0.16);
      const qA = win(t, T.where - 0.02, T.counter + 0.1, 0.12, 0.2);
      if (qA > 0) text(ctx, "?", 600, 1150, { font: FONT, size: 400 * (0.7 + 0.3 * pop(t, T.where - 0.02, 0.35)), fill: C.gold, alpha: qA, stroke: C.ink, sw: 22 });
      ctx.restore();
    }

    // ===== the counter (beats 5-7) =====
    if (t >= T.counter - 0.05 && t < T.reveal + 0.5) {
      const c = cmp(t), gone = tw(t, T.reveal, T.reveal + 0.35);
      ctx.save(); ctx.translate(1250 * (1 - p), 0); ctx.globalAlpha = 1 - gone;
      // tub, soda and the counter top; they shrink upward to make room for the comparison
      ctx.save(); ctx.translate(540, lerp(1000, 742, c)); ctx.scale(lerp(1, 0.5, c), lerp(1, 0.5, c)); ctx.translate(-540, -1000);
      rrect(ctx, 70, 985, 940, 34, 12); ctx.fillStyle = C.paper; ctx.fill(); rrect(ctx, 96, 1019, 888, 22, 6); ctx.fillStyle = "rgba(244,238,220,.28)"; ctx.fill();
      const tb = 1 + 0.1 * bump(t, T.corn, 0.35) + 0.06 * bump(t, T.win, 0.45), cb = 1 + 0.1 * bump(t, T.soda, 0.35);
      cup(ctx, 778, 985 - 130 * cb, cb);
      tub(ctx, 488, 985 - 165 * tb, tb, 1, 0.9 * bump(t, T.win, 0.9));
      ctx.restore();
      // the popcorn dollar, cut at 18.1%
      const bIn = tw(t, T.dollar - 0.25, T.dollar + 0.2, back), k = cut(t), n82 = pop(t, T.n82 - 0.04, 0.3), by = BL.y + (1 - bIn) * 500;
      if (bIn > 0) {
        piece(ctx, billArt, BL.x, by, BL.w, BL.h, 0, FOOD, { dx: -14 * k, dy: 10 * k, rot: -0.05 * k, tint: "#B3261E", tintA: 0.86 * clamp((t - T.food + 0.05) / 0.25) });
        piece(ctx, billArt, BL.x, by, BL.w, BL.h, FOOD, 1, { dx: 14 * k, tint: C.ink, tintA: 0.72 * clamp((t - T.keeps + 0.05) / 0.25), glow: t >= T.n82 - 0.04 ? `rgba(43,227,138,${0.35 + 0.35 * bump(t, T.n82, 0.8) + 0.3 * bump(t, T.win, 0.8)})` : null });
        const fx = BL.x - BL.w / 2 + BL.w * FOOD / 2 - 14 * k, kx = BL.x - BL.w / 2 + BL.w * (1 + FOOD) / 2 + 14 * k;
        const n18 = pop(t, T.n18 - 0.04, 0.3);
        if (n18 > 0) text(ctx, `${cents(FOOD)}¢`, fx, by + 12 * k, { font: FONT, size: 66 * (0.7 + 0.3 * n18), fill: C.white, stroke: C.ink, sw: 10 });
        if (n82 > 0) text(ctx, `${cents(1 - FOOD)}¢`, kx, by + 4, { font: FONT, size: 150 * (0.7 + 0.3 * n82) * (1 + 0.12 * bump(t, T.win, 0.45)), fill: C.green, stroke: C.ink, sw: 16 });
        chip(ctx, "ONE DOLLAR OF POPCORN + SODA", 596, lerp(by - 128, by - 124, c), pop(t, T.dollar + 0.1, 0.3), { size: 32, ...CHIP.paper });
        chip(ctx, "THE FOOD", fx + 22, by + 132, pop(t, T.food - 0.02, 0.28) * (1 - c), { size: 34, ...CHIP.red });
        chip(ctx, "THE THEATER KEEPS", kx, by + 132, pop(t, T.keeps + 0.05, 0.28) * (1 - c), { size: 34, ...CHIP.green });
      }
      // dollar for dollar: the ticket dollar above it at the same scale (800 px = $1.00)
      if (c > 0) {
        const sx2 = (1 - tw(t, T.beats, T.beats + 0.45, out)) * -1100, dimT = 1 - 0.35 * tw(t, T.win - 0.1, T.win + 0.2);
        piece(ctx, ticketArt, ST.x + sx2, ST.y, ST.w, ST.h, 0, FILM, { tint: C.ink, tintA: 0.8, alpha: dimT });
        piece(ctx, ticketArt, ST.x + sx2, ST.y, ST.w, ST.h, FILM, 1, { dx: 10, tint: C.ink, tintA: 0.55, alpha: dimT });
        const a = ST.x - ST.w / 2 + sx2;
        text(ctx, `STUDIO ${cents(FILM)}¢`, a + ST.w * FILM / 2, ST.y + 3, { font: FONT, size: 50, fill: "rgba(255,255,255,.62)", alpha: dimT });
        text(ctx, `${cents(1 - FILM)}¢`, a + ST.w * (1 + FILM) / 2 + 10, ST.y + 3, { font: FONT, size: 92, fill: C.white, stroke: C.ink, sw: 12, alpha: dimT });
        chip(ctx, "ONE DOLLAR OF TICKETS", 596 + sx2, ST.y - 104, c, { size: 32, ...CHIP.paper });
      }
      text(ctx, "What is left after the film and the food, before wages and rent", 540, 1328, { font: "Inter", size: 27, fill: C.paper, alpha: 0.75 * clamp((t - T.d2) / 0.3) });
      ctx.restore();
    }
    const srcA = win(t, T.n51 + 0.3, T.reveal, 0.3, 0.3) * (1 - win(t, T.where - 0.1, T.dollar, 0.15, 0.2));
    text(ctx, "Source: AMC annual report, 2025 (U.S. theaters)", 540, 1396, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * srcA });

    // ===== the end: the ticket is only the reason you came; the business is the popcorn =====
    if (t >= T.reveal) {
      const kin = tw(t, T.movie - 0.02, T.movie + 0.4, back), dim = 1 - 0.5 * tw(t, T.popcorn - 0.1, T.popcorn + 0.15);
      ctx.save(); ctx.globalAlpha = clamp(kin * 1.5) * dim;
      piece(ctx, ticketArt, TK.x, TK.y + (1 - kin) * -60 + drift, TK.w, TK.h, 0, 1, { rot, s: 0.6 + 0.4 * kin });
      ctx.restore();
      const kp = pop(t, T.popcorn - 0.06, 0.32);
      if (kp > 0) tub(ctx, 610, 1040 + Math.sin(t * 2) * 5, 1.12 * kp, 1, 0.6 + 0.4 * Math.sin(t * 6) ** 2);
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.half - 0.04, type: "thud" }, { t: T.studio - 0.1, type: "swish" },
    { t: T.chain - 0.05, type: "pop" }, { t: T.n51 - 0.04, type: "ding" }, { t: T.left, type: "swish" }, { t: T.n49 - 0.04, type: "pop" },
    { t: T.bldg, type: "pop" }, { t: T.proj, type: "pop" }, { t: T.staff, type: "pop" }, { t: T.power, type: "pop" },
    { t: T.not - 0.03, type: "thud" }, { t: T.where, type: "beep" }, { t: T.counter - 0.05, type: "whoosh", dur: 0.6 },
    { t: T.dollar - 0.2, type: "swish" }, { t: T.corn, type: "pop" }, { t: T.soda, type: "pop" }, { t: T.n18 - 0.05, type: "thud" },
    { t: T.keeps, type: "rise", dur: Math.max(0.4, T.n82 - T.keeps) }, { t: T.n82 - 0.04, type: "ding" },
    { t: T.beats, type: "whoosh", dur: 0.45 }, { t: T.win, type: "pop" }, { t: T.reveal, type: "whoosh", dur: 0.4 }, { t: T.popcorn - 0.06, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
