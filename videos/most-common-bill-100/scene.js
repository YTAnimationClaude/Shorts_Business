// America's most common bill is not the $1 bill (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// Figures (sources and arithmetic in script.json):
//   all Federal Reserve notes, end of 2024    55.4 billion  -> a grid of 55.4 bill icons, one per billion (the last one 40%)
//   $1 notes                                   14.8 billion  -> a stack of 14.8 bricks, 34 px a billion = 503 px  (said "about 15")
//   $100 notes (the "?" until the last line)   19.2 billion  -> 19.2 bricks = 653 px  (said "more than 19")
//   lifespan, uscurrency.gov (2025 method)     $1 7.2 years, $100 24.0 years -> 33 px a year: 238 px and 792 px
//   share of $100 notes held abroad            about 70% (Fed IFDP 1387, 2024) -> 7 of 10 bills leave the US on the globe
// The winning bill is the reveal: until the last beat it is a generic bill with a gold "?" where its number goes.
// Bills are generic shapes: no portrait, no seal, no real artwork.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");
const { Globe } = require(L + "/globe");

const FLOOR = 1330, PX = 34, BW = 250;                 // stacks: floor, px a billion notes, brick width
const SX = [330, 750];                                  // $1 stack, "?" stack
const ONES = 14.8, HUND = 19.2, TOTAL = 55.4;
const LIFE = [7.2, 24.0], PY = 34, LX0 = 110;           // lifespans in years, px a year, track start
const ROW = [740, 1090];                                // lifespan rows: the $1, the "?"
const BUCK_S = 0.3, FEET = 292;                         // Buck's feet are FEET * s below his centre
const GCOLS = 8, GW = 104, GH = 44, GGX = 14, GGY = 18; // the grid of 56 cells (55.4 icons)
const GX0 = 540 - (GCOLS * GW + (GCOLS - 1) * GGX) / 2 + GW / 2, GY0 = 600;
const NOTE = "#DCE8D6", NOTE_EDGE = "#5E7F68", ONE_TINT = "#9FE6BE", Q_TINT = "#F3E2A6";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    most: wt("hook", /most/), not: wt("hook", /^not/), d1: wt("hook", /\$1/),
    cB: B.count.start, counts: wt("count", /counts/), paper: wt("count", /paper/), circ: wt("count", /circulation/), n55: wt("count", /^55/), y2024: wt("count", /2024/),
    oB: B.ones.start, every: wt("ones", /everywhere/), tips: wt("ones", /tips/), tills: wt("ones", /tills/), vending: wt("ones", /vending/), yet: wt("ones", /^Yet/), n15: wt("ones", /^15/),
    wB: B.winner.start, beats: wt("winner", /beats/), easily: wt("winner", /easily/), more: wt("winner", /more/), n19: wt("winner", /^19/), out: wt("winner", /^out/),
    kB: B.kept.start, rarely: wt("kept", /rarely/), spent: wt("kept", /spent/), wears: wt("kept", /wears/), seven: wt("kept", /seven/), years: wt("kept", /years/), thisB: wt("kept", /^This/), lasts: wt("kept", /lasts/), n24: wt("kept", /^24/),
    aB: B.abroad.start, arent: wt("abroad", /aren/), america: wt("abroad", /America/), fed: wt("abroad", /Fed/), n70: wt("abroad", /70/), held: wt("abroad", /held/), abroad: wt("abroad", /abroad/),
    fin: B.reveal.start, h100: wt("reveal", /\$100/), billR: wt("reveal", /bill/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- money ----------
  /** A generic US bill, 2.36 : 1 like the real note, 420 x 178 at s = 1. label: "?" (the mystery), "1", "100" or "". sx = flip squash. */
  function bill(ctx, x, y, s, label, { a = 1, rot = 0, sx = 1, glow = 0, tint = NOTE } = {}) {
    if (a <= 0 || s <= 0) return;
    const w = 420, h = 178;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * Math.max(0.02, Math.abs(sx)), s);
    if (glow > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 70 * glow; rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = `rgba(255,197,61,${0.5 * glow})`; ctx.fill(); ctx.restore(); }
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 9;
    rrect(ctx, -w / 2, -h / 2, w, h, 10); ctx.fillStyle = tint; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = NOTE_EDGE; ctx.stroke();
    rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 6); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(60,95,75,.6)"; ctx.stroke();
    // an empty oval in the middle: no likeness
    ctx.beginPath(); ctx.ellipse(0, 0, 54, 64, 0, 0, 7); ctx.fillStyle = "rgba(94,127,104,.22)"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(60,95,75,.7)"; ctx.stroke();
    if (label === "?") {
      text(ctx, "?", 0, 4, { font: FONT, size: 108, fill: C.gold, stroke: C.ink, sw: 12 });
      [[-w / 2 + 50, -h / 2 + 42], [w / 2 - 50, h / 2 - 42]].forEach(([cx, cy]) => text(ctx, "?", cx, cy, { font: FONT, size: 50, fill: C.gold, stroke: C.ink, sw: 7 }));
    } else if (label) {
      const sz = label.length > 2 ? 40 : 52;
      [[-w / 2 + 58, -h / 2 + 42], [w / 2 - 58, -h / 2 + 42], [-w / 2 + 58, h / 2 - 42], [w / 2 - 58, h / 2 - 42]].forEach(([cx, cy]) => text(ctx, label, cx, cy, { font: FONT, size: sz, fill: "#3E6450" }));
    }
    ctx.restore();
  }
  /** One brick of a stack: a bundle of notes seen from the side (one billion notes). frac < 1 draws a thinner last brick. */
  function brick(ctx, x, yBottom, frac, tint, a = 1) {
    if (a <= 0 || frac <= 0) return;
    const hgt = PX * frac - 5;
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x - BW / 2, yBottom - PX * frac + 2, BW, Math.max(2, hgt), 5); ctx.fillStyle = tint; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.16)"; ctx.fillRect(x + BW / 2 - 18, yBottom - PX * frac + 4, 14, Math.max(0, hgt - 4));
    ctx.restore();
  }
  const big = (ctx, str, x, y, size, color, k = 1, a = 1) => { if (a <= 0 || k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: size * 0.16 }); ctx.restore(); };

  // ---------- the hook: a podium, the "?" bill on top, the $1 (Buck) second ----------
  const hookOut = (t) => tw(t, T.cB - 0.2, T.cB + 0.3, ease.easeCubicIn);
  function sceneHook(ctx, t) {
    const o = hookOut(t); if (o >= 1) return;
    ctx.save(); ctx.translate(0, 1100 * o);
    const rise = 30 * (1 - tw(t, 0, 0.8, ease.easeCubicOut));
    const step = (x, top, w, n) => {
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      rrect(ctx, x - w / 2, top + rise, w, FLOOR - top, 10); ctx.fillStyle = "#1E4A3C"; ctx.fill(); ctx.restore();
      rrect(ctx, x - w / 2, top + rise, w, FLOOR - top, 10); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x - w / 2 + 6, top + rise + 6, w - 12, 18);
      text(ctx, n, x, top + rise + (FLOOR - top) / 2 + 10, { font: FONT, size: 120, fill: "rgba(255,255,255,.85)", stroke: C.ink, sw: 12 });
    };
    step(300, 1140, 290, "2"); step(720, 960, 320, "1");
    // the spotlight on first place
    const sp = ctx.createRadialGradient(720, 840, 20, 720, 840, 330); sp.addColorStop(0, "rgba(255,197,61,.30)"); sp.addColorStop(1, "rgba(255,197,61,0)");
    ctx.fillStyle = sp; ctx.fillRect(380, 500, 680, 690);
    const m = bump(t, T.most - 0.05, 0.45);
    bill(ctx, 720, 845 + rise - 40 * m + Math.sin(t * 2) * 8, 0.72 * (1 + 0.08 * m), "?", { rot: 0.04 * Math.sin(t * 1.3), glow: 0.6 + 0.4 * Math.sin(t * 3) * 0.5 });
    // "$1": a green tag over the second step, where Buck stands
    chip(ctx, "$1", 300, 925, pop(t, T.d1 - 0.05, 0.3), { size: 56, ...CHIP.green });
    ctx.restore();
  }

  // ---------- 55 billion bills: one icon a billion ----------
  const ONE_IDX = [1, 4, 6, 9, 10, 13, 17, 20, 22, 27, 29, 33, 38, 41, 46];   // which 15 icons are ones (the 15th is the 0.8 brick)
  const cellXY = (i) => [GX0 + (i % GCOLS) * (GW + GGX), GY0 + Math.floor(i / GCOLS) * (GH + GGY)];
  const brickY = (j) => FLOOR - j * PX;                                            // bottom of brick j
  function sceneGrid(ctx, t) {
    if (t < T.cB - 0.2 || t > T.oB + 1.4) return;
    const fadeOthers = 1 - tw(t, T.oB - 0.05, T.oB + 0.35);
    for (let i = 0; i < 56; i++) {
      const frac = i === 55 ? TOTAL - 55 : 1;
      const ti = lerp(T.counts - 0.05, T.n55 - 0.15, i / 55), k = pop(t, ti, 0.25);
      if (k <= 0) continue;
      const [x, y] = cellXY(i), oi = ONE_IDX.indexOf(i);
      const lit = oi >= 0 ? tw(t, T.oB - 0.25, T.oB + 0.05) : 0;
      if (oi >= 0) {
        // the ones fly to their stack and become its bricks
        const f = tw(t, T.oB + oi * 0.035, T.oB + 0.45 + oi * 0.035, ease.easeCubicInOut);
        if (f >= 1) continue;
        const bx = lerp(x, SX[0], f), by = lerp(y, brickY(oi) - PX / 2, f);
        const sw = lerp(GW, BW, f), sh = lerp(GH, PX - 5, f);
        ctx.save(); ctx.translate(bx, by); ctx.scale(k, k);
        rrect(ctx, -sw / 2, -sh / 2, sw, sh, 6); ctx.fillStyle = lit > 0 ? ONE_TINT : NOTE; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke();
        if (f < 0.4) text(ctx, "1", 0, 2, { font: FONT, size: 26, fill: "#2E5A44", alpha: lit * (1 - f / 0.4) });
        ctx.restore();
        continue;
      }
      if (fadeOthers <= 0) continue;
      ctx.save(); ctx.globalAlpha = fadeOthers; ctx.translate(x - GW / 2 + (GW * frac) / 2, y); ctx.scale(k, k);
      rrect(ctx, -(GW * frac) / 2, -GH / 2, GW * frac, GH, 6); ctx.fillStyle = NOTE; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 9 * frac, 12, 0, 0, 7); ctx.strokeStyle = "rgba(60,95,75,.6)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
    }
    const la = 1 - tw(t, T.oB - 0.1, T.oB + 0.25);
    big(ctx, "55 BILLION", 540, 1250, 104, C.gold, 0.6 + 0.4 * pop(t, T.n55 - 0.05, 0.3), clamp((t - T.n55 + 0.05) / 0.1) * la);
    chip(ctx, "2024", 540, 1365, pop(t, T.y2024 - 0.05, 0.3) * la, { size: 50, ...CHIP.gold });
  }

  // ---------- the stacks: the ones against the "?" ----------
  const stacksOut = (t) => tw(t, T.kB - 0.15, T.kB + 0.3, ease.easeCubicIn);
  const hundH = (t) => HUND * tw(t, T.beats - 0.05, T.n19 + 0.05, ease.easeCubicOut);   // billions of "?" notes stacked so far
  function sceneStacks(ctx, t) {
    if (t < T.oB || stacksOut(t) >= 1) return;
    const o = stacksOut(t);
    ctx.save(); ctx.translate(0, 1000 * o);
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(110, FLOOR, 860, 5);
    // the ones: bricks that have landed from the grid
    for (let j = 0; j < 15; j++) {
      const landed = t >= T.oB + 0.45 + j * 0.035;
      if (landed) brick(ctx, SX[0], brickY(j) - 3 * bump(t, T.n15, 0.4) * (j + 1) / 15, j === 14 ? ONES - 14 : 1, ONE_TINT);
    }
    const n15 = pop(t, T.n15 - 0.05, 0.3);
    if (n15 > 0) {
      const cy = FLOOR - ONES * PX / 2;
      big(ctx, "15", SX[0], cy - 30, 120, C.gold, 0.6 + 0.4 * n15, clamp((t - T.n15 + 0.05) / 0.1));
      big(ctx, "BILLION", SX[0], cy + 52, 46, C.white, 0.6 + 0.4 * n15, clamp((t - T.n15 + 0.05) / 0.1));
    }
    // the "?" stack, built brick by brick from above
    const hh = hundH(t);
    for (let j = 0; j < Math.ceil(HUND); j++) {
      const f = clamp(hh - j); if (f <= 0) break;
      const frac = j === 19 ? HUND - 19 : 1, drop = (1 - ease.easeCubicIn(f)) * 260;
      brick(ctx, SX[1], brickY(j) - drop, frac, Q_TINT, clamp(f * 3));
    }
    const qTop = FLOOR - hh * PX;
    const wIn = tw(t, T.wB - 0.1, T.wB + 0.35, ease.easeBackOut), e = bump(t, T.easily - 0.05, 0.45);
    if (wIn > 0) bill(ctx, SX[1], lerp(300, qTop - 70, wIn) - 30 * e + Math.sin(t * 2.2) * 5, 0.58 * (1 + 0.1 * e), "?", { rot: 0.05 * Math.sin(t * 1.5), glow: 0.4 + 0.3 * bump(t, T.n19, 0.6) });
    const n19 = pop(t, T.n19 - 0.05, 0.3);
    if (n19 > 0) {
      const cy = FLOOR - HUND * PX / 2;
      big(ctx, "19", SX[1], cy - 30, 120, C.gold, 0.6 + 0.4 * n19, clamp((t - T.n19 + 0.05) / 0.1));
      big(ctx, "BILLION", SX[1], cy + 52, 46, C.white, 0.6 + 0.4 * n19, clamp((t - T.n19 + 0.05) / 0.1));
    }
    // the bar to beat: the top of the ones, drawn across
    const lk = tw(t, T.more - 0.1, T.more + 0.35, ease.easeCubicOut);
    if (lk > 0) {
      const ly = FLOOR - ONES * PX;
      ctx.save(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.setLineDash([24, 14]); ctx.lineDashOffset = -t * 30;
      ctx.beginPath(); ctx.moveTo(SX[0] + BW / 2 + 6, ly); ctx.lineTo(lerp(SX[0] + BW / 2 + 6, SX[1] + BW / 2 + 20, lk), ly); ctx.stroke(); ctx.restore();
    }
    // tips, tills, vending machines: where the ones live, one picture per word, before the "?" stack arrives
    const pa = 1 - tw(t, T.yet - 0.15, T.yet + 0.15);
    if (pa > 0) {
      const which = t >= T.vending - 0.05 ? 2 : t >= T.tills - 0.05 ? 1 : t >= T.tips - 0.05 ? 0 : -1;
      if (which >= 0) {
        const t0 = [T.tips, T.tills, T.vending][which] - 0.05, k = pop(t, t0, 0.3);
        ctx.save(); ctx.globalAlpha = pa; ctx.translate(SX[1], 960); ctx.scale(k, k);
        [tipJar, till, vendor][which](ctx, t);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // three plain pictures, centred on 0,0, about 300 px tall
  function tipJar(ctx, t) {
    ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    rrect(ctx, -110, -120, 220, 250, 34); ctx.fillStyle = "rgba(190,230,240,.35)"; ctx.fill(); ctx.strokeStyle = "rgba(240,250,255,.9)"; ctx.stroke();
    rrect(ctx, -90, -150, 180, 40, 10); ctx.fillStyle = "#8C9A96"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(-40 + i * 28, 70 - i * 22); ctx.rotate(-0.4 + i * 0.3); rrect(ctx, -60, -22, 120, 44, 6); ctx.fillStyle = ONE_TINT; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke(); text(ctx, "1", 0, 2, { font: FONT, size: 26, fill: "#2E5A44" }); ctx.restore(); }
    ctx.restore();
  }
  function till(ctx, t) {
    ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    rrect(ctx, -150, -20, 300, 150, 16); ctx.fillStyle = "#3C4A46"; ctx.fill(); ctx.stroke();
    rrect(ctx, -120, -150, 240, 110, 14); ctx.fillStyle = "#56645F"; ctx.fill(); ctx.stroke();
    rrect(ctx, -90, -130, 180, 60, 8); ctx.fillStyle = "#123D2C"; ctx.fill();
    text(ctx, "$1", 0, -98, { font: FONT, size: 40, fill: C.green });
    const open = 0.5 + 0.5 * Math.sin(t * 3);
    rrect(ctx, -140, 110 + 30 * open, 280, 60, 10); ctx.fillStyle = "#6E7C77"; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { rrect(ctx, -110 + i * 78, 98 + 30 * open, 66, 26, 4); ctx.fillStyle = ONE_TINT; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke(); }
    ctx.restore();
  }
  function vendor(ctx, t) {
    ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
    rrect(ctx, -130, -170, 260, 340, 18); ctx.fillStyle = "#B8342E"; ctx.fill(); ctx.stroke();
    rrect(ctx, -105, -145, 150, 240, 10); ctx.fillStyle = "rgba(200,235,245,.55)"; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    const cols = ["#FFC53D", "#2BE38A", "#F4EEDC", "#FF9A3D"];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { rrect(ctx, -95 + c * 46, -132 + r * 58, 36, 40, 6); ctx.fillStyle = cols[(r + c) % 4]; ctx.fill(); }
    // the bill slot, taking a $1
    rrect(ctx, 60, -60, 50, 12, 4); ctx.fillStyle = C.ink; ctx.fill();
    const k = (t * 0.8) % 1;
    ctx.save(); ctx.beginPath(); ctx.rect(40, -54, 120, 120); ctx.clip();
    rrect(ctx, 62, -54 + 50 * (1 - k) - 10, 46, 70, 5); ctx.fillStyle = ONE_TINT; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = NOTE_EDGE; ctx.stroke(); ctx.restore();
    rrect(ctx, -105, 115, 210, 36, 8); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }

  // ---------- how long each lasts ----------
  const lifeIn = (t) => tw(t, T.kB - 0.1, T.kB + 0.35, ease.easeCubicOut);
  const lifeOut = (t) => tw(t, T.aB - 0.15, T.aB + 0.25, ease.easeCubicIn);
  const bar1 = (t) => LIFE[0] * tw(t, T.wears - 0.05, T.years, ease.easeLinear);
  const bar2 = (t) => LIFE[1] * tw(t, T.thisB, T.n24 + 0.15, ease.easeCubicInOut);
  function sceneLife(ctx, t) {
    const a = lifeIn(t), o = lifeOut(t); if (a <= 0 || o >= 1) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(-1100 * o, 300 * (1 - a));
    // two tracks, 24 years long, one tick a year
    ROW.forEach((y) => {
      rrect(ctx, LX0, y - 50, LIFE[1] * PY, 100, 16); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.22)"; for (let yr = 1; yr < 24; yr++) ctx.fillRect(LX0 + yr * PY - 1.5, y + 32, 3, 18);
    });
    // the $1: Buck runs it out in about seven years
    const b1 = bar1(t);
    if (b1 > 0) {
      rrect(ctx, LX0, ROW[0] - 50, b1 * PY, 100, 16); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      if (t >= T.years) { // worn out: a torn red edge
        const k = tw(t, T.years, T.years + 0.25), xe = LX0 + LIFE[0] * PY;
        ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(xe - 6, ROW[0] - 50);
        for (let i = 0; i <= 10; i++) ctx.lineTo(xe + (i % 2 ? 16 : -2), ROW[0] - 50 + i * 10); ctx.lineTo(xe - 6, ROW[0] + 50); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      const s7 = pop(t, T.seven - 0.05, 0.3);
      if (s7 > 0) text(ctx, "7 YEARS", LX0 + LIFE[0] * PY / 2, ROW[0] + 3, { font: FONT, size: 46 * (0.6 + 0.4 * s7), fill: C.ink });
    }
    // the "?": put away, rarely spent, then 24 years
    const qIn = tw(t, T.rarely - 0.1, T.rarely + 0.25, ease.easeBackOut);
    const b2 = bar2(t);
    if (b2 > 0) {
      rrect(ctx, LX0, ROW[1] - 50, b2 * PY, 100, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      const s24 = pop(t, T.n24 - 0.05, 0.3);
      if (s24 > 0) text(ctx, "24 YEARS", LX0 + LIFE[1] * PY / 2, ROW[1] + 3, { font: FONT, size: 64 * (0.6 + 0.4 * s24), fill: C.ink });
    }
    if (qIn > 0) {
      const bx = LX0 + 105 + Math.max(0, b2 * PY - 215), lock = pop(t, T.spent - 0.05, 0.3) * (1 - tw(t, T.thisB - 0.1, T.thisB + 0.1));
      bill(ctx, bx, lerp(ROW[1] - 400, ROW[1] - 128, qIn) + Math.sin(t * 2.4) * 5, 0.5, "?", { rot: 0.04 * Math.sin(t * 1.6), glow: 0.3 + 0.5 * bump(t, T.n24, 0.6) });
      if (lock > 0) { // a padlock on it: kept, not spent
        ctx.save(); ctx.translate(bx + 105, ROW[1] - 170); ctx.scale(lock, lock);
        ctx.lineWidth = 12; ctx.strokeStyle = "#C9CFCD"; ctx.beginPath(); ctx.arc(0, -18, 26, Math.PI, 0); ctx.stroke();
        rrect(ctx, -38, -20, 76, 62, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 6, 8, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-3, 6, 6, 18);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- most of them are abroad ----------
  const globe = new Globe();
  const US = [-98, 39];
  const DEST = [[2, 47], [-62, -33], [-48, -12], [-2, 9], [30, 34], [-70, 7], [14, 42]];   // seven of ten bills leave the US
  const globeIn = (t) => tw(t, T.aB - 0.15, T.aB + 0.35, ease.easeCubicOut);
  const globeOut = (t) => tw(t, T.fin - 0.2, T.fin + 0.15, ease.easeCubicIn);
  function sceneGlobe(ctx, t) {
    const a = globeIn(t), o = globeOut(t); if (a <= 0 || o >= 1) return;
    const r = 390 * (0.85 + 0.15 * a) * (1 - 0.6 * o), cx = 540, cy = 880 + 200 * (1 - a);
    globe.view({ cx, cy, r, center: [-52 + 6 * tw(t, T.aB, T.fin), 22] });
    ctx.save(); ctx.globalAlpha = a * (1 - o);
    globe.base(ctx);
    globe.countries(ctx, [840], C.gold, 0.9 * tw(t, T.america - 0.1, T.america + 0.2) + 0.35);
    globe.shade(ctx);
    // ten "?" bills: seven fly abroad, three stay home
    const home = globe.xy(US) || [cx - r * 0.4, cy - r * 0.3];
    for (let i = 0; i < 10; i++) {
      const hx = home[0] - 70 + (i % 5) * 36, hy = home[1] - 22 + Math.floor(i / 5) * 30;
      const k = pop(t, T.aB + 0.05 + i * 0.04, 0.25); if (k <= 0) continue;
      let x = hx, y = hy;
      if (i < 7) {
        const f = tw(t, T.arent + i * 0.09, T.america + 0.35 + i * 0.09, ease.easeCubicInOut);
        const d = globe.xy(DEST[i]) || [cx + r * 0.6, cy];
        x = lerp(hx, d[0], f); y = lerp(hy, d[1], f) - Math.sin(f * Math.PI) * 140;
      }
      bill(ctx, x, y, 0.16 * k * (1 + 0.25 * bump(t, T.n70, 0.4)), "?", { rot: Math.sin(t * 2 + i) * 0.08 });
    }
    ctx.restore();
    const n70 = pop(t, T.n70 - 0.05, 0.3);
    big(ctx, "70%", 540, 1345, 130, C.gold, 0.6 + 0.4 * n70, clamp((t - T.n70 + 0.05) / 0.1) * (1 - o));
  }

  // ---------- the reveal: the bill turns over ----------
  function sceneReveal(ctx, t) {
    const k = tw(t, T.fin - 0.2, T.fin + 0.2, ease.easeBackOut); if (k <= 0) return;
    const flip = tw(t, T.h100 - 0.18, T.h100 + 0.06), sx = Math.cos(flip * Math.PI), h = bump(t, T.h100, 0.5);
    bill(ctx, 540, lerp(1500, 860, k) - 30 * h, 1.75 * (1 + 0.08 * h), flip < 0.5 ? "?" : "100", { sx, rot: 0.03 * Math.sin(t * 1.4), glow: 0.4 + 0.6 * h });
    const p = pop(t, T.h100 - 0.02, 0.3);
    big(ctx, "$100", 540, 1250, 190, C.gold, 0.6 + 0.4 * p, clamp((t - T.h100 + 0.02) / 0.08));
  }

  function buck(ctx, t) {
    const s = BUCK_S; let x, y, run = false, look = [0.6, -0.3], flip = false, tilt = -0.1;
    const stand = (topY) => topY - FEET * s;
    if (t < T.cB) { // on the second step, looking up at first place
      const o = hookOut(t); x = 300; y = stand(1140 + 30 * (1 - tw(t, 0, 0.8, ease.easeCubicOut))) + 1100 * o - 30 * bump(t, T.d1, 0.4); look = t > T.not ? [0.4, 0.6] : [0.9, -0.8];
    } else if (t < T.oB + 0.4) { // runs in under the grid
      const k = tw(t, T.cB + 0.1, T.counts + 0.4); x = lerp(-150, 105, k); y = stand(1400); run = k > 0 && k < 1; look = [0.6, -0.9];
      if (t > T.oB) { const k2 = tw(t, T.oB, T.oB + 0.4); x = lerp(105, SX[0] - 60, k2); run = true; }
    } else if (t < T.kB) { // on top of the ones
      const top = FLOOR - Math.min(ONES, 15 * clamp((t - T.oB - 0.45) / 0.55)) * PX;
      const k = tw(t, T.oB + 0.4, T.oB + 1.0, ease.easeCubicOut);
      x = lerp(SX[0] - 60, SX[0], k); y = lerp(stand(FLOOR + 60), stand(top), k) - 50 * bump(t, T.every, 0.45) - 40 * bump(t, T.n15, 0.4);
      run = k < 1; look = t < T.wB ? [0.9, -0.3] : [0.9, -0.9];
      if (t > T.kB - 0.15) y += 1000 * stacksOut(t);
    } else if (t < T.aB) { // runs the $1 track, then wears out
      const k = clamp((bar1(t)) / LIFE[0]), lo = lifeOut(t);
      x = LX0 + 20 + k * (LIFE[0] * PY - 50) - 1100 * lo; y = stand(ROW[0] - 50) + 300 * (1 - lifeIn(t));
      run = t > T.wears - 0.05 && t < T.years; look = t < T.years ? [0.9, -0.1] : [0.9, 0.7];
      if (t >= T.years) { tilt = -0.1 - 0.5 * tw(t, T.years, T.years + 0.3); y += 18 * tw(t, T.years, T.years + 0.3); }
    } else if (t < T.fin) { // beside the globe, watching the bills go
      const k = tw(t, T.aB, T.arent); x = lerp(-150, 150, k); y = stand(1420); run = k > 0 && k < 1; look = t < T.n70 ? [0.7, -0.9] : [0.9, -0.2];
      y -= 40 * bump(t, T.n70, 0.4);
    } else { // jumps for the reveal
      x = 150; y = stand(1420) - 110 * bump(t, T.h100, 0.55); look = [0.9, -0.9];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, tilt, streaks: false });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n55, 0.35) + bump(t, T.n19, 0.35) + 0.6 * bump(t, T.years, 0.35) + bump(t, T.n24, 0.35) + bump(t, T.n70, 0.35) + 1.2 * bump(t, T.h100, 0.45);
    const sx = Math.sin(t * 90) * 9 * shake, sy = Math.cos(t * 70) * 7 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.2, ease.easeCubicOut))
      + 0.04 * (bump(t, T.most) + bump(t, T.d1) + bump(t, T.n55) + bump(t, T.every) + bump(t, T.n15) + bump(t, T.easily) + bump(t, T.n19) + bump(t, T.rarely) + bump(t, T.n24) + bump(t, T.america) + bump(t, T.n70) + bump(t, T.h100, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "AMERICA'S MOST COMMON BILL", "IS NOT THE $1 BILL", 1, { k2: 1 + 0.06 * bump(t, T.not), size: 96, y: 236 });
    sceneHook(ctx, t); sceneGrid(ctx, t); sceneStacks(ctx, t); sceneLife(ctx, t); sceneGlobe(ctx, t); sceneReveal(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.most - 0.05, type: "pop" }, { t: T.d1 - 0.05, type: "pop" },
    { t: T.cB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.counts - 0.05, type: "rise", dur: Math.max(0.6, T.n55 - T.counts) }, { t: T.n55 - 0.05, type: "thud" }, { t: T.y2024 - 0.05, type: "pop" },
    { t: T.oB - 0.05, type: "whoosh", dur: 0.5 }, { t: T.tips - 0.05, type: "pop" }, { t: T.tills - 0.05, type: "pop" }, { t: T.vending - 0.05, type: "pop" }, { t: T.n15 - 0.05, type: "pop" },
    { t: T.wB - 0.1, type: "swish" }, { t: T.beats - 0.05, type: "rise", dur: Math.max(0.6, T.n19 - T.beats) }, { t: T.more - 0.1, type: "swish" }, { t: T.n19 - 0.05, type: "thud" },
    { t: T.kB - 0.15, type: "whoosh", dur: 0.5 }, { t: T.spent - 0.05, type: "pop" }, { t: T.wears - 0.05, type: "whoosh", dur: Math.max(0.4, T.years - T.wears) }, { t: T.years, type: "thud" },
    { t: T.thisB, type: "rise", dur: Math.max(0.4, T.n24 - T.thisB + 0.1) }, { t: T.n24 - 0.05, type: "thud" },
    { t: T.aB - 0.15, type: "whoosh", dur: 0.5 }, { t: T.arent, type: "swish" }, { t: T.america - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n70 - 0.05, type: "thud" },
    { t: T.fin - 0.2, type: "whoosh", dur: 0.4 }, { t: T.h100 - 0.18, type: "swish" }, { t: T.h100 - 0.02, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, props: { bill } };
};
