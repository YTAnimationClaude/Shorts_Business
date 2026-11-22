// The iPhone setting worth $20 billion (The Real Business, idea 7).
// Central picture: one row lifted out of a phone's settings list, with a price tag hanging from it.
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Scale: the pie wedge is 36% of the circle (0.36 x 360 = 129.6 degrees): Apple's share of the search-ad money from Safari,
// said in open court on Nov. 13, 2023. The pile is 20 bars of $1 billion each = $20 billion paid for 2022 (filing unsealed May 2024).
// The two figures were disclosed separately; the narration links them the way the script the owner saw does.
// The phone is a generic slab and the names are plain text: no logos.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SHARE = 0.36, BARS = 20; // 36% of the ad money; 20 x $1 billion
const QUERY = "WHY IS THE SKY BLUE";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    line: wt("hook", /line/), n20: wt("hook", /\$20/),
    never: wt("never", /never/), changed: wt("never", /changed/), it: wt("never", /^it/), exactly: wt("never", /exactly/), point: wt("never", /point/),
    safari: B.safari.start, type: wt("safari", /type/), question: wt("safari", /question/), answer: wt("safari", /answer/), engine: wt("safari", /search/), neverChose: wt("safari", /never/),
    picked: B.picked.start, chose: wt("picked", /chose/), apple2: wt("picked", /Apple/, 1), not: wt("picked", /not/), free: wt("picked", /free/),
    def: B.default.start, def1: wt("default", /default/, 0), most: wt("default", /most/), touch: wt("default", /touch/), def2: wt("default", /default/, 1),
    court: B.court.start, room: wt("court", /courtroom/), y2023: wt("court", /2023/), witness: wt("court", /witness/), revealed: wt("court", /revealed/), terms: wt("court", /terms/),
    apple3: wt("court", /Apple/), gets: wt("court", /gets/), n36: wt("court", /36/), of: wt("court", /^of/), from: wt("court", /from/),
    sum: B.sum.start, y2022: wt("sum", /2022/), alone: wt("sum", /alone/), n20b: wt("sum", /\$20/),
    reveal: B.reveal.start, line2: wt("reveal", /line/), search: wt("reveal", /Search/), google: wt("reveal", /Google/, 0), pays: wt("reveal", /pays/), keep: wt("reveal", /keep/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const hit = T.room + 0.14; // the gavel lands just after the word starts

  // ---------- props ----------
  /** Settings list inside the screen (464 x 904). keyMode 0 leaves an empty slot for the lifted row, 1 draws the row small (grid phones). */
  function settings(ctx, scroll, keyMode, glow = 0) {
    text(ctx, "SETTINGS", 28, 92, { font: FONT, size: 46, align: "left" });
    ctx.save(); ctx.beginPath(); ctx.rect(0, 136, 464, 780); ctx.clip();
    for (let i = -4; i < 10; i++) {
      const y = 150 + i * 98 + scroll;
      if (y < -90 || y > 904) continue;
      if (i === 2) {
        if (keyMode === 1) {
          ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 30 + 60 * glow;
          rrect(ctx, 20, y, 424, 86, 22); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
          rrect(ctx, 44, y + 30, 230, 26, 13); ctx.fillStyle = C.ink; ctx.fill();
          text(ctx, "?", 404, y + 46, { font: FONT, size: 62, fill: C.ink });
        } else { ctx.save(); ctx.setLineDash([14, 12]); rrect(ctx, 20, y, 424, 86, 22); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,197,61,.45)"; ctx.stroke(); ctx.restore(); }
        continue;
      }
      rrect(ctx, 20, y, 424, 86, 22); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
      rrect(ctx, 38, y + 20, 46, 46, 12); ctx.fillStyle = [C.green, C.gold, C.red, C.white][(i + 8) % 4]; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
      rrect(ctx, 104, y + 34, 130 + ((i * 53 + 400) % 150), 18, 9); ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(408, y + 32); ctx.lineTo(420, y + 43); ctx.lineTo(408, y + 54); ctx.stroke();
    }
    ctx.restore();
  }
  /** A plain browser: the question is typed, the answers arrive from an engine marked "?". */
  function browser(ctx, t, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, 464, 904);
    rrect(ctx, 20, 62, 424, 78, 39); ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.stroke();
    ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(60, 98, 11, 0, 7); ctx.moveTo(68, 107); ctx.lineTo(77, 117); ctx.stroke();
    const n = Math.round(QUERY.length * tw(t, T.type, T.question + 0.5, (x) => x)), typed = QUERY.slice(0, n);
    const fs = Math.min(26, 26 * 318 / measure(ctx, QUERY, FONT, 26));
    text(ctx, typed + (n < QUERY.length || Math.sin(t * 9) > 0 ? "|" : ""), 96, 102, { font: FONT, size: fs, align: "left" });
    const ra = clamp((t - T.answer) / 0.2);
    text(ctx, "ANSWERS BY", 30, 196, { font: FONT, size: 30, align: "left", alpha: ra });
    text(ctx, "?", 286, 194, { font: FONT, size: 58 * (1 + 0.3 * bump(t, T.engine)), fill: C.gold, alpha: ra });
    for (let i = 0; i < 5; i++) {
      const k = tw(t, T.answer + 0.12 + i * 0.12, T.answer + 0.42 + i * 0.12, ease.easeCubicOut), y = 246 + i * 130 + (1 - k) * 40;
      ctx.save(); ctx.globalAlpha *= k;
      rrect(ctx, 20, y, 424, 112, 20); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
      rrect(ctx, 44, y + 22, 210 + (i * 67) % 120, 18, 9); ctx.fillStyle = C.green; ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.2)"; rrect(ctx, 44, y + 54, 370, 12, 6); ctx.fill(); rrect(ctx, 44, y + 78, 300, 12, 6); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  /** A generic phone: cream body, dark screen, a camera dot. screen(ctx) draws in screen coordinates (464 x 904). */
  function phone(ctx, cx, cy, s, a, screen, rot = 0) {
    if (a <= 0 || cy - 470 * s > H + 50) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26;
    rrect(ctx, -250, -470, 500, 940, 74); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, -232, -452, 464, 904, 58); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-232, -452, 464, 904);
    ctx.translate(-232, -452); screen(ctx); ctx.restore();
    ctx.beginPath(); ctx.arc(0, -426, 9, 0, 7); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fill();
    ctx.restore();
  }
  /** The one line. It is drawn in frame coordinates so it can lift out of the phone. */
  function keyRow(ctx, x, y, w, h, a, value, glow, lift = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = `rgba(255,197,61,${0.45 + 0.5 * glow})`; ctx.shadowBlur = (34 + 60 * glow) * h / 120;
    rrect(ctx, x, y, w, h, h * 0.27); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = Math.max(3, h * 0.06); ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "SEARCH ENGINE", x + h * 0.38, y + h * 0.53, { font: FONT, size: h * lerp(0.31, 0.4, lift), align: "left" });
    if (value === "?") text(ctx, "?", x + w - h * 0.62, y + h * 0.52, { font: FONT, size: h * 0.74, fill: C.gold });
    else text(ctx, value, x + w - h * 0.38, y + h * 0.53, { font: FONT, size: h * 0.4, fill: C.gold, align: "right" });
    ctx.restore();
  }
  /** Price tag on a string, hanging from (x, y). */
  function tag(ctx, x, y, k, rot) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 82); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -158, 66, 316, 138, 24); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(0, 86, 9, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, "$20 BILLION", 0, 136, { font: FONT, size: 42, fill: C.ink });
    text(ctx, "IN 2022", 0, 178, { font: FONT, size: 26, fill: C.ink, ls: 2 });
    ctx.restore();
  }
  function finger(ctx, x, y, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(-0.42);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
    rrect(ctx, -36, 0, 72, 520, 36); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -21, 12, 42, 46, 18); ctx.fillStyle = "rgba(3,16,11,.16)"; ctx.fill();
    ctx.restore();
  }
  /** The search engine nobody chose: a dark box with a "?". */
  function engineBox(ctx, x, y, k, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(255,197,61,.5)"; ctx.shadowBlur = 40;
    rrect(ctx, -150, -130, 300, 260, 38); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, 4, { font: FONT, size: 190, fill: C.gold });
    text(ctx, "SEARCH ENGINE", 0, 176, { font: FONT, size: 34, stroke: C.ink, sw: 10, ls: 1 });
    ctx.restore();
  }
  function gavel(ctx, a, ang) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, 200, 1000, 330, 60, 14); ctx.fillStyle = "#8A5A2B"; ctx.fill();
    ctx.translate(790, 905); ctx.rotate(ang);
    rrect(ctx, -440, -17, 440, 34, 17); ctx.fillStyle = "#8A5A2B"; ctx.fill();
    rrect(ctx, -500, -95, 140, 190, 26); ctx.fillStyle = "#B9793E"; ctx.fill();
    ctx.fillStyle = C.gold; ctx.fillRect(-500, -62, 140, 16); ctx.fillRect(-500, 46, 140, 16);
    ctx.restore();
  }
  function ingot(ctx, x, y, w, h, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x, y, w, h, 12); ctx.fillStyle = "#B8860B"; ctx.fill();
    rrect(ctx, x, y, w, h - 12, 12); ctx.fillStyle = C.gold; ctx.fill();
    rrect(ctx, x + 12, y + 10, w - 24, 10, 5); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fill();
    ctx.restore();
  }

  // ---------- layout that several parts share ----------
  const HOME = [540, 930, 0.98], SIDE = [330, 960, 0.8], GS = 0.26;
  const slot = (i) => [240 + (i % 4) * 200, 610 + Math.floor(i / 4) * 270]; // 4 x 3 grid of small phones; slot 8 is Buck's
  const MAIN = 5, BUCK = 8;
  const pose = (t) => keys(t, [[0, [540, 950, 1.06]], [1.2, HOME], [T.safari, HOME], [T.safari + 0.45, SIDE], [T.def, SIDE], [T.def + 0.4, HOME], [T.most, HOME], [T.most + 0.45, [...slot(MAIN), GS]]]);
  const BX = 158, BW = 140, BH = 70, BG = 16, BY = 1228; // the pile: 5 columns x 4 rows, floor at y = 1228
  const barXY = (i) => { const r = Math.floor(i / 5), c = r % 2 ? 4 - (i % 5) : i % 5; return [BX + c * (BW + BG), BY - (r + 1) * BH - r * BG]; };
  const count = (t) => BARS * tw(t, T.alone, T.n20b + 0.35, (x) => x);
  const PIE = [540, 930, 210], A0 = -Math.PI / 2, SW = 2 * Math.PI * SHARE, MID = A0 - SW / 2;
  const ROW = [90, 808, 900, 120], TAGXY = [250, 926];

  function buck(ctx, t) {
    let x = 150, y = 1290, s = 0.42, run = false, look = [0.7, -0.6], flip = false;
    if (t < T.safari) { y -= 90 * bump(t, -0.12, 0.55) + 60 * bump(t, T.n20, 0.4); if (t > T.changed - 0.3 && t < T.exactly) look = [0.9, -0.2]; }
    else if (t < T.def) { const k = tw(t, T.safari, T.safari + 0.7); x = lerp(150, 790, k); y = lerp(1290, 1200, k) - 60 * bump(t, T.free, 0.4); s = lerp(0.42, 0.36, k); run = k < 1; look = [0.1, -0.9]; }
    else if (t < T.court) { const k = tw(t, T.def, T.def + 0.6), g = tw(t, T.most, T.most + 0.45), [gx, gy] = slot(BUCK);
      x = lerp(lerp(790, 150, k), gx, g); y = lerp(lerp(1200, 1290, k), gy, g) - 40 * bump(t, T.def2, 0.35); s = lerp(lerp(0.36, 0.42, k), 0.3, g); run = k < 1 || (g > 0 && g < 1); flip = k < 1; look = [0.6, -0.5]; }
    else if (t < T.sum) { const k = tw(t, T.court, T.court + 0.5); x = lerp(slot(BUCK)[0], 128, k); y = lerp(slot(BUCK)[1], 1240, k) - 110 * bump(t, hit, 0.5) - 60 * bump(t, T.n36, 0.4); s = lerp(0.3, 0.34, k); run = k > 0 && k < 1; flip = k < 1; look = [0.8, -0.5]; }
    else if (t < T.reveal) { // rides the pile as it grows: one bar is $1 billion
      const f = count(t), i = Math.min(BARS - 1, Math.floor(f)), [bx, by] = barXY(i), k = tw(t, T.sum, T.sum + 0.45);
      const tx = bx + BW / 2, ty = (f > 0 ? by : BY) - 84 - 26 * Math.abs(Math.sin(Math.PI * (f % 1))) * (f > 0 && f < BARS ? 1 : 0) - 50 * bump(t, T.n20b + 0.35, 0.4);
      x = lerp(128, tx, k); y = lerp(1240, ty, k); s = lerp(0.34, 0.3, k); run = k < 1 || (f > 0 && f < BARS); flip = Math.floor(i / 5) % 2 === 1 && f > 0; look = [0.5, 0.6];
    } else { const k = tw(t, T.reveal, T.reveal + 0.4), [bx, by] = barXY(BARS - 1); x = lerp(bx + BW / 2, 150, k); y = lerp(by - 84, 1290, k) - 70 * bump(t, T.pays + 0.42, 0.4) - 40 * bump(t, T.google, 0.35); s = lerp(0.3, 0.42, k); run = k < 1; flip = k < 1; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 });
  }

  function draw(ctx, t) {
    const shake = bump(t, hit, 0.4) + 0.6 * bump(t, T.not, 0.3) + 0.5 * bump(t, T.pays + 0.4, 0.3), sx = Math.sin(t * 90) * 14 * shake, sy = Math.cos(t * 70) * 11 * shake;
    const z = 1 + 0.014 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n20) + bump(t, T.point, 0.5) + bump(t, T.engine) + bump(t, T.def1) + bump(t, T.n36, 0.5) + bump(t, T.n20b + 0.35, 0.5) + bump(t, T.google, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "ONE SETTING", "$20 BILLION", 1, { k2: 1 + 0.12 * (bump(t, T.n20) + bump(t, T.n20b + 0.35)) });

    // ----- the phone(s) -----
    const inPhones = t < T.court + 1.2, back = t >= T.reveal;
    const [px, py, ps] = back ? [540, lerp(2100, 930, tw(t, T.reveal, T.reveal + 0.45, ease.easeCubicOut)), 0.98] : pose(t);
    const fall = (i) => 1700 * tw(t, hit - 0.03 + i * 0.012, hit + 0.4 + i * 0.012, ease.easeQuadIn); // the gavel knocks them away
    const scroll = 260 * (1 - tw(t, 0, 1.15, ease.easeCubicOut)), bw = win(t, T.safari + 0.2, T.def + 0.2, 0.25, 0.2);
    const grid = tw(t, T.most, T.most + 0.45), pulse = bump(t, T.def2, 0.5);
    if (inPhones && grid > 0) for (let i = 0; i < 12; i++) { // the same line, untouched, on phone after phone
      if (i === MAIN || i === BUCK) continue;
      const [gx, gy] = slot(i), k = pop(t, T.most + 0.1 + i * 0.045, 0.3);
      phone(ctx, gx, gy + fall(i), GS * k, 1, (c) => settings(c, 0, 1, pulse), 0.25 * fall(i) / 1700 * (i % 2 ? 1 : -1));
    }
    if (inPhones || back) phone(ctx, px, py + (back ? 0 : fall(MAIN)), ps, 1, (c) => { settings(c, scroll, grid > 0.5 && !back ? 1 : 0, pulse); browser(c, t, bw); });

    // ----- the search engine nobody chose, and who chose it -----
    const boxA = win(t, T.safari + 0.3, T.def + 0.05, 0.25, 0.25);
    if (boxA > 0) {
      const P0 = [530, 800], P1 = [600, 810], P2 = [652, 690], bz = (k) => [0, 1].map((j) => (1 - k) ** 2 * P0[j] + 2 * k * (1 - k) * P1[j] + k * k * P2[j]);
      ctx.save(); ctx.globalAlpha = boxA; ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(...P0); ctx.quadraticCurveTo(...P1, ...P2); ctx.stroke();
      for (let i = 0; i < 3; i++) { const k = (t - T.question - 0.35 - i * 0.11) / 0.4; if (k > 0 && k < 1) { ctx.beginPath(); ctx.arc(...bz(k), 13, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); } }
      for (let i = 0; i < 6; i++) { const k = (t - T.answer + 0.05 - i * 0.1) / 0.4; if (k > 0 && k < 1) { ctx.beginPath(); ctx.arc(...bz(1 - k), 13, 0, 7); ctx.fillStyle = C.green; ctx.fill(); } }
      ctx.restore();
      engineBox(ctx, 800, 660 + Math.sin(t * 1.7) * 6, 0.8 + 0.2 * pop(t, T.safari + 0.3, 0.3) + 0.14 * bump(t, T.engine), boxA);
      chip(ctx, "YOU NEVER CHOSE IT", 790, 925, pop(t, T.neverChose, 0.25) * clamp((T.picked - t) / 0.2), { size: 34, ...CHIP.gold });
      const st = pop(t, T.chose - 0.05, 0.25) * boxA;
      if (st > 0) { ctx.save(); ctx.translate(790, 548); ctx.rotate(-0.07); chip(ctx, "APPLE CHOSE IT", 0, 0, st * (1 + 0.5 * bump(t, T.chose - 0.05, 0.2)), { size: 42, ...CHIP.paper }); ctx.restore(); }
      const fk = pop(t, T.apple2, 0.25) * boxA;
      if (fk > 0) { // "free" is struck out on the word "not"
        ctx.save(); ctx.translate(790, 1000); ctx.rotate(0.05 + 0.1 * bump(t, T.not, 0.3)); ctx.scale(fk, fk);
        ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rrect(ctx, -125, -56, 250, 112, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        text(ctx, "FREE", 0, 4, { font: FONT, size: 70, fill: C.ink });
        const sk = tw(t, T.not - 0.03, T.not + 0.14, ease.easeCubicOut);
        if (sk > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-112, 30); ctx.lineTo(-112 + 224 * sk, 30 - 60 * sk); ctx.stroke(); }
        ctx.restore();
      }
    }

    // ----- the one line, lifted out of the list -----
    const lift = back ? tw(t, T.line2 - 0.05, T.line2 + 0.3, ease.easeBackOut) : 1 - tw(t, T.safari, T.safari + 0.3);
    const rowA = back ? clamp((t - T.reveal) / 0.2) : t < T.def ? 1 - clamp((t - T.safari - 0.3) / 0.2) : clamp((t - T.def - 0.1) / 0.2) * (1 - grid);
    const inX = px - 212 * ps, inY = py - 106 * ps, glow = bump(t, T.line, 0.5) + bump(t, T.point, 0.6) + bump(t, T.def1, 0.5) + bump(t, T.search, 0.5) + bump(t, T.google, 0.7) + 0.25 * (0.5 + 0.5 * Math.sin(t * 4));
    const rx = lerp(inX, ROW[0], lift), ry = lerp(inY, ROW[1], lift) + Math.sin(t * 1.9) * 5 * lift, rw = lerp(424 * ps, ROW[2], lift), rh = lerp(86 * ps, ROW[3], lift);
    if (t >= T.point && t < T.safari) { const b = bump(t, T.point, 0.7), g = 70 * (1 - b); ctx.save(); ctx.globalAlpha = b; rrect(ctx, rx - g, ry - g, rw + 2 * g, rh + 2 * g, 34 + g); ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore(); }
    keyRow(ctx, rx, ry, rw, rh, rowA, t >= T.google ? "GOOGLE" : "?", glow, lift);
    chip(ctx, "DEFAULT", 540, 985, pop(t, T.def1 - 0.03, 0.28) * (1 - grid) * (t < T.court ? 1 : 0), { size: 64, ...CHIP.gold });
    // the price tag: there from frame 0, gone while we follow the money, back when the money arrives
    const tagK = t < T.safari + 0.3 ? 1 - tw(t, T.safari, T.safari + 0.25) + 0.22 * bump(t, T.n20, 0.35) : pop(t, T.pays + 0.4, 0.3);
    tag(ctx, TAGXY[0], TAGXY[1] + (ry - ROW[1]), tagK, 0.07 * Math.sin(t * 2.3) + 0.25 * bump(t, T.pays + 0.4, 0.6) * Math.sin(t * 14));
    chip(ctx, "NEVER CHANGED", 625, 1050, pop(t, T.never, 0.25) * clamp((T.safari - t) / 0.2), { size: 36, ...CHIP.paper });
    // a finger comes close and leaves again
    const fk = keys(t, [[T.never, 0], [T.changed + 0.15, 1], [T.it + 0.25, 1], [T.exactly + 0.1, 0]]);
    if (fk > 0 && t < T.safari) finger(ctx, lerp(930, 905, fk) + Math.sin(t * 11) * 5 * fk, lerp(1500, 985, fk) + Math.cos(t * 9) * 6, clamp(fk * 3));

    // ----- the courtroom -----
    const gA = win(t, T.court + 0.05, T.witness - 0.15, 0.12, 0.3);
    gavel(ctx, gA, keys(t, [[T.court, 0.95], [hit, 0, ease.easeCubicIn], [hit + 0.12, 0.16, ease.easeCubicOut], [hit + 0.3, 0.02]]));
    chip(ctx, "A US COURTROOM, 2023", 540, 530, pop(t, T.y2023 - 0.03, 0.25) * clamp((T.sum - t) / 0.2), { size: 40, ...CHIP.gold });
    const sheetIn = tw(t, T.witness - 0.25, T.witness + 0.2, ease.easeCubicOut), sheetOut = tw(t, T.sum, T.sum + 0.35, ease.easeCubicIn);
    if (sheetIn > 0 && sheetOut < 1) {
      ctx.save(); ctx.globalAlpha = 1 - sheetOut; ctx.translate(0, (1 - sheetIn) * 1100 + sheetOut * 500); ctx.translate(540, 940); ctx.rotate(-0.012 + 0.01 * Math.sin(t * 1.3)); ctx.translate(-540, -940);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, 232, 590, 616, 730, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, "THE TERMS", 540, 652, { font: FONT, size: 54, fill: C.ink, ls: 3 });
      const linesA = 1 - clamp((t - T.apple3 + 0.25) / 0.2);
      if (linesA > 0) for (let i = 0; i < 6; i++) { // blacked-out lines uncover on "revealed"
        const y = 720 + i * 92, k = tw(t, T.revealed + i * 0.09, T.revealed + 0.3 + i * 0.09);
        ctx.save(); ctx.globalAlpha = linesA; ctx.fillStyle = "rgba(3,16,11,.28)"; rrect(ctx, 290, y + 8, 500 - (i * 97) % 160, 14, 7); ctx.fill(); rrect(ctx, 290, y + 36, 380 + (i * 61) % 120, 14, 7); ctx.fill();
        ctx.fillStyle = C.ink; ctx.fillRect(280 + 520 * k, y, 520 * (1 - k), 60); ctx.restore();
      }
      // the ad money as one circle; the wedge is 36% of it, to scale
      const pk = pop(t, T.apple3 - 0.08, 0.32), [cx, cy, r] = PIE;
      if (pk > 0) {
        const cut = clamp((t - T.gets) / 0.25), pull = tw(t, T.n36 - 0.05, T.n36 + 0.25, ease.easeBackOut), d = 30 * pull, wx = Math.cos(MID) * d, wy = Math.sin(MID) * d;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pk, pk);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, A0, A0 - SW + 2 * Math.PI); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.arc(wx, wy, r, A0 - SW, A0); ctx.closePath(); ctx.fillStyle = pull > 0 ? C.gold : C.ink; ctx.fill();
        if (cut > 0) { ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.globalAlpha = cut * (1 - pull); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, 0); ctx.lineTo(Math.cos(A0 - SW) * r, Math.sin(A0 - SW) * r); ctx.stroke(); ctx.globalAlpha = 1; }
        text(ctx, "?", Math.cos(MID + Math.PI) * r * 0.42, Math.sin(MID + Math.PI) * r * 0.42 + 6, { font: FONT, size: 190, fill: C.gold });
        const lx = wx + Math.cos(MID) * r * 0.58, ly = wy + Math.sin(MID) * r * 0.58, la = clamp((t - T.gets) / 0.2);
        text(ctx, "APPLE", lx, ly - 34, { font: FONT, size: 32, fill: pull > 0.5 ? C.ink : C.paper, alpha: la, ls: 2 });
        text(ctx, "36%", lx, ly + 22, { font: FONT, size: 74 * (0.6 + 0.4 * pop(t, T.n36 - 0.05, 0.3)), fill: C.ink, alpha: clamp((t - T.n36 + 0.05) / 0.1) });
        ctx.restore();
        text(ctx, "OF THE AD MONEY", 540, 1204, { font: FONT, size: 36, fill: C.ink, alpha: clamp((t - T.of) / 0.15) });
        text(ctx, "FROM THOSE SEARCHES", 540, 1254, { font: FONT, size: 36, fill: C.ink, alpha: clamp((t - T.from) / 0.15) });
      }
      ctx.restore();
    }

    // ----- what it came to: 20 bars of $1 billion each -----
    const sA = win(t, T.sum + 0.1, T.reveal + 0.05, 0.2, 0.2), outX = 1300 * tw(t, T.reveal, T.reveal + 0.4, ease.easeCubicIn);
    if (t >= T.sum && t < T.reveal + 0.45) {
      const f = count(t), n = Math.floor(f);
      chip(ctx, "FOR 2022 ALONE", 540, 536, pop(t, T.y2022 - 0.03, 0.25) * clamp((T.reveal - t) / 0.15), { size: 44, ...CHIP.gold });
      text(ctx, `$${n} BILLION`, 540, 668, { font: FONT, size: 132 * (1 + 0.12 * bump(t, T.n20b + 0.35, 0.45)), fill: C.gold, alpha: sA, stroke: C.ink, sw: 18 });
      ctx.save(); ctx.translate(outX, 0);
      for (let i = 0; i < BARS; i++) {
        const [bx, by] = barXY(i);
        ctx.save(); ctx.globalAlpha = sA; rrect(ctx, bx, by, BW, BH, 12); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.stroke(); ctx.restore();
        if (i < n || t >= T.reveal) { const k = t >= T.reveal ? 1 : pop(t, T.alone + (T.n20b + 0.35 - T.alone) * (i + 1) / BARS, 0.16); ingot(ctx, bx + BW / 2 * (1 - k), by + BH / 2 * (1 - k), BW * k, BH * k, clamp(sA * 3)); }
      }
      ctx.restore();
      text(ctx, "1 bar = $1 billion", 540, 1268, { font: "Inter", size: 28, fill: C.paper, alpha: 0.75 * sA });
    }
    const srcA = win(t, T.terms, T.reveal, 0.3, 0.2);
    text(ctx, "Source: US antitrust trial testimony, 2023; court filing unsealed 2024", 540, 1362, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * srcA });

    // ----- the money arrives: 20 bars fly to the tag on "pays" -----
    if (t >= T.pays - 0.05 && t < T.pays + 1.1) for (let i = 0; i < BARS; i++) {
      const k = (t - T.pays + 0.05 - i * 0.022) / 0.45; if (k <= 0 || k >= 1) continue;
      const e = ease.easeCubicInOut(k), x = lerp(1150, TAGXY[0], e), y = lerp(1180, TAGXY[1] + 130, e) - 160 * Math.sin(Math.PI * e);
      ingot(ctx, x - 35, y - 17, 70, 35, clamp((1 - k) * 4));
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.line, type: "pop" }, { t: T.n20, type: "ding" }, { t: T.never, type: "pop" }, { t: T.changed, type: "swish" }, { t: T.point, type: "thud" },
    { t: T.safari, type: "whoosh", dur: 0.45 }, { t: T.type, type: "beep" }, { t: T.question + 0.35, type: "swish" }, { t: T.answer, type: "swish" }, { t: T.engine, type: "pop" }, { t: T.neverChose, type: "pop" },
    { t: T.chose - 0.05, type: "thud" }, { t: T.apple2, type: "pop" }, { t: T.not, type: "swish" }, { t: T.free, type: "pop" },
    { t: T.def, type: "whoosh", dur: 0.4 }, { t: T.def1 - 0.03, type: "thud" }, { t: T.most, type: "swish" }, { t: T.most + 0.3, type: "pop" }, { t: T.def2, type: "ding" },
    { t: T.court, type: "whoosh", dur: 0.4 }, { t: hit, type: "thud" }, { t: T.y2023, type: "pop" }, { t: T.witness - 0.25, type: "swish" }, { t: T.revealed, type: "swish" },
    { t: T.apple3 - 0.08, type: "pop" }, { t: T.n36 - 0.05, type: "ding" },
    { t: T.sum, type: "whoosh", dur: 0.4 }, { t: T.y2022, type: "pop" }, { t: T.alone, type: "rise", dur: Math.max(0.4, T.n20b + 0.35 - T.alone) }, { t: T.n20b + 0.35, type: "thud" },
    { t: T.reveal, type: "whoosh", dur: 0.45 }, { t: T.line2, type: "pop" }, { t: T.google, type: "ding" }, { t: T.pays - 0.05, type: "rise", dur: 0.5 }, { t: T.pays + 0.4, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
