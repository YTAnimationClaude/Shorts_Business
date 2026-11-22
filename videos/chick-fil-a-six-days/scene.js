// Chick-fil-A outsells McDonald's two to one (The Real Business, idea 11).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// Scale: the two money stacks share one scale, PXM pixels per $1 million of yearly sales per restaurant.
//   Chick-fil-A, stand-alone restaurants, 2025: $9,161,239  -> 9.161 x 46 = 421 px
//   McDonald's, US franchised traditional restaurants, 2025: about $4,057,000 -> 4.057 x 46 = 187 px
//   9,161,239 / 4,057,000 = 2.26 ("more than double"; drawn as 2.3x). One slab of a stack is $0.5 million.
// The week strip is to scale too: 6 of 7 tiles lit; 52 Sundays a year (365 / 7 = 52.1).
// Not to scale and not claimed: the number of little restaurants in the "add it up" picture.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const MCD = 4.057, CFA = 9.161, PXM = 46, RATIO = CFA / MCD; // 2.258
const GROUND = 1262, BH = 190, BW = 370, LX = 245, RX = 685, SW = 280, ROOF = GROUND - BH;
const ink = (a) => `rgba(3,16,11,${a})`, white = (a) => `rgba(255,255,255,${a})`;
const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    n4: wt("hook", /\$4/), stand: wt("hook", /Chick/), n92: wt("hook", /9\.2/),
    double: B.double.start, dbl: wt("double", /double/), menu: wt("double", /menu/), chicken: wt("double", /chicken/),
    lines: B.lines.start, two: wt("lines", /two/), staff: wt("lines", /staff/), tablets: wt("lines", /tablets/),
    total: B.total.start, n24: wt("total", /\$24/), us: wt("total", /US/),
    open: B.open.start, early: wt("open", /early/), late: wt("open", /late/), holidays: wt("open", /holidays/),
    paper: B.paper.start, detail: wt("paper", /detail/), imp: wt("paper", /impossible/),
    reveal: B.reveal.start, does: wt("reveal", /does/), six: wt("reveal", /six/), week: wt("reveal", /week/),
    every: wt("reveal", /Every/), closed: wt("reveal", /closed/), sunday: wt("reveal", /Sunday/),
    n52: wt("reveal", /52/), year: wt("reveal", /year/), lights: wt("reveal", /lights/), off: wt("reveal", /off/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  /** A stage slides in from the right at a and out to the left at b. */
  const slide = (t, a, b) => ({ on: t >= a - 0.12 && t < b + 0.22, x: (a <= 0 ? 0 : (1 - tw(t, a - 0.12, a + 0.28, ease.easeCubicOut)) * 1150) - tw(t, b - 0.12, b + 0.22, ease.easeCubicIn) * 1150 });

  // ---------- props ----------
  /** A plain restaurant seen from the front: no brand, the same box for both chains. lit 0..1 = lights on. */
  function building(ctx, cx, ground, w, h, lit = 1, s = 1) {
    ctx.save(); ctx.translate(cx, ground); ctx.scale(s, s);
    if (lit > 0.02) { const g = ctx.createRadialGradient(0, -h * 0.4, 20, 0, -h * 0.4, w * 0.95); g.addColorStop(0, `rgba(255,197,61,${0.22 * lit})`); g.addColorStop(1, "rgba(255,197,61,0)"); ctx.fillStyle = g; ctx.fillRect(-w, -h * 1.5, w * 2, h * 2); }
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h, w, h, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = C.ink; ctx.fillRect(-w / 2 - 12, -h - 6, w + 24, 26); // roof
    ctx.fillStyle = C.green; ctx.fillRect(-w / 2, -h + 20, w, 22); // awning
    ctx.fillStyle = ink(0.2); for (let i = 0; i < Math.floor(w / 44); i++) ctx.fillRect(-w / 2 + i * 44, -h + 20, 22, 22);
    const dw = w * 0.2, dh = h * 0.56; rrect(ctx, -dw / 2, -dh, dw, dh, 6); ctx.fillStyle = C.ink; ctx.fill(); // door
    const ww = w * 0.27, wh = h * 0.36, wy = -h * 0.75;
    [-w * 0.31, w * 0.31].forEach((x) => { // windows: gold when the lights are on
      ctx.save(); if (lit > 0.02) { ctx.shadowColor = `rgba(255,197,61,${0.8 * lit})`; ctx.shadowBlur = 26; }
      rrect(ctx, x - ww / 2, wy, ww, wh, 6); ctx.fillStyle = C.ink; ctx.fill();
      ctx.globalAlpha *= lit; ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
    });
    if (lit < 1) { rrect(ctx, -w / 2 - 12, -h - 6, w + 24, h + 6, 10); ctx.fillStyle = ink(0.6 * (1 - lit)); ctx.fill(); }
    ctx.restore();
  }
  /** A stack of bills on a roof, to scale: valueM million dollars, k grows it 0..1. One slab = $0.5 million. */
  function stack(ctx, cx, baseY, valueM, k, glow = 0) {
    const hFull = valueM * PXM, h = hFull * k, sh = PXM / 2;
    if (h < 2) return baseY;
    ctx.save();
    ctx.shadowColor = glow ? `rgba(43,227,138,${0.7 * glow})` : "rgba(0,0,0,.4)"; ctx.shadowBlur = glow ? 44 : 22;
    rrect(ctx, cx - SW / 2, baseY - h, SW, h, 8); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rrect(ctx, cx - SW / 2, baseY - h, SW, h, 8); ctx.clip();
    ctx.fillStyle = ink(0.13); ctx.fillRect(cx + SW * 0.22, baseY - h, SW * 0.28, h);
    ctx.fillStyle = white(0.16); ctx.fillRect(cx - SW / 2, baseY - h, SW * 0.1, h);
    ctx.strokeStyle = ink(0.4); ctx.lineWidth = 3; ctx.beginPath();
    for (let y = baseY - sh; y > baseY - h; y -= sh) { ctx.moveTo(cx - SW / 2, y); ctx.lineTo(cx + SW / 2, y); } ctx.stroke();
    ctx.restore();
    rrect(ctx, cx - SW / 2, baseY - h, SW, h, 8); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
    return baseY - h;
  }
  function plate(ctx, cx, cy, small, big, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const h = small ? 108 : 88; rrect(ctx, cx - 105, cy - h / 2, 210, h, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    if (small) text(ctx, small, cx, cy - 30, { font: FONT, size: 24, fill: C.ink, ls: 2 });
    text(ctx, big, cx, cy + (small ? 16 : 4), { font: FONT, size: 62, fill: C.ink });
    ctx.restore();
  }
  /** A generic chicken sandwich: bun, breaded fillet, two pickles. */
  function sandwich(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -78, 18, 156, 34, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = ink(0.18); ctx.fill();
    ctx.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineTo(Math.cos(a) * (92 + 7 * Math.sin(i * 2.6)), 6 + Math.sin(a) * (20 + 3 * Math.cos(i * 1.7))); } ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = ink(0.38); ctx.fill();
    [-34, 30].forEach((px) => { ctx.beginPath(); ctx.ellipse(px, -10, 26, 9, 0, 0, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = ink(0.5); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-80, -12); ctx.quadraticCurveTo(-78, -78, 0, -78); ctx.quadraticCurveTo(78, -78, 80, -12); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill();
    ctx.fillStyle = C.paper; [[-30, -50], [8, -62], [36, -44], [-4, -36]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.ellipse(sx, sy, 6, 3.5, 0.5, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  /** Top-down car. */
  function car(ctx, x, y, color) {
    ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
    rrect(ctx, -56, -96, 112, 192, 34); ctx.fillStyle = color; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, -42, -58, 84, 44, 14); ctx.fillStyle = ink(0.75); ctx.fill(); // windshield (cars drive up the frame)
    rrect(ctx, -40, 44, 80, 30, 12); ctx.fillStyle = ink(0.55); ctx.fill();
    ctx.fillStyle = ink(0.12); ctx.fillRect(-44, -8, 88, 46);
    ctx.fillStyle = C.white; [-38, 38].forEach((hx) => { ctx.beginPath(); ctx.ellipse(hx, -90, 10, 5, 0, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  /** Top-down staff member with a tablet held toward one lane (dir -1 left, 1 right). flash 0..1 lights the tablet. */
  function staff(ctx, x, y, dir, flash) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1.2);
    ctx.lineCap = "round"; ctx.strokeStyle = C.paper; ctx.lineWidth = 11; // arms reach toward the car
    ctx.beginPath(); ctx.moveTo(dir * 8, -22); ctx.lineTo(dir * 40, -14); ctx.moveTo(dir * 8, 22); ctx.lineTo(dir * 40, 14); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 36, 0, 0, 7); ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); ctx.translate(dir * 50, 0);
    ctx.shadowColor = C.green; ctx.shadowBlur = 10 + 26 * flash;
    rrect(ctx, -15, -24, 30, 48, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; rrect(ctx, -11, -20, 22, 40, 4); ctx.fillStyle = C.green; ctx.fill();
    ctx.fillStyle = ink(0.55); [-10, 0, 10].forEach((ly) => ctx.fillRect(-7, ly - 2, 14 - Math.abs(ly) * 0.4, 4));
    ctx.restore(); ctx.restore();
  }
  function coin(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = r * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "$", x, y + r * 0.06, { font: FONT, size: r * 1.25, fill: C.ink });
    ctx.restore();
  }
  /** The week, to scale: seven tiles. lit(i) 0..1 for the first six; q = the seventh as "?"; closed 0..1 flips it to red. */
  function week(ctx, t, cx, cy, sc, lit, closed, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(sc, sc);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 138, k = i < 6 ? lit(i) : 0, p = pop(t, T.reveal + 0.08 + i * 0.06, 0.25);
      if (p <= 0) continue;
      ctx.save(); ctx.translate(x, 0); ctx.scale(p * (1 + 0.14 * (i < 6 ? bump(t, litAt(i), 0.3) : bump(t, T.closed, 0.4))), p * (1 + 0.14 * (i < 6 ? bump(t, litAt(i), 0.3) : bump(t, T.closed, 0.4))));
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      rrect(ctx, -62, -92, 124, 184, 18); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
      if (i < 6 && k > 0) { ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 20; ctx.fill(); ctx.restore(); }
      if (i === 6 && closed > 0) { ctx.save(); ctx.globalAlpha *= closed; ctx.fillStyle = C.red; ctx.shadowColor = C.red; ctx.shadowBlur = 24; ctx.fill(); ctx.restore(); }
      ctx.lineWidth = 5; ctx.strokeStyle = i < 6 ? white(0.3 * (1 - k)) : (closed > 0.5 ? white(0.5) : "rgba(255,197,61,.7)"); ctx.stroke();
      const dark = i < 6 && k > 0.5;
      text(ctx, DAYS[i], 0, -54, { font: FONT, size: 31, fill: dark ? C.ink : C.white, ls: 1 });
      if (i < 6) text(ctx, "$", 0, 26, { font: FONT, size: 84, fill: dark ? C.ink : white(0.16) });
      else if (closed > 0.5) text(ctx, "CLOSED", 0, 26, { font: FONT, size: 25, fill: C.white });
      else text(ctx, "?", 0, 28, { font: FONT, size: 90 * (1 + 0.06 * Math.sin(t * 6)), fill: C.gold });
      ctx.restore();
    }
    ctx.restore();
  }
  // the six tiles light one after another and the sixth lands on the word "six"
  const litAt = (i) => lerp(T.does, T.six, i / 5);

  // ---------- stage 1 and 7: the two restaurants and what each sells in a year ----------
  const kM = (t) => lerp(0.6, 1, tw(t, 0, T.n4 + 0.3, ease.easeCubicOut));
  const kC = (t) => keys(t, [[0, 0.42], [T.stand, 0.5], [T.n92 + 0.2, 1]], ease.easeCubicOut);
  function front(ctx, t, end) {
    const rise = end ? (1 - tw(t, T.every - 0.1, T.every + 0.4, ease.easeCubicOut)) * 900 : 0;
    const km = end ? 1 : kM(t), kc = end ? 1 : kC(t), lit = end ? 1 - tw(t, T.lights, T.off + 0.08) : 1;
    ctx.save(); ctx.translate(0, rise);
    ctx.fillStyle = white(0.1); rrect(ctx, 50, GROUND, 880, 6, 3); ctx.fill();
    building(ctx, LX, GROUND, BW, BH, 1); building(ctx, RX, GROUND, BW, BH, lit);
    const mTop = stack(ctx, LX, ROOF, MCD, km), cTop = stack(ctx, RX, ROOF, CFA, kc, end ? 0.4 : bump(t, T.n92, 0.8));
    if (!end) [[LX, mTop, km, 4], [RX, cTop, kc, 7]].forEach(([cx, top, k, n], si) => { // bills still landing while the stack grows
      const a = clamp((1 - k) * 6); if (a <= 0) return;
      for (let i = 0; i < n; i++) {
        const q = (t * 1.5 + i / n + si * 0.3) % 1, y = lerp(540, top - 14, ease.easeQuadIn(q)), x = cx + 70 * Math.sin(i * 2.4 + si) * (1 - q);
        ctx.save(); ctx.globalAlpha = a * clamp(q * 5) * clamp((1 - q) * 8); ctx.translate(x, y); ctx.rotate(0.35 * Math.sin(i * 1.9 + t * 3) * (1 - q));
        rrect(ctx, -84, -11, 168, 22, 5); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      }
    });
    plate(ctx, LX, ROOF - MCD * PXM / 2, "ABOUT", `$${Math.round(MCD * km)}M`, clamp((km - 0.62) * 6));
    plate(ctx, RX, Math.max(cTop + 62, ROOF - MCD * PXM * 1.5), "", `$${(CFA * kc).toFixed(1)}M`, clamp((kc - 0.52) * 8));
    chip(ctx, "McDONALD'S", LX, GROUND + 42, 1, { size: 34, ...CHIP.paper });
    chip(ctx, "CHICK-FIL-A", RX, GROUND + 42, 1, { size: 34, ...CHIP.paper });
    text(ctx, "Average sales per restaurant in 2025. Chick-fil-A: stand-alone restaurants only.", 490, GROUND + 86, { font: "Inter", size: 23, fill: C.white, alpha: 0.62 });
    text(ctx, "Sources: the two companies' franchise disclosure documents", 490, GROUND + 114, { font: "Inter", size: 23, fill: C.white, alpha: 0.5 });

    if (!end) { // "more than double": McDonald's stack measured against Chick-fil-A's, then the menu
      const mA = win(t, T.double + 0.05, T.lines, 0.25, 0.2);
      if (mA > 0) {
        const g = tw(t, T.double + 0.05, T.dbl + 0.1);
        ctx.save(); ctx.globalAlpha = mA; ctx.setLineDash([14, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.beginPath();
        ctx.moveTo(LX + SW / 2 + 8, mTop); ctx.lineTo(lerp(LX + SW / 2 + 8, RX - SW / 2 - 84, g), mTop); ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 5; // 1x and 2x marked across the taller stack
        [1, 2].forEach((n) => { if (g > 0.5 + n * 0.2) { const y = ROOF - MCD * PXM * n; ctx.beginPath(); ctx.moveTo(RX - SW / 2, y); ctx.lineTo(RX + SW / 2, y); ctx.stroke(); } });
        ctx.restore();
        [1, 2].forEach((n) => text(ctx, `${n}×`, RX - SW / 2 - 46, ROOF - MCD * PXM * n, { font: FONT, size: 40, fill: C.gold, alpha: mA * clamp((g - 0.5 - n * 0.2) * 8), stroke: C.ink, sw: 10 }));
        text(ctx, `${RATIO.toFixed(1)}×`, LX, 800, { font: FONT, size: 132 * (0.7 + 0.3 * pop(t, T.dbl - 0.05, 0.3)), fill: C.gold, alpha: mA * clamp((t - T.dbl + 0.05) / 0.1), stroke: C.ink, sw: 18 });
        const cK = pop(t, T.menu - 0.05, 0.3);
        if (cK > 0) { // the menu: one thing
          ctx.save(); ctx.globalAlpha = mA; ctx.translate(LX - 8, 618); ctx.rotate(-0.05 + 0.015 * Math.sin(t * 2)); ctx.scale(cK, cK);
          ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
          rrect(ctx, -104, -104, 208, 208, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
          text(ctx, "MENU", 0, -72, { font: FONT, size: 34, fill: C.ink, ls: 4 });
          sandwich(ctx, 0, 14, 0.5 + 0.5 * pop(t, T.chicken - 0.06, 0.3) + 0.12 * bump(t, T.chicken));
          text(ctx, "CHICKEN", 0, 78, { font: FONT, size: 30, fill: C.ink, alpha: clamp((t - T.chicken + 0.05) / 0.12) });
          ctx.restore();
        }
      }
    } else { // the reveal on the same picture: closed on Sunday, 52 days a year, lights off
      const bK = pop(t, T.closed - 0.05, 0.3);
      if (bK > 0) {
        ctx.save(); ctx.translate(RX, GROUND - 46); ctx.rotate(-0.05); ctx.scale(bK * (1 + 0.1 * bump(t, T.sunday)), bK * (1 + 0.1 * bump(t, T.sunday)));
        ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
        rrect(ctx, -150, -52, 300, 104, 16); ctx.fillStyle = C.red; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke();
        text(ctx, "CLOSED", 0, -16, { font: FONT, size: 50, fill: C.white, ls: 2 });
        text(ctx, "ON SUNDAY", 0, 28, { font: FONT, size: 30, fill: C.white, alpha: clamp((t - T.sunday + 0.05) / 0.1), ls: 1 });
        ctx.restore();
      }
      const nA = clamp((t - T.n52 + 0.05) / 0.12);
      if (nA > 0) {
        const n = Math.round(52 * tw(t, T.n52 - 0.05, T.n52 + 0.45, ease.easeCubicOut));
        text(ctx, String(n), LX, 672, { font: FONT, size: 168 * (0.8 + 0.2 * pop(t, T.n52 - 0.05, 0.3)), fill: C.gold, alpha: nA, stroke: C.ink, sw: 20 });
        text(ctx, "DAYS A YEAR", LX, 780, { font: FONT, size: 42, fill: C.white, alpha: nA, stroke: C.ink, sw: 10 });
        chip(ctx, "LIGHTS OFF", LX, 842, pop(t, T.lights - 0.05, 0.25), { size: 34, ...CHIP.red });
      }
    }
    ctx.restore();
    return { mTop: mTop + rise, cTop: cTop + rise };
  }

  // ---------- stage 2: the drive-thru from above ----------
  const LANE = [560, 830], WALK = 695, CARS = [C.paper, C.gold, C.white, C.red];
  function drive(ctx, t) {
    const u = (t - T.lines) * 1.15;
    ctx.save(); rrect(ctx, 452, 540, 486, 852, 28); ctx.fillStyle = ink(0.4); ctx.fill(); ctx.clip();
    LANE.forEach((x, li) => { // asphalt, edge lines, queue of cars moving stop-and-go
      ctx.fillStyle = ink(0.6); ctx.fillRect(x - 86, 500, 172, 920);
      ctx.strokeStyle = white(0.5); ctx.lineWidth = 5; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x - 86, 500); ctx.lineTo(x - 86, 1420); ctx.moveTo(x + 86, 500); ctx.lineTo(x + 86, 1420); ctx.stroke();
      const p = u + li * 0.5, f = p - Math.floor(p), step = Math.floor(p) + ease.easeCubicInOut(clamp(f * 1.7));
      for (let i = -1; i < 6; i++) { const n = i + Math.floor(p); car(ctx, x, 560 + (i + Math.floor(p) - step + 1) * 236, CARS[((n % 4) + 4) % 4]); }
    });
    // staff walk the gap between the lanes, tablets out
    const sIn = tw(t, T.staff - 0.15, T.staff + 0.45, ease.easeCubicOut);
    if (sIn > 0) [0, 1, 2].forEach((i) => {
      const y = 790 + i * 215 + (1 - sIn) * 700 + 26 * Math.sin(t * 1.7 + i * 2.1), dir = (Math.floor(t * 0.9 + i) % 2) ? 1 : -1;
      staff(ctx, WALK + 6 * Math.sin(t * 2.3 + i), y, dir, bump(t, T.tablets + i * 0.09, 0.7) + 0.5 * Math.max(0, Math.sin(t * 5 + i * 2)) * clamp((t - T.tablets) * 3));
    });
    ctx.restore();
    rrect(ctx, 452, 540, 486, 852, 28); ctx.lineWidth = 5; ctx.strokeStyle = white(0.22); ctx.stroke();
    // the restaurant, seen from above, with its pick-up window on the lane side
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, 100, 560, 320, 330, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, 118, 578, 284, 294, 8); ctx.lineWidth = 5; ctx.strokeStyle = ink(0.25); ctx.stroke();
    ctx.fillStyle = ink(0.16); rrect(ctx, 146, 596, 70, 48, 6); ctx.fill(); rrect(ctx, 146, 800, 110, 44, 6); ctx.fill();
    rrect(ctx, 408, 690, 24, 96, 6); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 18; ctx.fill(); ctx.restore();
    text(ctx, "PICK-UP", 396, 812, { font: FONT, size: 24, fill: C.ink, align: "right", ls: 1 });
    chip(ctx, "LANE 1", LANE[0], 600, pop(t, T.two - 0.05, 0.25), { size: 36, ...CHIP.gold });
    chip(ctx, "LANE 2", LANE[1], 600, pop(t, T.two + 0.12, 0.25), { size: 36, ...CHIP.gold });
    chip(ctx, "ORDERS ON TABLETS", 262, 950, pop(t, T.tablets - 0.05, 0.25), { size: 32, ...CHIP.green });
    // every order is money on its way to the window
    for (let k = 0; k < 14; k++) {
      const t0 = T.staff + 0.35 + k * 0.36, q = (t - t0) / 0.55; if (q < 0 || q > 1) continue;
      const x0 = LANE[k % 2] - 40, e = ease.easeCubicIn(q);
      coin(ctx, lerp(x0, 440, e), lerp(900 - (k % 3) * 60, 738, e) - 60 * Math.sin(q * Math.PI), 26, clamp(q * 6) * clamp((1 - q) * 5));
    }
  }

  // ---------- stage 3: add it up ----------
  function chain(ctx, t) {
    const n24 = tw(t, T.total + 0.25, T.n24 + 0.4, ease.easeCubicOut);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const j = r * 4 + c, x = 150 + c * 215 + (r % 2) * 40, y = 870 + r * 186, on = pop(t, T.total + 0.1 + j * 0.04, 0.25);
      if (on <= 0) continue;
      building(ctx, x, y, BW, BH, clamp((t - T.total - 0.3 - j * 0.05) * 5), 0.5 * on);
      const q = ((t - T.total) * 0.9 + j * 0.37) % 1; // money leaves every restaurant for the total
      coin(ctx, lerp(x, 540, ease.easeQuadIn(q) * 0.8), lerp(y - 110, 430, ease.easeQuadIn(q)), 22, clamp(q * 5) * clamp((1 - q) * 3) * clamp((t - T.total - 0.4) * 3));
    }
    text(ctx, "Source: Chick-fil-A franchise disclosure document, sales in 2025", 500, 1384, { font: "Inter", size: 24, fill: C.white, alpha: 0.55 });
    return n24;
  }

  // ---------- stage 4: open early, late and on holidays ----------
  function openStage(ctx, t) {
    const q = clamp((t - T.paper) / 0.3), dimSky = 1 - 0.7 * q;
    const flick = t > T.imp ? (Math.sin(t * 47) > 0.2 ? 1 : 0.25) : 0.85 + 0.15 * Math.sin(t * 9);
    building(ctx, 540, 1290, 620, 290, 1);
    // the sign on the roof
    ctx.save(); ctx.translate(540, 905);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -230, -84, 460, 168, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = `rgba(43,227,138,${0.9 * flick})`; ctx.shadowColor = C.green; ctx.shadowBlur = 30 * flick; ctx.stroke();
    text(ctx, "OPEN", 0, 6, { font: FONT, size: 124, fill: C.green, alpha: flick, shadow: { color: C.green, blur: 36 * flick, y: 0 }, ls: 8 });
    ctx.restore();
    // early mornings, late nights, holidays: each arrives on its word
    const sun = pop(t, T.early - 0.05, 0.3), moon = pop(t, T.late - 0.05, 0.3), cal = pop(t, T.holidays - 0.05, 0.3);
    ctx.save(); ctx.globalAlpha = dimSky;
    if (sun > 0) {
      ctx.save(); ctx.translate(215, 650); ctx.scale(sun, sun); ctx.rotate(t * 0.6);
      ctx.strokeStyle = C.gold; ctx.lineWidth = 12; ctx.lineCap = "round"; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); ctx.lineTo(Math.cos(a) * 108, Math.sin(a) * 108); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 40; ctx.fill(); ctx.restore();
      chip(ctx, "EARLY", 215, 800, sun, { size: 34, ...CHIP.paper });
    }
    if (moon > 0) {
      ctx.save(); ctx.translate(865, 650); ctx.scale(moon, moon); ctx.rotate(-0.4 + 0.05 * Math.sin(t * 1.5));
      ctx.beginPath(); ctx.arc(0, 0, 70, 0.6, Math.PI * 2 - 0.6); ctx.quadraticCurveTo(-14, 0, 70 * Math.cos(0.6), 70 * Math.sin(0.6)); ctx.closePath();
      ctx.fillStyle = C.paper; ctx.shadowColor = C.paper; ctx.shadowBlur = 30; ctx.fill(); ctx.restore();
      [[770, 590], [930, 740], [800, 730]].forEach(([sx, sy], i) => { ctx.beginPath(); ctx.arc(sx, sy, 5 + 2 * Math.sin(t * 4 + i), 0, 7); ctx.fillStyle = C.white; ctx.globalAlpha = dimSky * moon; ctx.fill(); });
      chip(ctx, "LATE", 865, 800, moon, { size: 34, ...CHIP.paper });
    }
    if (cal > 0) {
      ctx.save(); ctx.translate(540, 640); ctx.scale(cal, cal); ctx.rotate(0.04 * Math.sin(t * 2));
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
      rrect(ctx, -72, -84, 144, 168, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.save(); rrect(ctx, -72, -84, 144, 168, 16); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-72, -84, 144, 48); ctx.restore();
      ctx.fillStyle = C.ink; [-36, 36].forEach((rx) => { rrect(ctx, rx - 7, -100, 14, 34, 7); ctx.fill(); });
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; ctx.lineTo(Math.cos(a) * r, 26 + Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      chip(ctx, "HOLIDAYS", 540, 800, cal, { size: 34, ...CHIP.paper });
    }
    ctx.restore();
    // "one detail": the question mark steps forward
    const qK = pop(t, T.detail - 0.08, 0.35);
    if (qK > 0) text(ctx, "?", 540, 712, { font: FONT, size: 350 * qK * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, stroke: C.ink, sw: 26, shadow: { color: "rgba(255,197,61,.5)", blur: 50, y: 0 } });
  }

  // ---------- Buck's route: wherever the money is ----------
  function buck(ctx, t, f) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.3], flip = false, streaks = false;
    const gy = GROUND - 89;
    if (t < T.lines) {
      const hop = tw(t, T.stand - 0.1, T.stand + 0.4, ease.easeQuadInOut), top = f.cTop - 89;
      if (hop <= 0) { x = lerp(160, 440, tw(t, 0, T.n4 - 0.3, ease.easeQuadOut)); y = gy; run = t < T.n4 - 0.3; streaks = run; look = [0.2, -0.8]; }
      else if (hop < 1) { x = lerp(440, RX, hop); y = lerp(gy, top, hop) - 190 * Math.sin(hop * Math.PI); run = true; }
      else { x = RX; y = top - 26 * bump(t, T.dbl, 0.4); look = t > T.double ? [-0.8, 0.6] : [0, -0.6]; }
      x -= slide(t, 0, T.lines).x * -1;
    } else if (t < T.total) { // on the roof by the pick-up window, counting the orders
      x = 268 + slide(t, T.lines, T.total).x; y = 668 - 14 * Math.abs(Math.sin((t - T.staff) * 8.7)) * clamp((t - T.staff - 0.3) * 3); look = [0.8, 0.5];
    } else if (t < T.open) { // runs along the roofs as the money adds up
      const k = tw(t, T.total - 0.1, T.open - 0.1, ease.easeQuadInOut); x = lerp(-120, 900, k) + slide(t, T.total, T.open).x * 0.2; y = 870 - 95 - 89; run = true; streaks = true; look = [0.7, -0.4];
    } else if (t < T.reveal) {
      x = 750 + slide(t, T.open, T.reveal).x; y = 1290 - 101 - 30 * bump(t, T.detail, 0.45); s = 0.34; look = t > T.paper ? [-0.6, -0.9] : [-0.5, -0.8];
    } else if (t < T.every) { // hops along the week, one lit day at a time, and stops at the seventh
      s = 0.25; const top = 800 - 92 - 74; let i = -1; for (let j = 0; j < 6; j++) if (t >= litAt(j) - 0.14) i = j;
      const px = (j) => 540 + (j - 3) * 138;
      if (i < 0) { x = lerp(-110, px(0) - 138, tw(t, T.reveal, litAt(0) - 0.14)); y = top; run = true; }
      else { const h = clamp((t - (litAt(i) - 0.14)) / 0.14); x = lerp(px(i) - 138, px(i), h); y = top - 56 * Math.sin(h * Math.PI); run = h < 1; look = i === 5 && h >= 1 ? [0.9, 0.1] : [0.6, 0.3]; }
    } else { // back on the ground, in front of a locked door
      const k = tw(t, T.every - 0.05, T.every + 0.45, ease.easeCubicOut); x = lerp(540 + 2 * 138, 440, k); y = lerp(634, gy, k) - 120 * Math.sin(k * Math.PI) - 30 * bump(t, T.closed, 0.4); s = lerp(0.25, 0.3, k); run = k < 1;
      look = t > T.lights ? [0.8, 0.5] : [0.8, -0.1]; flip = false;
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const punch = bump(t, T.n92, 0.5) + bump(t, T.dbl, 0.45) + bump(t, T.n24, 0.45) + bump(t, T.six, 0.5) + bump(t, T.closed, 0.5) + bump(t, T.off, 0.4);
    const shake = bump(t, T.closed, 0.4) + 0.6 * bump(t, T.off, 0.3), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const push = 0.05 * tw(t, T.double, T.dbl) * (1 - tw(t, T.lines - 0.3, T.lines)) + 0.07 * tw(t, T.paper, T.imp) * (1 - tw(t, T.reveal - 0.15, T.reveal + 0.1)) + 0.06 * tw(t, T.closed - 0.1, T.closed + 0.2) * (1 - tw(t, T.n52 - 0.2, T.n52 + 0.1));
    const z = 1 + 0.016 * Math.sin(t * 0.8) + 0.05 * punch + push, driftX = 6 * Math.sin(t * 0.5), driftY = 5 * Math.cos(t * 0.63);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + driftX, 1000 + sy + driftY); ctx.scale(z, z); ctx.translate(-540, -1000);

    // ----- stages -----
    let f = { mTop: 0, cTop: 0 }, n24 = 0;
    const s1 = slide(t, 0, T.lines), s2 = slide(t, T.lines, T.total), s3 = slide(t, T.total, T.open), s4 = slide(t, T.open, T.reveal), s5 = slide(t, T.reveal, D + 9);
    if (s1.on) { ctx.save(); ctx.translate(s1.x, 0); f = front(ctx, t, false); ctx.restore(); }
    if (s2.on) { ctx.save(); ctx.translate(s2.x, 0); drive(ctx, t); ctx.restore(); }
    if (s3.on) { ctx.save(); ctx.translate(s3.x, 0); n24 = chain(ctx, t); ctx.restore(); }
    if (s4.on) { ctx.save(); ctx.translate(s4.x, 0); openStage(ctx, t); ctx.restore(); }
    if (t >= T.every - 0.1) f = front(ctx, t, true);
    if (s5.on) { // the week: big while it is counted, then small above the two restaurants
      const m = tw(t, T.every - 0.1, T.every + 0.4);
      ctx.save(); ctx.translate(s5.x, 0);
      week(ctx, t, 540, lerp(800, 514, m), lerp(1, 0.62, m), (i) => clamp((t - litAt(i)) / 0.1), clamp((t - T.closed) / 0.12));
      const cA = win(t, litAt(0), T.every - 0.05, 0.1, 0.2);
      if (cA > 0) {
        const n = DAYS.slice(0, 6).filter((_, i) => t >= litAt(i)).length, s = 1 + 0.2 * bump(t, T.six, 0.45);
        const lab = n === 1 ? "DAY A WEEK" : "DAYS A WEEK", wN = measure(ctx, String(n), FONT, 210 * s), wR = measure(ctx, lab, FONT, 84), x0 = 540 - (wN + 34 + wR) / 2;
        text(ctx, String(n), x0, 1050, { font: FONT, size: 210 * s, fill: C.gold, align: "left", alpha: cA, stroke: C.ink, sw: 22 });
        text(ctx, lab, x0 + wN + 34, 1056, { font: FONT, size: 84, fill: C.white, align: "left", alpha: cA, stroke: C.ink, sw: 16 });
        text(ctx, "NEARLY $24 BILLION A YEAR", 540, 1220, { font: FONT, size: 56, fill: C.green, alpha: cA * clamp((t - T.six - 0.25) / 0.2), stroke: C.ink, sw: 12 });
      }
      ctx.restore();
    }

    buck(ctx, t, f);
    ctx.restore();

    ctx.save(); ctx.translate(sx * 0.5 + driftX, sy * 0.5); // the headline moves with the frame but is not zoomed, so it never leaves the safe area
    // ----- headlines: the premise at both ends, a plain label for each stop in between -----
    const hMain = 1 - clamp((t - T.lines + 0.1) / 0.2) + clamp((t - T.reveal + 0.05) / 0.25);
    headline(ctx, "$9.2 MILLION", "PER RESTAURANT", clamp(hMain), { k2: 1, c1: C.gold, c2: C.white });
    headline(ctx, "ITS DRIVE-THRU LINES", "ARE FAMOUS", win(t, T.lines + 0.05, T.total - 0.05, 0.2, 0.2));
    headline(ctx, "ADD IT UP: NEARLY", `$${Math.round(24 * n24)} BILLION`, win(t, T.total + 0.05, T.open - 0.05, 0.2, 0.2), { k2: 1 + 0.12 * bump(t, T.n24 + 0.4, 0.4) });
    headline(ctx, "FAST FOOD LIVES", "ON BEING OPEN", win(t, T.open + 0.05, T.paper - 0.05, 0.2, 0.2));
    headline(ctx, "ONE DETAIL", "LOOKS IMPOSSIBLE", win(t, T.paper + 0.05, T.reveal - 0.05, 0.2, 0.2));
    // the hidden slice: a "?" from the first frame until the last line names it
    chip(ctx, "ONE DETAIL: ?", 540, 474, (1 - clamp((t - T.reveal + 0.1) / 0.2)) * (1 + 0.1 * bump(t, T.detail, 0.4) + 0.03 * Math.sin(t * 3)), { size: 38, ...CHIP.gold });

    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: 0.1, type: "rise", dur: Math.max(0.4, T.n4 + 0.2) }, { t: T.n4, type: "pop" },
    { t: T.stand - 0.1, type: "swish" }, { t: T.stand + 0.3, type: "rise", dur: Math.max(0.4, T.n92 - T.stand) }, { t: T.n92 + 0.3, type: "ding" },
    { t: T.dbl - 0.05, type: "thud" }, { t: T.menu - 0.05, type: "pop" }, { t: T.chicken - 0.05, type: "pop" },
    { t: T.lines - 0.1, type: "whoosh", dur: 0.45 }, { t: T.two - 0.05, type: "pop" }, { t: T.two + 0.12, type: "pop" }, { t: T.staff - 0.1, type: "swish" }, { t: T.tablets, type: "beep" },
    { t: T.total - 0.1, type: "whoosh", dur: 0.45 }, { t: T.total + 0.25, type: "rise", dur: Math.max(0.4, T.n24 + 0.4 - T.total - 0.25) }, { t: T.n24 + 0.4, type: "ding" },
    { t: T.open - 0.1, type: "whoosh", dur: 0.45 }, { t: T.early - 0.05, type: "pop" }, { t: T.late - 0.05, type: "pop" }, { t: T.holidays - 0.05, type: "pop" },
    { t: T.detail - 0.08, type: "thud" }, { t: T.imp, type: "beep" },
    { t: T.reveal - 0.1, type: "whoosh", dur: 0.45 }, ...[0, 1, 2, 3, 4].map((i) => ({ t: litAt(i), type: "pop" })), { t: T.six, type: "ding" },
    { t: T.every - 0.1, type: "swish" }, { t: T.closed - 0.05, type: "thud" }, { t: T.sunday, type: "pop" }, { t: T.n52 - 0.05, type: "beep" }, { t: T.off, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
