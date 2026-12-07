// A Super Bowl ad costs $8 million for 30 seconds (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// Figures (sources and arithmetic in script.json):
//   one 30-second ad, Super Bowl LX (Feb 2026, NBC)   about $8 million  -> a gold bar of 30 one-second cells
//   some brands                                        $10 million or more -> a tag
//   US viewers                                         over 100 million  -> a crowd of 100 heads, one per million
//   one second                                         $8,000,000 / 30 = $266,667 ("about $267,000") -> one cell, pulled out and blown up
//   average new car                                    about $50,000 -> 50,000 / 266,667 = 0.1875 s -> 169 px of the 900 px one-second track
//   typical home (NAR median, Oct 2026)                $416,700 -> 416,700 / 266,667 = 1.563 s -> 625 px on the seconds ruler (400 px a second)
// The home's price is never shown or said: with $267,000 a second it would give the answer away.
// The reveal (a second and a half) is a "?" under the ruler until the last word.
// NBC, the car, the house and the TV are generic drawings with plain type: no logos.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const BUCK_S = 0.3, FEET = 292;                    // Buck's feet are FEET * s below his centre
const FLOOR = 1330;
const BX0 = 90, BW = 900;                          // the 30-second bar / one-second track / ruler: x from 90, 900 px wide
const CELLS = 30, GAP = 6;
const PER_SEC = 8000000 / 30;                      // $266,667
const CAR_S = 50000 / PER_SEC;                     // 0.1875 s
const HOME_S = 416700 / PER_SEC;                   // 1.563 s
const RPX = 400;                                   // ruler: px a second (0 to 2.25 s across 900 px)
const ASPHALT = "#16261F";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    bowl: wt("hook", /Bowl/), costs: wt("hook", /costs/), m8: wt("hook", /\$8/), n30: wt("hook", /^30/), secs: wt("hook", /seconds/),
    aB: B.airtime.start, air: wt("airtime", /airtime/), feb: wt("airtime", /February/), nbc: wt("airtime", /NBC/), some: wt("airtime", /Some/), m10: wt("airtime", /\$10/),
    yB: B.why.start, over: wt("why", /over/), n100: wt("why", /^100/), amer: wt("why", /Americans/), watching: wt("why", /watching/), same: wt("why", /same/),
    sB: B.second.start, split: wt("second", /Split/), every: wt("second", /every/), sec: wt("second", /second/), screen: wt("second", /screen/), n267: wt("second", /267/),
    cB: B.car.start, car: wt("car", /car/), n50: wt("car", /50,000/), gone: wt("car", /gone/), fifth: wt("car", /fifth/), blinkA: wt("car", /about/, 1), blink: wt("car", /blink/),
    hB: B.home.start, typical: wt("home", /typical/), home: wt("home", /home/),
    fin: B.reveal.start, burns: wt("reveal", /burns/), one: wt("reveal", /^one/), sec2: wt("reveal", /second/), half: wt("reveal", /half/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const big = (ctx, str, x, y, size, color, k = 1, a = 1) => { if (a <= 0 || k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: size * 0.16 }); ctx.restore(); };

  // ---------- props ----------
  /** A generic flat-screen TV, centre (x, y), screen width w (16:9). ad = 0..1 cross-fade from the game to an ad slot. */
  function tv(ctx, x, y, w, ad, t, a = 1) {
    if (a <= 0) return;
    const h = w * 9 / 16, bz = w * 0.035;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    // stand
    ctx.fillStyle = "#0B1B15"; rrect(ctx, -w * 0.05, h / 2, w * 0.1, w * 0.06, 4); ctx.fill(); rrect(ctx, -w * 0.18, h / 2 + w * 0.055, w * 0.36, w * 0.025, 6); ctx.fill();
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rrect(ctx, -w / 2 - bz, -h / 2 - bz, w + 2 * bz, h + 2 * bz, bz * 1.2); ctx.fillStyle = "#0B1B15"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.stroke();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, bz * 0.5); ctx.clip();
    // the game: a field seen from above, stripes drifting
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#2E8B4E"); g.addColorStop(1, "#1F6B3A");
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
    const sp = w / 10, off = (t * 40) % (sp * 2);
    for (let i = -2; i < 13; i++) { const sx = -w / 2 + i * sp - off; if (i % 2 === 0) { ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(sx, -h / 2, sp, h); } ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(sx - 2, -h / 2, 4, h); }
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(-w / 2, -h / 2 + h * 0.08, w, 4); ctx.fillRect(-w / 2, h / 2 - h * 0.08 - 4, w, 4);
    // a ball in flight
    const bx = -w * 0.3 + ((t * 0.35) % 1) * w * 0.6, by = -h * 0.1 - Math.sin(((t * 0.35) % 1) * Math.PI) * h * 0.25;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(t * 5); ctx.beginPath(); ctx.ellipse(0, 0, w * 0.035, w * 0.022, 0, 0, 7); ctx.fillStyle = "#7A4A2A"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#FFF"; ctx.stroke(); ctx.restore();
    // the ad slot
    if (ad > 0) {
      ctx.globalAlpha *= ad;
      const ag = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.7); ag.addColorStop(0, "#2A2410"); ag.addColorStop(1, "#0A0A06");
      ctx.fillStyle = ag; ctx.fillRect(-w / 2, -h / 2, w, h);
      // light rays
      ctx.save(); ctx.rotate(t * 0.3);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, -w * 0.08); ctx.lineTo(w, w * 0.08); ctx.closePath(); ctx.fillStyle = "rgba(255,197,61,.07)"; ctx.fill(); }
      ctx.restore();
      text(ctx, "AD", 0, -h * 0.04, { font: FONT, size: h * 0.42, fill: C.gold, stroke: C.ink, sw: h * 0.04 });
      // the 30-second progress line on the screen
      const p = ((t - T.air) % 30) / 30;
      ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-w * 0.4, h * 0.34, w * 0.8, h * 0.035);
      ctx.fillStyle = C.gold; ctx.fillRect(-w * 0.4, h * 0.34, w * 0.8 * clamp(p * 6), h * 0.035);
    }
    ctx.restore();
    // screen glare
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, bz * 0.5); ctx.clip();
    ctx.globalAlpha *= 0.08; ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w * 0.05, -h / 2); ctx.lineTo(-w * 0.35, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  /** A simple viewer: head and shoulders. */
  function viewer(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, -12, 11, 0, 7); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 14, 19, 13, 0, Math.PI, 0); ctx.fill();
    ctx.restore();
  }

  /** A generic car in side view, w px long (true scale on the track). */
  function car(ctx, x, y, w, a = 1, streak = 0, t = 0) {
    if (a <= 0) return;
    const h = w * 0.32;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    if (streak > 0) { ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.globalAlpha *= 0.7; [[-0.2, 1.4], [0.05, 2.2], [0.25, 1.1]].forEach(([dy, len]) => { ctx.beginPath(); ctx.moveTo(-w * 0.6, dy * h); ctx.lineTo(-w * 0.6 - w * len * streak, dy * h); ctx.stroke(); }); ctx.globalAlpha /= 0.7; }
    ctx.lineJoin = "round";
    // body
    ctx.beginPath();
    ctx.moveTo(-w / 2, h * 0.25); ctx.lineTo(-w / 2, -h * 0.05); ctx.quadraticCurveTo(-w * 0.46, -h * 0.22, -w * 0.3, -h * 0.25);
    ctx.lineTo(-w * 0.18, -h * 0.62); ctx.lineTo(w * 0.2, -h * 0.62); ctx.lineTo(w * 0.34, -h * 0.25);
    ctx.quadraticCurveTo(w * 0.5, -h * 0.2, w / 2, h * 0.02); ctx.lineTo(w / 2, h * 0.25); ctx.closePath();
    ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = Math.max(3, w * 0.025); ctx.strokeStyle = C.ink; ctx.stroke();
    // windows
    ctx.beginPath(); ctx.moveTo(-w * 0.15, -h * 0.52); ctx.lineTo(-w * 0.02, -h * 0.52); ctx.lineTo(-w * 0.02, -h * 0.27); ctx.lineTo(-w * 0.25, -h * 0.27); ctx.closePath(); ctx.fillStyle = "#BFE3F2"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.03, -h * 0.52); ctx.lineTo(w * 0.17, -h * 0.52); ctx.lineTo(w * 0.27, -h * 0.27); ctx.lineTo(w * 0.03, -h * 0.27); ctx.closePath(); ctx.fill();
    // wheels
    [-0.3, 0.3].forEach((fx) => {
      ctx.beginPath(); ctx.arc(w * fx, h * 0.27, h * 0.24, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      ctx.beginPath(); ctx.arc(w * fx, h * 0.27, h * 0.1, 0, 7); ctx.fillStyle = "#9AA8A0"; ctx.fill();
      ctx.save(); ctx.translate(w * fx, h * 0.27); ctx.rotate(t * 30); ctx.fillStyle = C.ink; ctx.fillRect(-1.5, -h * 0.1, 3, h * 0.2); ctx.restore();
    });
    ctx.restore();
  }

  /** A generic house, centre-bottom at (x, y), width w. glow 0..1. */
  function house(ctx, x, y, w, k = 1, glow = 0) {
    if (k <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (glow > 0) { ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 90 * glow; ctx.fillStyle = `rgba(255,197,61,${0.35 * glow})`; ctx.fillRect(-w / 2, -h, w, h); ctx.restore(); }
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    ctx.fillStyle = C.paper; ctx.fillRect(-w * 0.42, -h, w * 0.84, h); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.strokeRect(-w * 0.42, -h, w * 0.84, h);
    // roof
    ctx.beginPath(); ctx.moveTo(-w / 2 - 10, -h + 6); ctx.lineTo(0, -h - w * 0.36); ctx.lineTo(w / 2 + 10, -h + 6); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    // chimney
    ctx.fillStyle = C.red; ctx.fillRect(w * 0.2, -h - w * 0.3, w * 0.08, w * 0.16); ctx.strokeRect(w * 0.2, -h - w * 0.3, w * 0.08, w * 0.16);
    // door and windows
    rrect(ctx, -w * 0.08, -h * 0.5, w * 0.16, h * 0.5, 8); ctx.fillStyle = "#1E6B45"; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.04, -h * 0.25, 5, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
    [[-0.28, -0.72], [0.18, -0.72]].forEach(([fx, fy]) => { ctx.fillStyle = "#BFE3F2"; ctx.fillRect(w * fx, h * fy, w * 0.14, w * 0.14); ctx.strokeRect(w * fx, h * fy, w * 0.14, w * 0.14); ctx.beginPath(); ctx.moveTo(w * (fx + 0.07), h * fy); ctx.lineTo(w * (fx + 0.07), h * fy + w * 0.14); ctx.moveTo(w * fx, h * fy + w * 0.07); ctx.lineTo(w * (fx + 0.14), h * fy + w * 0.07); ctx.lineWidth = 4; ctx.stroke(); ctx.lineWidth = 8; });
    ctx.restore();
  }

  /** An eye that blinks: close 0..1. */
  function eye(ctx, x, y, s, close, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    const o = 1 - close;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(0, -120 * o, 110, 0); ctx.quadraticCurveTo(0, 120 * o, -110, 0); ctx.closePath();
    ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    if (o > 0.15) { ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = "#1E6B45"; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(10, -12, 8, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
    // lashes
    ctx.lineWidth = 10; ctx.lineCap = "round";
    [-60, -20, 20, 60].forEach((lx) => { const ly = -Math.sqrt(Math.max(0, 1 - (lx / 110) ** 2)) * 60 * o - (close > 0.5 ? -6 : 6); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx * 1.15, ly - 26); ctx.stroke(); });
    ctx.restore();
  }

  // ---------- 1-2: the TV and the 30 one-second cells ----------
  const tvOut = (t) => tw(t, T.sB - 0.25, T.sB + 0.25, ease.easeCubicIn);
  const shrink = (t) => tw(t, T.yB - 0.15, T.yB + 0.45);                 // TV moves up and shrinks for the crowd
  const cellsLit = (t) => CELLS * tw(t, T.costs, T.secs + 0.2, ease.easeLinear);
  function sceneTV(ctx, t) {
    const o = tvOut(t); if (o >= 1) return;
    const s = shrink(t);
    const x = 540, y = lerp(700, 585, s) - 900 * o, w = lerp(800, 520, s);
    const ad = tw(t, T.air - 0.1, T.air + 0.25);
    ctx.save(); const k = 1 + 0.05 * bump(t, T.bowl) + 0.04 * bump(t, T.air); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y);
    tv(ctx, x, y, w, ad, t);
    ctx.restore();
  }
  function cellBar(ctx, t, y, h, lit, { a = 1, split = 0, label = 0, lift = -1, liftK = 0 } = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const gap = GAP * split, cw = (BW - gap * (CELLS - 1)) / CELLS;
    for (let i = 0; i < CELLS; i++) {
      if (i === lift && liftK > 0) continue;
      const cx = BX0 + i * (cw + gap), on = clamp(lit - i);
      const yy = y + (split > 0 ? Math.sin(i * 1.7 + t * 3) * 4 * split : 0);
      rrect(ctx, cx, yy, cw + (split < 1 ? (1 - split) * 1 : 0), h, split > 0.3 ? 6 : 2);
      ctx.fillStyle = on > 0 ? C.gold : "rgba(255,255,255,.12)"; ctx.globalAlpha = a * (on > 0 ? 0.35 + 0.65 * on : 1); ctx.fill();
      ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    }
    ctx.restore();
    if (label > 0) text(ctx, "$8 MILLION", 540, y + h / 2 + 3, { font: FONT, size: h * 0.55, fill: C.ink, alpha: a * label });
  }
  function sceneHookBar(ctx, t) {
    const a = 1 - tw(t, T.yB - 0.2, T.yB + 0.15); if (a <= 0) return;
    const y = 1090 + 600 * (1 - a);
    cellBar(ctx, t, y, 80, cellsLit(t) + (t > T.n30 ? 0 : 0), { a });
    // "30 SECONDS" counter under the bar: the cells are the seconds
    // tags: February 2026 on NBC, then $10 million+
    const c1 = pop(t, T.feb - 0.05, 0.3) * (1 - tw(t, T.some - 0.15, T.some + 0.1));
    chip(ctx, "FEBRUARY 2026 · NBC", 540, 1232, c1 * a, { size: 50, ...CHIP.paper });
    const c2 = pop(t, T.m10 - 0.05, 0.3);
    if (c2 > 0) { ctx.save(); ctx.globalAlpha = a; big(ctx, "$10 MILLION+", 540, 1236, 86, C.gold, (0.6 + 0.4 * c2) * (1 + 0.06 * bump(t, T.m10, 0.5)), clamp((t - T.m10 + 0.05) / 0.08)); ctx.restore(); }
  }

  // ---------- 3: the crowd, one head a million ----------
  const GC = 10, GSX = 60, GSY = 46, GX0 = 540 - (GC - 1) * GSX / 2 + 20, GY0 = 915;
  function sceneCrowd(ctx, t) {
    if (t < T.yB - 0.1) return;
    const out = tw(t, T.sB - 0.2, T.sB + 0.2); if (out >= 1) return;
    const flash = tw(t, T.same - 0.1, T.same + 0.2);
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / GC), c = i % GC;
      const ti = lerp(T.over - 0.1, T.amer, ((i * 37) % 100) / 100), k = pop(t, ti, 0.25);
      if (k <= 0) continue;
      const x = GX0 + c * GSX + (r % 2 ? GSX / 4 : -GSX / 4), y = GY0 + r * GSY + 600 * out * (1 + (i % 7) / 10);
      const col = flash > 0 && ((i * 13) % 10) / 10 < flash ? C.gold : C.paper;
      viewer(ctx, x, y - (t > T.watching ? 4 * Math.abs(Math.sin(t * 6 + i)) * bump(t, T.same, 1.2) : 0), 0.95 * k, col);
    }
    const n = pop(t, T.n100 - 0.05, 0.3);
    big(ctx, "100 MILLION+", 540, 845 - 600 * out, 84, C.gold, (0.6 + 0.4 * n) * (1 + 0.05 * bump(t, T.amer)), clamp((t - T.n100 + 0.05) / 0.08) * (1 - out));
  }

  // ---------- 4: split into 30 seconds, one second pulled out ----------
  const LIFT = 14;
  const bigIn = (t) => tw(t, T.every - 0.05, T.sec + 0.35, ease.easeCubicInOut);   // the one cell becomes the big one-second block
  const BIGY = 1000, BIGH = 200;
  const toTrack = (t) => tw(t, T.cB - 0.15, T.cB + 0.35);                           // the block turns into a road
  const trackOut = (t) => tw(t, T.hB - 0.2, T.hB + 0.2);
  function sceneSecond(ctx, t) {
    if (t < T.sB - 0.25 || trackOut(t) >= 1) return;
    const inA = tw(t, T.sB - 0.25, T.sB + 0.15), barOut = tw(t, T.cB - 0.3, T.cB + 0.05);
    const split = tw(t, T.split - 0.05, T.split + 0.3, ease.easeBackOut);
    const bk = bigIn(t);
    // the 30 cells, high up
    if (barOut < 1) {
      ctx.save(); ctx.translate(0, -300 * (1 - inA) - 600 * barOut);
      cellBar(ctx, t, 640, 100, CELLS, { a: inA * (1 - barOut), split, label: 1 - split, lift: LIFT, liftK: bk > 0 ? 1 : 0 });
      ctx.restore();
    }
    // the lifted cell, flying down and growing to the full width
    const cw0 = (BW - GAP * (CELLS - 1)) / CELLS, x0 = BX0 + LIFT * (cw0 + GAP);
    if (bk > 0) {
      const tr = toTrack(t), o = trackOut(t);
      const x = lerp(x0, BX0, bk), w = lerp(cw0, BW, bk), y = lerp(640, BIGY - BIGH / 2, bk) - 40 * bump(t, T.n267, 0.4) * (1 - tr), h = lerp(100, BIGH, bk);
      ctx.save(); ctx.globalAlpha = 1 - o;
      ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * (1 - tr);
      rrect(ctx, x, y, w, h, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      if (tr > 0) { ctx.globalAlpha = (1 - o) * tr; rrect(ctx, x + 8, y + 8, w - 16, h - 16, 10); ctx.fillStyle = ASPHALT; ctx.fill();
        ctx.setLineDash([40, 30]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 24, y + h / 2); ctx.lineTo(x + w - 24, y + h / 2); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore();
      // the price of one second, centred on the block
      const p = pop(t, T.n267 - 0.05, 0.3), la = clamp((t - T.n267 + 0.05) / 0.08) * (1 - tw(t, T.cB - 0.2, T.cB + 0.1));
      if (la > 0) text(ctx, "$267,000", 540 + 0, y + h / 2 + 4, { font: FONT, size: 118 * (0.7 + 0.3 * p), fill: C.ink, alpha: la });
      // "1 SECOND" under the block
      chip(ctx, "1 SECOND", 540, BIGY + BIGH / 2 + 80, pop(t, T.sec - 0.05, 0.3) * (1 - o), { size: 52, ...CHIP.gold });
    }
  }

  // ---------- 5: the car crosses its slice of the second ----------
  const CARW = BW * CAR_S;   // 169 px
  function sceneCar(ctx, t) {
    if (t < T.cB || trackOut(t) >= 1) return;
    const o = trackOut(t);
    const appear = pop(t, T.car - 0.1, 0.35);
    const go = tw(t, T.gone - 0.05, T.gone + 0.3, ease.easeCubicIn);
    const cx = BX0 + 8 + CARW / 2 + go * (BW + 260), cy = BIGY + 18;
    // the car's slice of the second stays lit after it has gone
    const slice = tw(t, T.gone, T.gone + 0.2) * (1 - o);
    if (slice > 0) {
      const pulse = 1 + 0.5 * bump(t, T.fifth, 0.5);
      ctx.save(); ctx.globalAlpha = slice * 0.85; rrect(ctx, BX0 + 8, BIGY - BIGH / 2 + 8, CARW, BIGH - 16, 10); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 30 * pulse; ctx.fill(); ctx.restore();
      text(ctx, "1/5", BX0 + 8 + CARW / 2, BIGY + 4, { font: FONT, size: 64 * (0.85 + 0.15 * pulse), fill: C.ink, alpha: slice * clamp((t - T.fifth + 0.05) / 0.1) });
    }
    if (go < 1) car(ctx, cx, cy, CARW * 1.0 * (0.6 + 0.4 * appear), 1 - o, tw(t, T.gone - 0.05, T.gone + 0.1), t);
    // its price over it (generic car, average new-car price)
    const lp = pop(t, T.n50 - 0.05, 0.3) * (1 - tw(t, T.gone, T.gone + 0.2));
    big(ctx, "$50,000", 250, BIGY - BIGH / 2 - 70, 72, C.white, lp, lp > 0 ? 1 : 0);
    // a blink: the eye opens on "about", blinks on "blink"
    const ek = pop(t, T.blinkA - 0.1, 0.3) * (1 - o);
    const cl = t < T.blink ? 0 : Math.sin(clamp((t - T.blink) / 0.25) * Math.PI);
    eye(ctx, 540, 680, 1.05 * ek, cl, ek > 0 ? 1 : 0);
  }

  // ---------- 6-7: the home and the seconds ruler ----------
  const RY = 1160;               // ruler line
  const fill = (t) => {          // seconds of ad money spent on the ruler: 1.0 on "second", 1.563 on "half"
    if (t < T.burns) return 0;
    if (t < T.sec2) return 1.0 * tw(t, T.burns, T.sec2, ease.easeQuadIn);
    return lerp(1.0, HOME_S, tw(t, T.sec2, T.half, ease.easeLinear));
  };
  function sceneHome(ctx, t) {
    if (t < T.hB - 0.2) return;
    const inA = tw(t, T.hB - 0.2, T.hB + 0.3);
    // ruler
    ctx.save(); ctx.globalAlpha = inA;
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(BX0, RY, BW, 6);
    [0, 1, 2].forEach((s) => { const x = BX0 + s * RPX; ctx.fillRect(x - 3, RY - 30, 6, 66); text(ctx, s === 0 ? "0" : `${s} SEC`, x + (s === 0 ? 10 : 0), RY + 78, { font: FONT, size: 44, fill: C.white, stroke: C.ink, sw: 8 }); });
    [0.5, 1.5].forEach((s) => ctx.fillRect(BX0 + s * RPX - 2, RY - 14, 4, 34));
    ctx.restore();
    // the bar of ad money burning along the ruler
    const f = fill(t);
    if (f > 0) {
      const w = f * RPX;
      ctx.save(); ctx.shadowColor = C.gold; ctx.shadowBlur = 30;
      rrect(ctx, BX0, RY - 80, Math.max(20, w), 70, 12); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
      // flames at the leading edge while it runs
      if (t < T.half + 0.05) {
        for (let i = 0; i < 5; i++) {
          const fx = BX0 + w - 6 + Math.sin(t * 23 + i * 2) * 6, fh = 40 + 26 * Math.abs(Math.sin(t * 17 + i * 1.3));
          ctx.beginPath(); ctx.moveTo(fx - 18, RY - 10); ctx.quadraticCurveTo(fx - 22 + i * 4, RY - 80 - fh * 0.5, fx + (i - 2) * 6, RY - 80 - fh); ctx.quadraticCurveTo(fx + 20, RY - 80 - fh * 0.4, fx + 18, RY - 10); ctx.closePath();
          ctx.fillStyle = i % 2 ? C.red : "#FF8A3D"; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        }
      }
    }
    // the house, price hidden
    const hk = pop(t, T.typical - 0.1, 0.35), glow = tw(t, T.half - 0.05, T.half + 0.1);
    house(ctx, 540, 930 - 10 * Math.sin(t * 2), 380, hk * (1 + 0.06 * bump(t, T.home) + 0.08 * bump(t, T.half, 0.5)), glow);
    // the answer slot: "?" until the last word
    const q = inA * (1 - clamp((t - T.half + 0.05) / 0.05));
    big(ctx, "?", 540, 1330, 120, C.gold, 1 + 0.08 * Math.sin(t * 5), q);
    const r = pop(t, T.half - 0.05, 0.25);
    big(ctx, "1.5 SECONDS", 540, 1320, 120, C.gold, 0.6 + 0.4 * r, clamp((t - T.half + 0.05) / 0.05));
  }

  // ---------- Buck ----------
  function buck(ctx, t) {
    const s = BUCK_S; let x, y, run = false, look = [0.6, -0.3], flip = false, tilt = -0.1, streaks = false;
    const stand = (floor) => floor - FEET * s;
    if (t < T.yB) { // beside the bar under the TV, looking up at the screen
      const k = tw(t, 0, 0.7, ease.easeCubicOut);
      x = lerp(1180, 960, k); y = stand(1400) - 50 * bump(t, T.m8, 0.45) - 40 * bump(t, T.m10, 0.45); run = k < 1; flip = true; look = t < T.feb ? [-0.6, -0.9] : [-0.9, -0.2];
    } else if (t < T.sB) { // runs to the edge of the crowd
      const k = tw(t, T.yB, T.yB + 0.6); x = lerp(960, 112, k); y = lerp(stand(1400), stand(FLOOR), k) - 30 * bump(t, T.same, 0.45); run = k > 0 && k < 1; flip = k < 1; look = k < 1 ? [-0.9, 0] : [0.8, -0.6];
    } else if (t < T.cB) { // hops up onto the one-second block
      const k = tw(t, T.sec + 0.1, T.sec + 0.6, ease.easeCubicOut);
      const blockTop = BIGY - BIGH / 2;
      x = lerp(112, 900, k); y = lerp(stand(FLOOR), stand(blockTop), k) - 140 * Math.sin(k * Math.PI) - 40 * bump(t, T.n267, 0.4);
      if (t < T.sec + 0.1) { x = 112; y = stand(FLOOR); }
      run = k > 0 && k < 1; look = t < T.n267 ? [-0.8, 0.4] : [-0.6, 0.8];
    } else if (t < T.hB) { // on the track: the car shoots past and he chases it
      const blockTop = BIGY - BIGH / 2;
      const ch = tw(t, T.gone + 0.15, T.gone + 1.2);
      x = lerp(900, 1250, ch); y = stand(blockTop); run = ch > 0 && ch < 1; streaks = run; look = t < T.gone ? [-0.9, 0.4] : [0.9, 0];
      if (ch >= 1) { const back = tw(t, T.blinkA - 0.2, T.blinkA + 0.4); x = lerp(1250, 930, back); run = back > 0 && back < 1; flip = back > 0 && back < 1; look = [-0.6, -0.8]; }
      y -= 30 * bump(t, T.blink, 0.4);
    } else { // runs with the burning bar to the reveal
      const f = fill(t);
      if (t < T.burns) { const k = tw(t, T.hB, T.hB + 0.5); x = lerp(930, BX0 + 40, k); run = k > 0 && k < 1; flip = k < 1; y = stand(RY - 80); look = [0.6, -0.9]; }
      else { x = BX0 + 40 + f * RPX; run = t < T.half; streaks = run; y = stand(RY - 80) - 110 * bump(t, T.half, 0.5); look = t < T.half ? [0.9, -0.1] : [-0.4, -0.9]; }
      if (x > 900) x = 900;
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, tilt, streaks });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.m8, 0.35) + 0.8 * bump(t, T.m10, 0.35) + bump(t, T.n100, 0.35) + 0.8 * bump(t, T.split, 0.35) + bump(t, T.n267, 0.35) + 0.8 * bump(t, T.gone, 0.3) + 1.3 * bump(t, T.half, 0.45);
    const sx = Math.sin(t * 90) * 9 * shake, sy = Math.cos(t * 70) * 7 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.2, ease.easeCubicOut))
      + 0.04 * (bump(t, T.m8) + bump(t, T.n30) + bump(t, T.air) + bump(t, T.m10) + bump(t, T.n100) + bump(t, T.same) + bump(t, T.every) + bump(t, T.n267) + bump(t, T.car) + bump(t, T.fifth) + bump(t, T.blink) + bump(t, T.typical) + bump(t, T.half, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "A SUPER BOWL AD COSTS", "$8 MILLION FOR 30 SECONDS", 1, { k2: 1 + 0.06 * (bump(t, T.m8) + bump(t, T.n30)), size: 96, y: 236 });
    sceneTV(ctx, t); sceneHookBar(ctx, t); sceneCrowd(ctx, t); sceneSecond(ctx, t); sceneCar(ctx, t); sceneHome(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.m8 - 0.05, type: "thud" }, { t: T.costs, type: "rise", dur: Math.max(0.6, T.secs - T.costs) }, { t: T.n30 - 0.05, type: "pop" },
    { t: T.air - 0.1, type: "swish" }, { t: T.feb - 0.05, type: "pop" }, { t: T.m10 - 0.05, type: "thud" },
    { t: T.yB - 0.15, type: "whoosh", dur: 0.5 }, { t: T.over - 0.1, type: "rise", dur: Math.max(0.5, T.amer - T.over) }, { t: T.n100 - 0.05, type: "thud" }, { t: T.same - 0.05, type: "pop" },
    { t: T.sB - 0.25, type: "whoosh", dur: 0.5 }, { t: T.split - 0.05, type: "swish" }, { t: T.every - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n267 - 0.05, type: "thud" },
    { t: T.cB - 0.15, type: "swish" }, { t: T.car - 0.1, type: "pop" }, { t: T.n50 - 0.05, type: "pop" }, { t: T.gone - 0.05, type: "whoosh", dur: 0.4 }, { t: T.fifth - 0.05, type: "pop" }, { t: T.blink - 0.02, type: "swish" },
    { t: T.hB - 0.2, type: "whoosh", dur: 0.5 }, { t: T.typical - 0.1, type: "pop" },
    { t: T.burns - 0.05, type: "burn", dur: Math.max(0.6, T.half - T.burns) }, { t: T.half - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, props: { tv, house, car } };
};
