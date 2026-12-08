// The Super Bowl halftime star gets no appearance fee (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// Figures (sources and arithmetic in script.json):
//   halftime show production, 2020 (reported)       about $13 million -> gold bar, 800 px tall
//   The Weeknd's own money, 2021 (his statement)     $7 million        -> green bar, 7 / 13 x 800 = 431 px
//   Usher's 2024 show audience                       about 129 million -> 129 small screens, one per million
//   Usher's rehearsal pay (Sports Illustrated)       about $1,800      -> first paycheck
//   Usher's pay for the show itself (the reveal)     $671              -> second paycheck, "$?" until the last word
// The $671 is never named before the last line. Performers are generic silhouettes; NFL, The Weeknd and Usher
// appear only as plain type. No logos.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BUCK_S = 0.3, FEET = 292;                   // Buck's feet are FEET * s below his centre
const FLOOR = 1340;
const SX = 540, SY = 1150;                        // stage: centre of the platform's top edge
const PX = 800 / 13e6;                            // bar scale: px per dollar ($13 million = 800 px)
const GOLD_X = 310, GREEN_X = 720, BARW = 320;
const GOLD_H = 13e6 * PX, GREEN_H = 7e6 * PX;     // 800 px, 431 px
const TURF = "#1D5A36";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    bowl: wt("hook", /Bowl/), half: wt("hook", /halftime/), star: wt("hook", /star/), no: wt("hook", /^no$/), appear: wt("hook", /appearance/), fee: wt("hook", /fee/),
    hB: B.how.start, nfl: wt("how", /NFL/), pays: wt("how", /pays/), prod: wt("how", /production/), star2: wt("how", /star/), union: wt("how", /union/), scale: wt("how", /scale/), min: wt("how", /minimum/),
    sB: B.stage.start, huge: wt("stage", /huge/), y2020: wt("stage", /2020/), show: wt("stage", /show/), cost: wt("stage", /cost/), m13: wt("stage", /\$13/),
    oB: B.own.start, some: wt("own", /Some/), own: wt("own", /^own/), money: wt("own", /money/), weeknd: wt("own", /Weeknd/), put: wt("own", /put/), m7: wt("own", /\$7/), y2021: wt("own", /2021/),
    wB: B.why.start, payoff: wt("why", /payoff/), aud: wt("why", /audience/), usher: wt("why", /Usher/), drew: wt("why", /drew/), n129: wt("why", /^129/), viewers: wt("why", /viewers/), record: wt("why", /record/),
    rB: B.rehearse.start, rehearsal: wt("rehearse", /rehearsal/), pay: wt("rehearse", /pay/), d1800: wt("rehearse", /1,800/),
    fin: B.reveal.start, show2: wt("reveal", /show/), itself: wt("reveal", /itself/), usher2: wt("reveal", /Usher/), got: wt("reveal", /got/), d671: wt("reveal", /671/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const big = (ctx, str, x, y, size, color, k = 1, a = 1) => { if (a <= 0 || k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: size * 0.16 }); ctx.restore(); };
  const appearAt = (t, t0) => clamp((t - t0 + 0.05) / 0.08);

  // ---------- props ----------
  /** A generic performer silhouette with a hand mic, feet at (x, y), height h. */
  function performer(ctx, x, y, h, t, { a = 1, color = C.ink, rim = C.paper, arm = 0 } = {}) {
    if (a <= 0) return;
    const s = h / 200;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const sway = Math.sin(t * 3) * 3;
    ctx.translate(sway, 0);
    ctx.fillStyle = color; ctx.strokeStyle = rim; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.lineCap = "round";
    // legs
    ctx.beginPath(); ctx.moveTo(-14, -92); ctx.lineTo(-26, 0); ctx.lineTo(-10, 0); ctx.lineTo(0, -70); ctx.lineTo(10, 0); ctx.lineTo(26, 0); ctx.lineTo(14, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
    // body
    ctx.beginPath(); ctx.moveTo(-30, -150); ctx.quadraticCurveTo(0, -162, 30, -150); ctx.lineTo(20, -88); ctx.lineTo(-20, -88); ctx.closePath(); ctx.fill(); ctx.stroke();
    // arms: left down, right raised with the mic (arm 0..1 raises it higher)
    ctx.lineWidth = 16; ctx.strokeStyle = rim; ctx.beginPath(); ctx.moveTo(-28, -146); ctx.lineTo(-40, -100); ctx.lineTo(-36, -76); ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    const hx = 30 + 10 * arm, hy = -150 - 22 - 40 * arm;
    ctx.lineWidth = 16; ctx.strokeStyle = rim; ctx.beginPath(); ctx.moveTo(28, -146); ctx.lineTo(42, -128 - 10 * arm); ctx.lineTo(hx - 14, hy + 4); ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    // mic
    ctx.save(); ctx.translate(hx - 14, hy + 4); ctx.rotate(-0.5); ctx.fillStyle = "#3A4A44"; ctx.fillRect(-4, -26, 8, 26); ctx.beginPath(); ctx.arc(0, -30, 9, 0, 7); ctx.fillStyle = "#9AA8A0"; ctx.fill(); ctx.restore();
    // head
    ctx.lineWidth = 4; ctx.strokeStyle = rim; ctx.beginPath(); ctx.arc(0, -180, 22, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /** The halftime stage: platform top centre (x, y), scale k. boom 0..1 = fireworks. */
  function stage(ctx, x, y, k, t, { a = 1, boom = 0, lights = 0.6, perfA = 1, arm = 0 } = {}) {
    if (a <= 0 || k <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
    // turf with yard lines, in perspective
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, "#2A7A49"); g.addColorStop(1, TURF);
    ctx.beginPath(); ctx.moveTo(-430, -10); ctx.lineTo(430, -10); ctx.lineTo(620, 230); ctx.lineTo(-620, 230); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.clip(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 5;
    for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 86, -10); ctx.lineTo(i * 124, 230); ctx.stroke(); }
    ctx.restore();
    // backdrop screen
    const sw = 560, sh = 250, sy = -sh - 190;
    ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * lights;
    const sg = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0);
    const ph = (t * 0.25) % 1; sg.addColorStop(0, "#5A1E1A"); sg.addColorStop(clamp(ph), "#C9832A"); sg.addColorStop(1, "#2A1410");
    rrect(ctx, -sw / 2, sy, sw, sh, 14); ctx.fillStyle = sg; ctx.fill(); ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; rrect(ctx, -sw / 2, sy, sw, sh, 14); ctx.stroke();
    // equalizer bars on the screen
    for (let i = 0; i < 14; i++) { const bh = 40 + 110 * Math.abs(Math.sin(t * 4 + i * 0.9)) * (0.4 + 0.6 * lights); ctx.fillStyle = "rgba(255,197,61,.55)"; ctx.fillRect(-sw / 2 + 30 + i * 37, sy + sh - 20 - bh, 22, bh); }
    // light towers and beams
    [-1, 1].forEach((side) => {
      const tx = side * 360;
      ctx.fillStyle = "#0B1B15"; ctx.fillRect(tx - 10, -470, 20, 470); ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 3; ctx.strokeRect(tx - 10, -470, 20, 470);
      rrect(ctx, tx - 50, -500, 100, 44, 10); ctx.fillStyle = "#0B1B15"; ctx.fill(); ctx.stroke();
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(tx - 28 + j * 28, -478, 11, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); }
      const ang = Math.PI / 2 - side * (0.45 + 0.25 * Math.sin(t * 1.3 + side));
      ctx.save(); ctx.translate(tx, -478); ctx.rotate(ang);
      const bg = ctx.createLinearGradient(0, 0, 520, 0); bg.addColorStop(0, `rgba(244,238,220,${0.35 * lights})`); bg.addColorStop(1, "rgba(244,238,220,0)");
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(520, -70); ctx.lineTo(520, 70); ctx.closePath(); ctx.fillStyle = bg; ctx.fill();
      ctx.restore();
    });
    // spotlight cone on the performer
    const cg = ctx.createLinearGradient(0, -520, 0, 0); cg.addColorStop(0, "rgba(255,240,200,0)"); cg.addColorStop(1, "rgba(255,240,200,.35)");
    ctx.beginPath(); ctx.moveTo(-30, -520); ctx.lineTo(30, -520); ctx.lineTo(120, 0); ctx.lineTo(-120, 0); ctx.closePath(); ctx.fillStyle = cg; ctx.fill();
    // platform
    ctx.beginPath(); ctx.moveTo(-320, 0); ctx.lineTo(320, 0); ctx.lineTo(380, 80); ctx.lineTo(-380, 80); ctx.closePath(); ctx.fillStyle = "#0E2A20"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "#16392C"; ctx.fillRect(-320, -8, 640, 10);
    for (let i = 0; i < 12; i++) { const lx = -345 + i * 63, on = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.7); ctx.beginPath(); ctx.arc(lx, 44, 9, 0, 7); ctx.fillStyle = on > 0.5 ? C.gold : "#6B5A2A"; ctx.fill(); }
    // performer
    performer(ctx, 0, -4, 210, t, { a: perfA, arm });
    // fireworks
    if (boom > 0) {
      [[-250, -560, 0], [230, -600, 0.15], [0, -680, 0.3]].forEach(([fx, fy, d]) => {
        const p = clamp((boom - d) / (1 - d)); if (p <= 0) return;
        const r = 30 + 130 * ease.easeCubicOut(p), al = 1 - p;
        for (let i = 0; i < 14; i++) {
          const an = (i / 14) * Math.PI * 2; ctx.strokeStyle = i % 2 ? C.gold : C.red; ctx.globalAlpha = a * al; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(fx + Math.cos(an) * r * 0.6, fy + Math.sin(an) * r * 0.6); ctx.lineTo(fx + Math.cos(an) * r, fy + Math.sin(an) * r); ctx.stroke();
        }
        ctx.globalAlpha = a;
      });
    }
    ctx.restore();
  }

  /** A small TV screen, centre (x, y), lit 0..1. */
  function screen(ctx, x, y, w, lit, t, i) {
    const h = w * 0.62;
    rrect(ctx, x - w / 2, y - h / 2, w, h, 6); ctx.fillStyle = "#0B1B15"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.stroke();
    if (lit > 0) {
      ctx.save(); ctx.globalAlpha *= lit;
      rrect(ctx, x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 4); ctx.fillStyle = "#2A7A49"; ctx.fill();
      ctx.fillStyle = `rgba(255,197,61,${0.6 + 0.4 * Math.sin(t * 5 + i)})`; ctx.beginPath(); ctx.arc(x, y, h * 0.18, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#0B1B15"; ctx.fillRect(x - 6, y + h / 2, 12, 6);
  }

  /** A paper paycheck, centre (x, y), size w x h. label on top, amount below (drawn by the caller). */
  function check(ctx, x, y, w, h, k, label, a = 1) {
    if (k <= 0 || a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // a guilloche band along the top and a signature line, no words
    ctx.fillStyle = "rgba(43,227,138,.35)"; rrect(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, 22, 8); ctx.fill();
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w / 2 - 230, h / 2 - 34); ctx.lineTo(w / 2 - 40, h / 2 - 34); ctx.stroke();
    text(ctx, label, 0, -h / 2 + 82, { font: FONT, size: 50, fill: C.ink });
    ctx.restore();
  }

  // ---------- 1-2: the stage, the fee struck out, the NFL pays for the production ----------
  const stageOut = (t) => tw(t, T.y2020 - 0.3, T.y2020 + 0.15, ease.easeCubicIn);
  function sceneStage(ctx, t) {
    const o = stageOut(t); if (o >= 1) return;
    const k = 0.95 + 0.05 * tw(t, 0, 1.2, ease.easeCubicOut) + 0.08 * tw(t, T.huge - 0.1, T.huge + 0.3, ease.easeBackOut) + 0.03 * bump(t, T.prod);
    const lights = 0.5 + 0.5 * tw(t, T.prod - 0.1, T.prod + 0.3);
    const boom = t < T.huge - 0.05 ? 0 : clamp((t - T.huge + 0.05) / 1.1);
    stage(ctx, SX, SY + 700 * o, k, t, { a: 1 - o, boom, lights, arm: bump(t, T.star, 0.8) + 0.6 * bump(t, T.fee, 0.8) });
  }
  function sceneFee(ctx, t) {
    // the appearance-fee card above the stage, struck out on "fee"; gone when the NFL comes in
    const out = tw(t, T.nfl - 0.25, T.nfl);
    const k = pop(t, T.appear - 0.08, 0.3) * (1 - out); if (k <= 0) return;
    const y = 560;
    ctx.save(); ctx.translate(540, y); ctx.scale(k * (1 + 0.06 * bump(t, T.fee)), k * (1 + 0.06 * bump(t, T.fee)));
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -330, -70, 660, 140, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "APPEARANCE FEE", 0, 4, { font: FONT, size: 62, fill: C.ink });
    const s = tw(t, T.fee - 0.02, T.fee + 0.2, ease.easeCubicOut);
    if (s > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 18; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-300, 8); ctx.lineTo(-300 + 600 * s, -6); ctx.stroke(); }
    ctx.restore();
  }
  function sceneHow(ctx, t) {
    // "NFL" block on "NFL", a gold arrow down into the stage on "production"; then "UNION SCALE", then "THE MINIMUM"
    const nk = pop(t, T.nfl - 0.08, 0.3) * (1 - tw(t, T.union - 0.2, T.union + 0.05));
    if (nk > 0) {
      ctx.save(); ctx.translate(540, 560); ctx.scale(nk, nk);
      rrect(ctx, -150, -70, 300, 140, 22); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, "NFL", 0, 4, { font: FONT, size: 92, fill: C.white });
      ctx.restore();
      const ar = tw(t, T.pays, T.prod + 0.15);
      if (ar > 0) {
        ctx.save(); ctx.globalAlpha = nk; ctx.strokeStyle = C.gold; ctx.lineWidth = 14; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -t * 120;
        ctx.beginPath(); ctx.moveTo(540, 640); ctx.lineTo(540, 640 + 60 * ar); ctx.stroke(); ctx.setLineDash([]);
        if (ar > 0.9) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(512, 700); ctx.lineTo(568, 700); ctx.lineTo(540, 734); ctx.closePath(); ctx.fill(); }
        ctx.restore();
      }
    }
    const uk = pop(t, T.union - 0.08, 0.3) * (1 - tw(t, T.sB - 0.2, T.sB + 0.1));
    if (uk > 0) {
      const minK = tw(t, T.min - 0.05, T.min + 0.1);
      const drop = 30 * tw(t, T.min - 0.05, T.min + 0.25, ease.easeBounceOut);
      const sz = 70 * (1 + 0.06 * bump(t, T.scale));
      ctx.save(); ctx.globalAlpha = 1 - minK; chip(ctx, "UNION SCALE", 540, 570, uk, { size: sz, ...CHIP.paper }); ctx.restore();
      if (minK > 0) { ctx.save(); ctx.globalAlpha = minK; chip(ctx, "THE MINIMUM", 540, 570 + drop, uk * (1 + 0.08 * bump(t, T.min)), { size: 70, ...CHIP.red }); ctx.restore(); }
    }
  }

  // ---------- 3-4: the production bar, then The Weeknd's own money, to scale ----------
  const barsOut = (t) => tw(t, T.wB - 0.2, T.wB + 0.25, ease.easeCubicIn);
  function bar(ctx, x, h, k, color, glow) {
    if (k <= 0) return;
    const hh = h * k;
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 30 * glow;
    rrect(ctx, x - BARW / 2, FLOOR - hh, BARW, hh, 16); ctx.fillStyle = color; ctx.fill(); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; rrect(ctx, x - BARW / 2, FLOOR - hh, BARW, hh, 16); ctx.stroke();
  }
  function sceneBars(ctx, t) {
    if (t < T.y2020 - 0.2) return;
    const o = barsOut(t); if (o >= 1) return;
    ctx.save(); ctx.translate(0, 900 * o);
    // floor line
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(110, FLOOR, 860, 6);
    // gold: the production, 2020
    const gk = tw(t, T.cost - 0.15, T.m13 + 0.2, ease.easeCubicOut);
    bar(ctx, GOLD_X, GOLD_H, gk, C.gold, 1 + bump(t, T.m13, 0.6));
    if (gk > 0) { const ia = clamp(gk * 3); text(ctx, "2020", GOLD_X, FLOOR - 70, { font: FONT, size: 64, fill: C.ink, alpha: ia }); text(ctx, "SHOW", GOLD_X, FLOOR - 140, { font: FONT, size: 64, fill: C.ink, alpha: ia }); }
    const lk = pop(t, T.m13 - 0.05, 0.3);
    big(ctx, "$13 MILLION", GOLD_X, FLOOR - GOLD_H - 56, 64, C.gold, (0.6 + 0.4 * lk) * (1 + 0.06 * bump(t, T.m13, 0.5)), appearAt(t, T.m13));
    // the performer on the floor, then the green bar of his own money
    const pa = pop(t, T.some - 0.1, 0.3) * (1 - tw(t, T.put - 0.05, T.put + 0.25));
    if (pa > 0) performer(ctx, GREEN_X, FLOOR, 230 * pa, t, { color: C.ink, rim: C.green, arm: 0.5 + 0.5 * bump(t, T.own, 0.7) });
    const ck = pop(t, T.weeknd - 0.08, 0.3);
    const rk = tw(t, T.put - 0.05, T.m7 + 0.2, ease.easeCubicOut);
    bar(ctx, GREEN_X, GREEN_H, rk, C.green, 1 + bump(t, T.m7, 0.6));
    if (ck > 0) {
      // the name: a chip over the performer, then inside the bar once it has risen
      const inBar = tw(t, T.m7 - 0.1, T.m7 + 0.2);
      const y = lerp(FLOOR - 300, FLOOR - GREEN_H / 2, inBar);
      if (inBar < 1) chip(ctx, "THE WEEKND", GREEN_X, y, ck * (1 - inBar), { size: 46, ...CHIP.green });
      if (inBar > 0) { text(ctx, "THE", GREEN_X, y - 34, { font: FONT, size: 60, fill: C.ink, alpha: inBar }); text(ctx, "WEEKND", GREEN_X, y + 34, { font: FONT, size: 60, fill: C.ink, alpha: inBar }); }
    }
    const mk = pop(t, T.m7 - 0.05, 0.3);
    big(ctx, "$7 MILLION", GREEN_X, FLOOR - GREEN_H - 56, 64, C.green, (0.6 + 0.4 * mk) * (1 + 0.06 * bump(t, T.m7, 0.5)), appearAt(t, T.m7));
    ctx.restore();
  }

  // ---------- 5: the audience, one screen a million ----------
  const GC = 12, GN = 129, GSX = 76, GSY = 58, GX0 = 540 - (GC - 1) * GSX / 2, GY0 = 690;
  const gridOut = (t) => tw(t, T.rB - 0.2, T.rB + 0.2, ease.easeCubicIn);
  function sceneAudience(ctx, t) {
    if (t < T.wB - 0.1) return;
    const o = gridOut(t); if (o >= 1) return;
    const inK = tw(t, T.wB - 0.1, T.wB + 0.3);
    ctx.save(); ctx.globalAlpha = 1 - o; ctx.translate(0, -700 * o + 300 * (1 - inK));
    const flash = tw(t, T.record - 0.1, T.record + 0.3);
    for (let i = 0; i < GN; i++) {
      const r = Math.floor(i / GC), c = i % GC;
      const ti = lerp(T.aud - 0.1, T.viewers, ((i * 53) % GN) / GN);
      const lit = clamp((t - ti) / 0.15);
      const x = GX0 + c * GSX, y = GY0 + r * GSY - 8 * bump(t, T.record, 0.6) * Math.sin(i);
      ctx.save(); if (flash > 0 && ((i * 17) % 10) / 10 < flash) { ctx.shadowColor = C.gold; ctx.shadowBlur = 14; }
      screen(ctx, x, y, 60, lit * inK, t, i); ctx.restore();
    }
    const n = pop(t, T.n129 - 0.05, 0.3);
    big(ctx, "129 MILLION", 540, 560, 96, C.gold, (0.6 + 0.4 * n) * (1 + 0.05 * bump(t, T.viewers)), appearAt(t, T.n129));
    const rc = pop(t, T.record - 0.08, 0.3);
    chip(ctx, "A RECORD", 540, GY0 + 11 * GSY + 30, rc, { size: 50, ...CHIP.gold });
    ctx.restore();
  }

  // ---------- 6-7: the two paychecks ----------
  const C1Y = 690, C2Y = 1110, CW = 860, CH = 330;
  function sceneChecks(ctx, t) {
    if (t < T.rB - 0.2) return;
    const s1 = tw(t, T.rB - 0.2, T.rB + 0.35, ease.easeBackOut);
    const x1 = lerp(-600, 540, s1);
    const dim = 1 - 0.25 * tw(t, T.fin - 0.1, T.fin + 0.3);
    ctx.save(); ctx.globalAlpha = dim;
    check(ctx, x1, C1Y, CW, CH, 1 + 0.04 * bump(t, T.rehearsal), "REHEARSAL PAY");
    const a = pop(t, T.d1800 - 0.05, 0.3);
    big(ctx, "$1,800", x1, C1Y + 50, 140, C.green, (0.6 + 0.4 * a) * (1 + 0.06 * bump(t, T.d1800, 0.5)), appearAt(t, T.d1800));
    ctx.restore();
    if (t < T.fin - 0.2) return;
    const s2 = tw(t, T.fin - 0.2, T.fin + 0.35, ease.easeBackOut);
    const x2 = lerp(1680, 540, s2);
    check(ctx, x2, C2Y, CW, CH, 1 + 0.04 * bump(t, T.show2) + 0.05 * bump(t, T.d671, 0.5), "THE SHOW");
    // "$?" until the last word, then $671
    const q = 1 - appearAt(t, T.d671);
    big(ctx, "$?", x2, C2Y + 50, 140, C.gold, 1 + 0.06 * Math.sin(t * 6), q);
    const r = pop(t, T.d671 - 0.05, 0.25);
    big(ctx, "$671", x2, C2Y + 50, 150, C.gold, (0.6 + 0.4 * r) * (1 + 0.08 * bump(t, T.d671, 0.6)), appearAt(t, T.d671));
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    const s = BUCK_S; let x, y, run = false, look = [0.6, -0.3], flip = false, tilt = -0.1, streaks = false;
    const stand = (floor) => floor - FEET * s;
    if (t < T.hB) { // on the field at the left of the stage, looking at the star; jumps on "fee"
      const k = tw(t, 0, 0.6, ease.easeCubicOut);
      x = lerp(-120, 120, k); y = stand(1330) - 60 * bump(t, T.no, 0.45) - 80 * bump(t, T.fee, 0.5); run = k < 1; look = t < T.appear ? [0.9, -0.4] : [0.6, -0.9];
    } else if (t < T.sB) { // runs with the NFL's money to the stage
      const k = tw(t, T.pays, T.prod + 0.2);
      x = lerp(120, 270, k); y = stand(1330); run = k > 0 && k < 1; streaks = run; look = t < T.union ? [0.6, -0.8] : [0.9, -0.5];
      y -= 40 * bump(t, T.min, 0.45);
    } else if (t < T.wB) { // to the right lane while the bars rise
      const k = tw(t, T.huge - 0.1, T.huge + 0.6);
      x = lerp(270, 985, k); y = stand(FLOOR) - 60 * bump(t, T.huge, 0.45) * (1 - k) - 50 * bump(t, T.m13, 0.45) - 50 * bump(t, T.m7, 0.45);
      run = k > 0 && k < 1; streaks = run; flip = false; look = t < T.y2020 ? [0.9, 0] : [-0.8, -0.7];
    } else if (t < T.rB) { // under the screens, looking up at the audience
      const k = tw(t, T.wB - 0.1, T.wB + 0.5);
      x = lerp(985, 940, k); y = stand(FLOOR) - 40 * bump(t, T.n129, 0.45) - 40 * bump(t, T.record, 0.45); run = k > 0 && k < 1; flip = true; look = [-0.5, -0.9];
    } else { // sits on the top edge of the first paycheck, then hops down to the second
      const top1 = C1Y - CH / 2, top2 = C2Y - CH / 2;
      const k1 = tw(t, T.rB + 0.1, T.rB + 0.6, ease.easeCubicOut);
      x = lerp(940, 880, k1); y = lerp(stand(FLOOR), stand(top1), k1) - 160 * Math.sin(k1 * Math.PI);
      run = k1 > 0 && k1 < 1; flip = true; look = [-0.8, 0.5];
      y -= 40 * bump(t, T.d1800, 0.45);
      if (t > T.fin) {
        const k2 = tw(t, T.show2 - 0.1, T.show2 + 0.4, ease.easeCubicOut);
        x = lerp(880, 890, k2); y = lerp(stand(top1), stand(top2), k2) - 120 * Math.sin(k2 * Math.PI);
        run = k2 > 0 && k2 < 1; look = t < T.d671 ? [-0.8, 0.7] : [-0.6, 0.9];
        y -= 90 * bump(t, T.d671, 0.5); tilt = t > T.d671 ? -0.1 - 0.25 * bump(t, T.d671, 0.6) : -0.1;
      }
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, tilt, streaks });
  }

  function draw(ctx, t) {
    const shake = 0.9 * bump(t, T.fee, 0.35) + 0.6 * bump(t, T.nfl, 0.3) + 0.7 * bump(t, T.min, 0.35) + 1.0 * bump(t, T.huge, 0.4) + bump(t, T.m13, 0.35) + 0.8 * bump(t, T.m7, 0.35) + bump(t, T.n129, 0.35) + 0.8 * bump(t, T.d1800, 0.35) + 1.3 * bump(t, T.d671, 0.45);
    const sx = Math.sin(t * 90) * 9 * shake, sy = Math.cos(t * 70) * 7 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.2, ease.easeCubicOut))
      + 0.04 * (bump(t, T.half) + bump(t, T.fee) + bump(t, T.nfl) + bump(t, T.prod) + bump(t, T.scale) + bump(t, T.min) + bump(t, T.huge) + bump(t, T.m13) + bump(t, T.own) + bump(t, T.m7) + bump(t, T.aud) + bump(t, T.n129) + bump(t, T.record) + bump(t, T.d1800) + bump(t, T.itself) + bump(t, T.d671, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "THE SUPER BOWL HALFTIME STAR", "GETS NO APPEARANCE FEE", 1, { k2: 1 + 0.06 * (bump(t, T.no) + bump(t, T.fee)), size: 92, y: 236 });
    sceneStage(ctx, t); sceneFee(ctx, t); sceneHow(ctx, t); sceneBars(ctx, t); sceneAudience(ctx, t); sceneChecks(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.appear - 0.08, type: "pop" }, { t: T.fee - 0.02, type: "swish" }, { t: T.fee + 0.05, type: "thud" },
    { t: T.nfl - 0.08, type: "pop" }, { t: T.pays, type: "whoosh", dur: 0.5 }, { t: T.union - 0.08, type: "pop" }, { t: T.min - 0.05, type: "thud" },
    { t: T.huge - 0.05, type: "rise", dur: 0.6 }, { t: T.y2020 - 0.3, type: "whoosh", dur: 0.5 }, { t: T.cost - 0.15, type: "rise", dur: Math.max(0.5, T.m13 - T.cost + 0.2) }, { t: T.m13 - 0.05, type: "thud" },
    { t: T.some - 0.1, type: "pop" }, { t: T.weeknd - 0.08, type: "pop" }, { t: T.put - 0.05, type: "rise", dur: Math.max(0.5, T.m7 - T.put + 0.2) }, { t: T.m7 - 0.05, type: "thud" },
    { t: T.wB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.aud - 0.1, type: "rise", dur: Math.max(0.6, T.viewers - T.aud) }, { t: T.n129 - 0.05, type: "thud" }, { t: T.record - 0.08, type: "pop" },
    { t: T.rB - 0.2, type: "swish" }, { t: T.d1800 - 0.05, type: "pop" },
    { t: T.fin - 0.2, type: "swish" }, { t: T.show2 - 0.1, type: "whoosh", dur: 0.4 }, { t: T.d671 - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, props: { stage } };
};
