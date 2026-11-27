// How long does it take Apple to earn your salary? (To Scale)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a typical worker's year of pay as an empty jar, Apple's money as a stack drawn to scale, then a stopwatch
// that runs in REAL time while the jar fills at Apple's true average profit per second. The jar is full on the word
// "seconds", the last word.
// Arithmetic (sources in script.json):
//   Apple fiscal 2026 = 52 weeks to September 26, 2026 = 364 days = 31,449,600 s
//   net income $132.175 billion; net sales $478.834 billion -> profit is 132.175 / 478.834 = 27.6% of the sales stack
//   per day 132.175e9 / 364 = $363.1 million; per hour / 24 = $15.13 million; per second / 31,449,600 = $4,202.76
//   BLS Q3 2026 median weekly earnings, full-time wage and salary workers: $1,232 x 52 = $64,064 ("about $64,000")
//   64,064 / 4,202.76 = 15.24 s: the stopwatch starts 15.24 s before "seconds" and the jar fills linearly to it.
// Props are generic: a plain worker, a glass jar, bundles of bills. Apple's name in plain text only; no logo, no apple shape.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const NI = 132.175e9, SALES = 478.834e9, SEC = 364 * 86400, PER_S = NI / SEC; // $4,202.76 a second
const SALARY = 1232 * 52; // $64,064
const FILL_S = SALARY / PER_S; // 15.24 s
const PROFIT_K = NI / SALES; // 0.276

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    apple0: wt("hook", /Apple/), your: wt("hook", /your/), salary0: wt("hook", /salary/),
    sal: B.salary.start, typical: wt("salary", /typical/), full: wt("salary", /full/), yearW: wt("salary", /year/), n64: wt("salary", /\$64/), tax: wt("salary", /tax/),
    prof: B.profit.start, now: wt("profit", /Now/), not: wt("profit", /^Not/), sales: wt("profit", /sales/), profitW: wt("profit", /profit/), left: wt("profit", /left/), pays: wt("profit", /pays/), every: wt("profit", /everything/),
    yr: B.year.start, fiscal: wt("year", /fiscal/), n132: wt("year", /\$132/),
    clock: B.clock.start, clockW: wt("clock", /clock/),
    day: B.day.start, n363: wt("day", /\$363/), dayW: wt("day", /day/),
    hour: B.hour.start, n15m: wt("hour", /\$15/), hourW: wt("hour", /hour/),
    min: B.minute.start, anHour: wt("minute", /hour/), minuteW: wt("minute", /minute/),
    rev: B.reveal.start, whole: wt("reveal", /whole/), covers: wt("reveal", /covers/), n15: wt("reveal", /^15/), secs: wt("reveal", /seconds/),
  };
  // the real-time clock: full on "seconds"; it starts FILL_S earlier, whatever the voice's timing
  T.full = T.secs; T.start = T.full - FILL_S;
  T.watchIn = Math.min(T.clock, T.start) - 0.35;
  const elapsed = (t) => clamp(t - T.start, 0, FILL_S);
  const fillK = (t) => elapsed(t) / FILL_S;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // phases: 0 hook, 1 salary, 2 Apple's money, 3 the clock
  const ph = (t) => ({
    s: tw(t, T.sal - 0.1, T.sal + 0.5), a: tw(t, T.prof - 0.1, T.prof + 0.55), c: tw(t, T.watchIn - 0.1, T.watchIn + 0.6),
  });

  // ---------- props ----------
  function bill(ctx, x, y, w, h, rot, fill = C.green, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -w / 2, -h / 2, w, h, 6); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.28, 0, 0, 7); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  /** A typical worker: shirt, tie, badge on a lanyard. Centred at the waist. */
  function worker(ctx, x, y, s, t, { wave = 0 } = {}) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2.2) * 3); ctx.scale(s, s);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "#2C3E50"; ctx.lineWidth = 26;
    [-26, 26].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx, 60); ctx.lineTo(lx, 170); ctx.stroke(); });
    ctx.fillStyle = C.ink; [-26, 26].forEach((lx) => { rrect(ctx, lx - 22, 162, 50, 24, 10); ctx.fill(); });
    ctx.strokeStyle = C.paper; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(-58, -62); ctx.lineTo(-84, 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, -62); ctx.lineTo(lerp(84, 140, wave), lerp(34, -70, wave)); ctx.stroke();
    rrect(ctx, -66, -86, 132, 160, 30); ctx.fillStyle = "#DDE7F0"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    // tie
    ctx.beginPath(); ctx.moveTo(-10, -82); ctx.lineTo(10, -82); ctx.lineTo(14, 20); ctx.lineTo(0, 38); ctx.lineTo(-14, 20); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.stroke();
    // badge on a lanyard
    ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-34, -82); ctx.lineTo(-36, -4); ctx.stroke();
    rrect(ctx, -54, -6, 36, 46, 6); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    // head
    ctx.beginPath(); ctx.arc(0, -134, 50, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "#3B2A1E"; ctx.beginPath(); ctx.arc(0, -142, 52, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = C.ink; [-17, 17].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -128, 6, 0, 7); ctx.fill(); });
    ctx.beginPath(); ctx.arc(0, -114, 15, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }
  /** A glass jar: the year of pay. k = how full (0..1), true to the money in it. Centred on x, y. */
  function jar(ctx, x, y, s, t, k, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = 300, h = 360, top = -h / 2, bot = h / 2;
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 70 + 20 * Math.sin(t * 8); }
    rrect(ctx, -w / 2, top + 30, w, h - 30, 40); ctx.fillStyle = "rgba(220,240,235,.10)"; ctx.fill(); ctx.shadowColor = "transparent";
    // the money inside, to the level
    if (k > 0) {
      ctx.save(); rrect(ctx, -w / 2 + 10, top + 40, w - 20, h - 50, 32); ctx.clip();
      const lv = bot - 10 - (h - 50) * k;
      ctx.fillStyle = k >= 1 && glow > 0 ? C.gold : C.green; ctx.fillRect(-w / 2, lv, w, bot - lv);
      ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4;
      for (let yy = bot - 10; yy > lv; yy -= 26) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy - 6); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-w / 2, lv); for (let xx = -w / 2; xx <= w / 2; xx += 20) ctx.lineTo(xx, lv + 5 * Math.sin(xx * 0.08 + t * 6)); ctx.lineTo(w / 2, lv - 10); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    rrect(ctx, -w / 2, top + 30, w, h - 30, 40); ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.stroke();
    // shine
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-w / 2 + 34, top + 90); ctx.lineTo(-w / 2 + 34, bot - 60); ctx.stroke();
    // neck and lid
    rrect(ctx, -w / 2 + 30, top, w - 60, 40, 10); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  /** Gold tag hanging from the jar. */
  function tag(ctx, str, x, y, k, rot = -0.08) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    const w = measure(ctx, str, FONT, 62) + 70;
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    rrect(ctx, -w / 2, -48, w, 96, 16); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size: 62, fill: C.ink });
    ctx.restore();
  }
  /** A wall calendar whose pages flip through a year (no words, only the grid). */
  function calendar(ctx, x, y, k, t, flip) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(0.06);
    rrect(ctx, -80, -80, 160, 170, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -80, -80, 160, 44, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(3,16,11,.55)";
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { ctx.fillRect(-62 + c * 26, -20 + r * 26, 16, 16); }
    // pages flying off
    const n = Math.floor(flip * 12);
    for (let i = 0; i < 3; i++) {
      const p = flip * 12 - n + i / 3; if (flip <= 0 || flip >= 1) break;
      ctx.save(); ctx.globalAlpha *= 1 - (p % 1); ctx.translate(30 * (p % 1), -60 - 90 * (p % 1)); ctx.rotate(-0.8 * (p % 1));
      rrect(ctx, -70, -30, 140, 60, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  /** Apple's money: a stack of bill bundles drawn to scale. hT = full height (sales), kP = 0..1 how far it has shrunk to profit. */
  function stack(ctx, cx, base, w, hT, t, { kP = 0, red = 0, gold = 0 } = {}) {
    const hP = hT * PROFIT_K, h = lerp(hT, hP, kP), top = base - h;
    ctx.save();
    ctx.shadowColor = gold > 0 ? `rgba(255,197,61,${0.7 * gold})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = gold > 0 ? 50 : 26; ctx.shadowOffsetY = gold > 0 ? 0 : 12;
    rrect(ctx, cx - w / 2, top, w, h, 14); ctx.fillStyle = gold > 0.5 ? C.gold : C.green; ctx.fill(); ctx.shadowColor = "transparent";
    if (gold > 0 && gold <= 0.5) { ctx.globalAlpha = gold * 2; rrect(ctx, cx - w / 2, top, w, h, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.globalAlpha = 1; }
    // bundle lines and straps
    ctx.save(); rrect(ctx, cx - w / 2, top, w, h, 14); ctx.clip();
    ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 4;
    for (let yy = base - 30; yy > top; yy -= 30) { ctx.beginPath(); ctx.moveTo(cx - w / 2, yy); ctx.lineTo(cx + w / 2, yy); ctx.stroke(); }
    ctx.fillStyle = "rgba(244,238,220,.75)"; ctx.fillRect(cx - w * 0.08, top, w * 0.16, h);
    ctx.restore();
    rrect(ctx, cx - w / 2, top, w, h, 14); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (red > 0) { ctx.globalAlpha = red; rrect(ctx, cx - w / 2 - 6, top - 6, w + 12, h + 12, 18); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
    return { top, h };
  }
  /** Name plate: Apple's name once, in plain type. */
  function plate(ctx, str, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const w = measure(ctx, str, FONT, 60) + 60;
    rrect(ctx, -w / 2, -44, w, 88, 44); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size: 60, fill: C.ink });
    ctx.restore();
  }
  /** The stopwatch. secs = elapsed real seconds. */
  function stopwatch(ctx, x, y, s, t, secs, { ring = 0, done = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const R = 190;
    // crown and side buttons
    rrect(ctx, -34, -R - 66, 68, 44, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    rrect(ctx, -18, -R - 30, 36, 34, 6); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(0.75); rrect(ctx, -20, -R - 40, 40, 34, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.shadowColor = done > 0 ? `rgba(255,197,61,${done})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = done > 0 ? 70 : 30;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R - 22, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    // a full minute is one turn; "not even a minute": the whole ring glows on that word
    if (ring > 0) { ctx.beginPath(); ctx.arc(0, 0, R - 36, 0, 7); ctx.lineWidth = 14; ctx.strokeStyle = `rgba(255,255,255,${0.5 * ring})`; ctx.stroke(); }
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? R - 44 : R - 58;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); ctx.lineTo(Math.sin(a) * (R - 32), -Math.cos(a) * (R - 32));
      ctx.lineWidth = i % 5 ? 3 : 6; ctx.strokeStyle = "rgba(244,238,220,.7)"; ctx.stroke();
    }
    // elapsed arc, true to the seconds
    const a1 = (secs / 60) * Math.PI * 2;
    if (secs > 0) { ctx.beginPath(); ctx.arc(0, 0, R - 36, -Math.PI / 2, -Math.PI / 2 + a1); ctx.lineWidth = 16; ctx.strokeStyle = C.gold; ctx.stroke(); }
    // hand
    ctx.save(); ctx.rotate(a1); ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -(R - 50)); ctx.lineWidth = 7; ctx.strokeStyle = C.red; ctx.lineCap = "round"; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    // digits, centred in the dial
    const whole = Math.floor(secs + 1e-6), str = "0:" + String(whole).padStart(2, "0");
    const ds = 1 + 0.25 * done;
    ctx.save(); ctx.translate(0, 70); ctx.scale(ds, ds);
    text(ctx, str, 0, 0, { font: FONT, size: 86, fill: done > 0 ? C.gold : C.white, stroke: C.ink, sw: 10 });
    ctx.restore();
    ctx.restore();
  }

  // ---------- layout per phase ----------
  const JAR = (t, p) => {
    // hook: small, left; salary: big, right of the worker; Apple: off to the left; clock: bottom left
    let x = 330, y = 1010, s = 0.8;
    x = lerp(x, 730, p.s); y = lerp(y, 990, p.s); s = lerp(s, 1.05, p.s);
    x = lerp(x, -260, p.a); s = lerp(s, 0.8, p.a);
    x = lerp(x, 300, p.c); y = lerp(y, 1150, p.c); s = lerp(s, 0.82, p.c);
    return { x, y, s };
  };
  const STACK = (t, p) => {
    // hook: right, tall; salary: off to the right; Apple: centre, big; clock: bottom right, small
    let cx = 790, base = 1270, w = 290, hT = 660;
    cx = lerp(cx, 1400, p.s);
    cx = lerp(cx, 540, p.a); w = lerp(w, 480, p.a); hT = lerp(hT, 760, p.a); base = lerp(base, 1340, p.a);
    cx = lerp(cx, 790, p.c); w = lerp(w, 340, p.c); hT = lerp(hT, 620, p.c); base = lerp(base, 1300, p.c);
    return { cx, base, w, hT };
  };

  // the costs that peel off the sales stack on "pays for everything": 8 blocks fly out
  const PEEL = Array.from({ length: 8 }, (_, i) => ({ dx: (i % 2 ? 1 : -1) * (420 + 60 * (i % 3)), dy: -260 + 70 * i, rot: (i % 2 ? 1 : -1) * (0.8 + 0.2 * i), f: (i + 0.5) / 8 }));

  function scene(ctx, t) {
    const p = ph(t);
    // ----- the worker and the jar -----
    const wA = (1 - p.a) * (1 - p.c);
    if (wA > 0) {
      ctx.save(); ctx.globalAlpha *= wA;
      const wx = lerp(lerp(140, 320, p.s), -200, p.a), wy = lerp(990, 940, p.s), ws = lerp(0.7, 1.1, p.s) * (1 + 0.05 * bump(t, T.typical, 0.4));
      worker(ctx, wx, wy, ws, t, { wave: tw(t, T.your - 0.1, T.your + 0.2) * (1 - tw(t, T.sal, T.sal + 0.4)) + win(t, T.typical - 0.1, T.yearW, 0.2, 0.3) * 0.6 });
      ctx.restore();
    }
    const J = JAR(t, p), done = tw(t, T.full - 0.05, T.full + 0.15);
    jar(ctx, J.x, J.y, J.s * (1 + 0.06 * bump(t, T.n64, 0.4) + 0.1 * bump(t, T.full - 0.05, 0.5)), t, fillK(t), done);
    // what the jar holds: a year of pay
    calendar(ctx, J.x - 150 * J.s, J.y - 250 * J.s, pop(t, T.yearW - 0.1, 0.3) * (1 - tw(t, T.prof - 0.2, T.prof + 0.2)) * J.s, t, tw(t, T.yearW, T.n64 + 0.2, (x) => x));
    tag(ctx, "$64,000", J.x, J.y + 40 * J.s, pop(t, T.n64 - 0.05, 0.3) * J.s * 1.05);

    // ----- Apple's money: the stack -----
    const S = STACK(t, p), kP = tw(t, T.pays - 0.1, T.every + 0.35), gold = tw(t, T.every, T.every + 0.4);
    const red = win(t, T.not - 0.05, T.profitW, 0.15, 0.3);
    const st = stack(ctx, S.cx, S.base, S.w * (1 + 0.04 * bump(t, T.n132, 0.4)), S.hT, t, { kP: p.c > 0 ? 1 : kP, red, gold: p.c > 0 ? 1 : gold });
    // the outline of the sales stack stays as a ghost after the costs peel off, so the profit reads to scale
    const gA = tw(t, T.pays, T.every + 0.4) * (1 - p.c);
    if (gA > 0) { ctx.save(); ctx.globalAlpha *= gA * 0.6; ctx.setLineDash([22, 16]); ctx.lineWidth = 6; ctx.strokeStyle = C.paper; rrect(ctx, S.cx - S.w / 2, S.base - S.hT, S.w, S.hT, 14); ctx.stroke(); ctx.restore(); }
    // costs flying off the top
    if (t > T.pays - 0.1 && t < T.every + 1.4) {
      const k = clamp((t - T.pays + 0.1) / 1.2);
      PEEL.forEach((q, i) => {
        const kk = clamp(k * 1.4 - i * 0.05); if (kk <= 0 || kk >= 1) return;
        const y0 = S.base - S.hT * (PROFIT_K + (1 - PROFIT_K) * q.f), e = ease.easeCubicIn(kk);
        ctx.save(); ctx.globalAlpha = 1 - kk; ctx.translate(S.cx + q.dx * e, y0 + q.dy * e * 0.4 + 300 * e * e); ctx.rotate(q.rot * e);
        rrect(ctx, -S.w / 2 * 0.9, -40, S.w * 0.9, 80, 10); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.restore();
      });
    }
    // the plate with Apple's name above the stack, then the rate inside the profit block
    const plA = 1; // Apple's name is on screen from frame 0: it is half the premise
    plate(ctx, "APPLE", S.cx, st.top - 70 * (1 - 0.25 * p.c), plA * lerp(lerp(1, 0.9, p.s), 0.85, p.c) * (1 + 0.08 * bump(t, T.now, 0.4)));
    // the number in the profit block: the year, then the day, then the hour (one at a time)
    const nums = [
      { s: "$132", s2: "BILLION", t0: T.n132 - 0.05, t1: T.n363 - 0.1 },
      { s: "$363M", s2: "A DAY", t0: T.n363 - 0.05, t1: T.n15m - 0.1 },
      { s: "$15M", s2: "AN HOUR", t0: T.n15m - 0.05, t1: T.minuteW },
    ];
    nums.forEach((n) => {
      const a = win(t, n.t0, n.t1, 0.12, 0.2); if (a <= 0) return;
      const k = 0.7 + 0.3 * pop(t, n.t0, 0.3), sc = p.c > 0 ? lerp(1, 0.8, p.c) : 1, cy = st.top + st.h / 2;
      ctx.save(); ctx.translate(S.cx, cy); ctx.scale(k * sc, k * sc);
      text(ctx, n.s, 0, -30, { font: FONT, size: 96, fill: C.ink, alpha: a });
      text(ctx, n.s2, 0, 52, { font: FONT, size: 60, fill: C.ink, alpha: a });
      ctx.restore();
    });

    // ----- the clock and the flow of profit into the jar, in real time -----
    if (p.c > 0) {
      const secs = elapsed(t), ring = bump(t, T.minuteW - 0.05, 0.8);
      const k = pop(t, T.watchIn, 0.4), sw = k * (1 + 0.06 * bump(t, T.clockW, 0.4) + 0.12 * bump(t, T.full - 0.05, 0.5));
      stopwatch(ctx, 540, 700, 0.95 * sw, t, secs, { ring, done });
      // bills fly from Apple's block to the jar while the clock runs
      if (t > T.start && t < T.full + 0.6) {
        const from = [S.cx, st.top + 10], to = [J.x, J.y - 150 * J.s];
        for (let i = 0; i < 9; i++) {
          const ph0 = ((t - T.start) * 1.4 + i / 9) % 1, born = T.start + (i / 9) / 1.4; if (t < born) continue;
          if (t > T.full && (t - T.full) * 1.4 > 1 - ph0 + 0.05) continue; // stop the stream once full
          const e = ph0, x = lerp(from[0], to[0], e), y = lerp(from[1], to[1], e) - Math.sin(Math.PI * e) * 220;
          bill(ctx, x, y, 70, 38, (i - 4) * 0.3 + e * 4, C.green, Math.sin(Math.PI * e) * 1.3);
        }
      }
    }
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const p = ph(t), J = JAR(t, p), S = STACK(t, p);
    const stTop = S.base - lerp(S.hT, S.hT * PROFIT_K, p.c > 0 ? 1 : tw(t, T.pays - 0.1, T.every + 0.35));
    let x, y, s = 0.36, run = false, look = [0.6, 0.1], flip = false;
    if (p.a < 1 && p.c === 0) {
      // hook: between the jar and the stack; salary: by the jar
      x = lerp(560, 860, p.s); y = lerp(1190, 1200, p.s); look = p.s > 0.5 ? [-0.6, -0.3] : [0.7, -0.2];
      run = (p.s > 0 && p.s < 1) || (p.a > 0); flip = p.s > 0.5;
      if (p.a > 0) { x = lerp(x, S.cx + S.w / 2 + 10, p.a); y = lerp(y, stTop - 70, p.a); }
    } else if (p.c === 0) {
      x = S.cx + S.w / 2 + 10; y = stTop - 70; look = [-0.5, -0.2];
    } else {
      // rides the stream back and forth while the jar fills, then stands on the jar's lid on the last word
      const on = clamp((t - T.start) / FILL_S), sway = Math.sin((t - T.start) * 1.4 * Math.PI);
      const sx = lerp(S.cx + S.w / 2 + 10, 540, clamp((t - T.watchIn) / 0.8)), sy = lerp(stTop - 70, 1000, clamp((t - T.watchIn) / 0.8));
      x = lerp(sx, 540 + 120 * sway, clamp((t - T.start) / 0.6)); y = lerp(sy, 1010 - 30 * Math.abs(sway), clamp((t - T.start) / 0.6));
      run = true; flip = Math.cos((t - T.start) * 1.4 * Math.PI) < 0; look = [-0.6, 0.2];
      const end = tw(t, T.full - 0.45, T.full + 0.05);
      x = lerp(x, J.x, end); y = lerp(y, J.y - 270 * J.s, end) - 70 * Math.sin(Math.PI * end);
      if (on >= 1) { run = false; look = [0, -0.9]; }
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && p.c > 0 && t < T.full });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.full - 0.05, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut))
      + 0.04 * (bump(t, T.n64) + bump(t, T.not) + bump(t, T.n132, 0.5) + bump(t, T.clockW) + bump(t, T.n363) + bump(t, T.n15m) + bump(t, T.full - 0.05, 0.5))
      + 0.03 * win(t, T.rev, D + 1, 0.6, 0.4);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "HOW LONG FOR APPLE", "TO EARN YOUR SALARY?", 1, { k2: 1 + 0.06 * bump(t, T.salary0) });
    scene(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.apple0 - 0.05, type: "pop" },
    { t: T.sal, type: "whoosh", dur: 0.4 }, { t: T.typical - 0.05, type: "pop" }, { t: T.yearW - 0.1, type: "swish" }, { t: T.n64 - 0.05, type: "thud" },
    { t: T.prof, type: "whoosh", dur: 0.4 }, { t: T.not - 0.05, type: "beep" }, { t: T.pays - 0.1, type: "burn", dur: 0.9 },
    { t: T.n132 - 0.05, type: "thud" },
    { t: T.watchIn, type: "whoosh", dur: 0.4 }, { t: T.start, type: "pop" }, { t: T.start + 0.05, type: "rise", dur: 1.0 },
    { t: T.n363 - 0.05, type: "pop" }, { t: T.n15m - 0.05, type: "pop" }, { t: T.minuteW - 0.05, type: "swish" },
    { t: T.full - 0.6, type: "rise", dur: 0.6 }, { t: T.full - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
