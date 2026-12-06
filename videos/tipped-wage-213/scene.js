// A waiter's federal minimum wage is $2.13 an hour (Where Your Money Goes, idea tipped-wage-213)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one glass jar that holds ONE HOUR of the federal minimum wage, drawn to true scale:
// the full jar is $7.25; the restaurant's green fill is $2.13 of it; the empty part above is what tips may cover.
// A waiter stands left of the jar, Buck (the tip) on the right. One thing changes in the jar per beat:
// the $7.25 line, the year counter (1991, 1996, frozen to 2026), the state label (California fills it, Texas and
// Alabama drain it back), coins that come up short and a green top-up, the clock of one hour, then a gold "?"
// in the empty part until the last word, when Buck dives in, it fills gold and the "?" becomes 71%.
// Arithmetic (US Department of Labor, Wage and Hour Division; figures from the idea card):
//   $7.25 federal minimum wage - $2.13 cash wage = $5.12 maximum tip credit
//   2.13 / 7.25 = 0.2938 -> the green fill is 29.4% of the jar's height
//   5.12 / 7.25 = 0.7062 -> 71% (the reveal)
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline, chip } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const MIN = 7.25, CASH = 2.13;
const SHARE = Math.round((MIN - CASH) / MIN * 100); // 71
const JX = 540, JW = 420, JTOP = 560, JBOT = 1350, JH = JBOT - JTOP; // the jar: $7.25 = JH pixels
const yOf = (usd) => JBOT - JH * usd / MIN; // fill level for an amount
const Y213 = yOf(CASH); // ~1118
const GAPC = (JTOP + Y213) / 2; // centre of the empty part
const WX = 150; // the waiter's lane (left)
const BX = 860, BY = 1255; // Buck's lane (right)

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  // the answer gets its own caption chunk, so "71%" is never on screen before it is said
  { const i = chunks.findIndex((c) => c.words.some((w) => /71/.test(w.w))), c = chunks[i];
    const j = c ? c.words.findIndex((w) => /71/.test(w.w)) : -1;
    if (j > 0) { const last = { words: c.words.slice(j), start: c.words[j].t, end: c.end, hold: c.hold }; c.words = c.words.slice(0, j); c.end = c.words[j - 1].end; c.hold = last.start; chunks.splice(i + 1, 0, last); } }
  const T = {
    n213: wt("hook", /\$2/), hourH: wt("hook", /hour/),
    rule: B.rule.start, n725: wt("rule", /\$7/), law: wt("rule", /law/), tips: wt("rule", /tips/), gap: wt("rule", /gap/),
    frozen: B.frozen.start, f213: wt("frozen", /\$2/), y1991: wt("frozen", /1991/), y1996: wt("frozen", /1996/), froze: wt("frozen", /froze/),
    states: B.states.start, full: wt("states", /full/), texas: wt("states", /Texas/), alabama: wt("states", /Alabama/), s213: wt("states", /\$2/),
    topup: B.topup.start, ttips: wt("topup", /tips/), short: wt("topup", /short/), rest: wt("topup", /restaurant/), make: wt("topup", /make/), diff: wt("topup", /difference/),
    hour: B.hour.start, one: wt("hour", /one/), hourW: wt("hour", /hour/), pay: wt("hour", /pay/), restP: wt("hour", /restaurant/), h213: wt("hour", /\$2/),
    reveal: B.reveal.start, tip: wt("reveal", /tip/), bonus: wt("reveal", /bonus/), top: wt("reveal", /top/), pays: wt("reveal", /pays/), other: wt("reveal", /other/),
  };
  T.n71 = wt("reveal", /71/); // the answer is the last thing said, and the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- the jar's green fill level (in dollars) over time ----------
  function greenLevel(t) {
    let v = CASH;
    // California: the restaurant pays the full wage; Texas and Alabama: back to $2.13
    v = lerp(v, MIN, tw(t, T.full - 0.1, T.full + 0.45, ease.easeCubicOut) * (1 - tw(t, T.texas - 0.05, T.texas + 0.45)));
    return v;
  }
  // coins of the tips in the top-up beat: they come up short at 60% of the gap
  const COIN_TOP = CASH + (MIN - CASH) * 0.6;
  const coinLevel = (t) => lerp(CASH, COIN_TOP, tw(t, T.ttips - 0.05, T.short + 0.15, ease.easeCubicOut)) * 1;
  const topupK = (t) => tw(t, T.make - 0.1, T.diff + 0.2, ease.easeCubicInOut); // green tops up from the coins to the line
  const topupA = (t) => win(t, T.ttips - 0.05, T.hour + 0.05, 0.05, 0.3);
  const goldK = (t) => tw(t, T.pays - 0.05, T.n71 - 0.05, ease.easeCubicInOut); // the tip fills the empty part

  // ---------- props ----------
  function jarPath(ctx) { rrect(ctx, JX - JW / 2, JTOP - 30, JW, JH + 30, [18, 18, 46, 46]); }
  function jarBack(ctx) {
    ctx.save(); jarPath(ctx); ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fill(); ctx.restore();
  }
  function jarFront(ctx, t) {
    ctx.save(); jarPath(ctx); ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.9; ctx.stroke();
    // glass shine
    ctx.globalAlpha = 0.18; ctx.fillStyle = C.white; rrect(ctx, JX - JW / 2 + 26, JTOP + 10, 22, JH - 80, 11); ctx.fill();
    ctx.restore();
    // rim
    ctx.save(); rrect(ctx, JX - JW / 2 - 18, JTOP - 52, JW + 36, 30, 15); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  }
  function fillRect(ctx, y0, y1, color, alpha = 1) {
    if (y1 - y0 <= 0.5) return;
    ctx.save(); jarPath(ctx); ctx.clip(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.fillRect(JX - JW / 2, y0, JW, y1 - y0);
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(JX - JW / 2, y0, JW, 7); // surface
    ctx.restore();
  }
  function coins(ctx, t) {
    const a = topupA(t); if (a <= 0) return;
    const top = yOf(coinLevel(t)), rowH = 26, cols = 5, cw = JW / cols;
    ctx.save(); jarPath(ctx); ctx.clip(); ctx.globalAlpha = a;
    for (let y = Y213 - rowH / 2, r = 0; y > top - rowH / 2 + 4; y -= rowH, r++) {
      for (let c = 0; c < cols; c++) {
        const x = JX - JW / 2 + cw * (c + 0.5) + (r % 2 ? cw / 2 : 0) - (r % 2 && c === cols - 1 ? cw * cols : 0);
        ctx.beginPath(); ctx.ellipse(x, y, cw * 0.48, rowH * 0.62, 0, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#B8861E"; ctx.stroke();
      }
    }
    ctx.restore();
    // a few coins still falling while the pile grows
    for (let i = 0; i < 6; i++) {
      const t0 = T.ttips - 0.1 + i * 0.11, k = clamp((t - t0) / 0.45); if (k <= 0 || k >= 1) continue;
      const x = JX - 140 + i * 56, y = lerp(JTOP - 120, top - 10, ease.easeQuadIn(k));
      ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, 32, 32, 0, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "$", x, y + 2, { font: FONT, size: 36, fill: C.ink }); ctx.restore();
    }
  }
  function waiter(ctx, t) {
    const by = 1350, breathe = Math.sin(t * 2.2) * 3, k = 1 + 0.05 * bump(t, 0.1, 0.5) + 0.04 * bump(t, T.hourW, 0.4);
    ctx.save(); ctx.translate(WX, by); ctx.scale(k, k); ctx.lineCap = "round"; ctx.lineJoin = "round";
    // legs
    ctx.fillStyle = C.ink; rrect(ctx, -46, -170, 40, 170, 12); ctx.fill(); rrect(ctx, 6, -170, 40, 170, 12); ctx.fill();
    ctx.fillStyle = "#1A1A1A"; rrect(ctx, -54, -18, 54, 20, 9); ctx.fill(); rrect(ctx, 2, -18, 54, 20, 9); ctx.fill();
    ctx.translate(0, breathe);
    // apron
    ctx.fillStyle = C.paper; rrect(ctx, -56, -210, 112, 150, 10); ctx.fill();
    // shirt and vest
    ctx.fillStyle = C.white; rrect(ctx, -62, -350, 124, 170, 30); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-62, -320); ctx.lineTo(-12, -260); ctx.lineTo(-20, -185); ctx.lineTo(-62, -185); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(62, -320); ctx.lineTo(12, -260); ctx.lineTo(20, -185); ctx.lineTo(62, -185); ctx.closePath(); ctx.fill();
    // bow tie
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, -338); ctx.lineTo(-24, -352); ctx.lineTo(-24, -324); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -338); ctx.lineTo(24, -352); ctx.lineTo(24, -324); ctx.closePath(); ctx.fill();
    // head
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, -405, 50, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, -420, 52, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-17, -400, 6, 0, 7); ctx.arc(17, -400, 6, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -385, 14, 0.2, Math.PI - 0.2); ctx.stroke();
    // arms: left down with a towel, right up holding the tray
    ctx.strokeStyle = C.white; ctx.lineWidth = 30;
    ctx.beginPath(); ctx.moveTo(-58, -330); ctx.lineTo(-74, -220); ctx.stroke();
    ctx.fillStyle = C.paper; rrect(ctx, -92, -230, 36, 60, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(58, -330); ctx.lineTo(96, -390); ctx.lineTo(100, -455); ctx.stroke();
    // tray with a glass
    ctx.fillStyle = "#C9C2AE"; ctx.beginPath(); ctx.ellipse(100, -470, 78, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(244,238,220,.9)"; rrect(ctx, 80, -540, 34, 66, 6); ctx.fill(); ctx.fillStyle = C.gold; rrect(ctx, 84, -515, 26, 38, 4); ctx.fill();
    ctx.restore();
  }
  function clockFace(ctx, x, y, r, sweep, alpha) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
    // the hour that has passed, as a green wedge
    if (sweep > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 14, -Math.PI / 2, -Math.PI / 2 + sweep * Math.PI * 2); ctx.closePath(); ctx.fillStyle = "rgba(43,227,138,.55)"; ctx.fill(); }
    ctx.fillStyle = C.ink; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * (r - 26), Math.sin(a) * (r - 26), i % 3 ? 5 : 9, 0, 7); ctx.fill(); }
    ctx.lineCap = "round"; ctx.strokeStyle = C.ink; ctx.lineWidth = 12;
    const a = -Math.PI / 2 + sweep * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (r - 34), Math.sin(a) * (r - 34)); ctx.stroke();
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-Math.PI / 2 + sweep * Math.PI / 6) * (r * 0.5), Math.sin(-Math.PI / 2 + sweep * Math.PI / 6) * (r * 0.5)); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    ctx.restore();
  }
  function padlock(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.lineWidth = 16; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.arc(0, -40, 34, Math.PI, 0); ctx.lineTo(34, -10); ctx.moveTo(-34, -40); ctx.lineTo(-34, -10); ctx.stroke();
    rrect(ctx, -52, -18, 104, 80, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 14, 11, 0, 7); ctx.fill(); ctx.fillRect(-5, 14, 10, 26);
    ctx.restore();
  }

  // ---------- Buck: the tip. He waits by the jar, sits on top as the "bonus", then dives in ----------
  function buck(ctx, t) {
    const s = 0.3;
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    let x, y, run = false, flip = true, look = [0.7, -0.3], tilt = -0.1;
    const enter = tw(t, 0, 0.9, ease.easeCubicOut);
    x = lerp(1200, BX, enter); y = BY; run = enter < 1;
    y -= hop(T.tips - 0.05, 60) + hop(T.ttips - 0.05, 40) + hop(T.diff, 30) + hop(T.tip - 0.05, 50);
    if (t > T.froze && t < T.states) { x += Math.sin(t * 60) * 4 * (1 - clamp((t - T.froze) / 1.2)); } // a shiver when it freezes
    // "a bonus on top": up onto the jar's rim
    const up = tw(t, T.bonus - 0.25, T.bonus + 0.3), ON = [JX + 40, JTOP - 78];
    if (up > 0) { x = lerp(x, ON[0], up); y = lerp(y, ON[1], up) - 120 * Math.sin(Math.PI * up); run = up < 1; look = [-0.6, 0.6]; }
    // "it pays": into the jar
    const dive = tw(t, T.pays - 0.12, T.pays + 0.3, ease.easeQuadIn);
    let alpha = 1;
    if (dive > 0) { y = lerp(ON[1], GAPC + 80, dive); tilt = -0.1 - 1.3 * dive; alpha = 1 - clamp((dive - 0.6) / 0.4); }
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha = alpha;
    drawBuck(ctx, x, y, { s, t, run, look, flip, tilt });
    ctx.restore();
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n71, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const beatBumps = [T.n213, T.n725, T.froze, T.full, T.texas, T.diff, T.h213].reduce((s, k) => s + bump(t, k - 0.05, 0.45), 0);
    const z = 1 + 0.014 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * beatBumps + 0.06 * bump(t, T.n71, 0.5) + 0.04 * win(t, T.reveal, D + 1, 0.8, 0.3);
    // a slow camera drift toward what each beat is about
    const fx = lerp(0, -20, win(t, T.hour, T.reveal, 0.6, 0.6)) + 18 * Math.sin(t * 0.35);
    const fy = lerp(0, 30, win(t, T.frozen, T.topup, 0.6, 0.6)) + 30 * win(t, T.reveal, D + 1, 0.6, 0.3);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540 + fx, -960 + fy);

    if (!bare) headline(ctx, "A WAITER'S MINIMUM WAGE", "$2.13 AN HOUR", 1, { k2: 1 + 0.08 * bump(t, T.n213) });

    waiter(ctx, t);

    // ----- the jar -----
    jarBack(ctx);
    const gl = greenLevel(t);
    fillRect(ctx, yOf(gl), JBOT, C.green);
    coins(ctx, t);
    if (topupA(t) > 0 && topupK(t) > 0) { const c = yOf(COIN_TOP), y0 = lerp(c, JTOP, topupK(t)); fillRect(ctx, y0, c, C.green, topupA(t)); }
    const gk = goldK(t);
    if (gk > 0) fillRect(ctx, lerp(Y213, JTOP, gk), Y213, C.gold);
    // the $2.13 level, with its amount centred in the green
    const levelA = 1 - win(t, T.full - 0.1, T.texas + 0.5, 0.3, 0.3);
    if (levelA > 0) {
      const k = 1 + 0.15 * bump(t, T.n213, 0.45) + 0.12 * bump(t, T.f213, 0.4) + 0.12 * bump(t, T.s213, 0.4) + 0.15 * bump(t, T.h213, 0.45);
      const lab = win(t, T.restP - 0.05, D + 1, 0.2, 0.2);
      const cy = (Y213 + JBOT) / 2;
      ctx.save(); ctx.globalAlpha = levelA; ctx.translate(JX, cy - 22 * lab); ctx.scale(k, k);
      text(ctx, "$2.13", 0, 0, { font: FONT, size: 104, fill: C.white, stroke: C.ink, sw: 16 });
      ctx.restore();
      if (lab > 0) text(ctx, "RESTAURANT", JX, cy + 62, { font: FONT, size: 40, fill: C.ink, alpha: lab * levelA, ls: 2 });
    }
    // the $7.25 line at the top of the jar
    const lineA = tw(t, T.n725 - 0.15, T.n725 + 0.2);
    if (lineA > 0) {
      ctx.save(); ctx.globalAlpha = lineA; ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([24, 16]); ctx.lineDashOffset = -t * 40;
      ctx.beginPath(); ctx.moveTo(JX - JW / 2 + 8, JTOP); ctx.lineTo(JX + JW / 2 - 8, JTOP); ctx.stroke(); ctx.restore();
      chip(ctx, "$7.25", 190, JTOP + 40, lineA * (0.8 + 0.2 * pop(t, T.n725 - 0.15, 0.3)) * (1 + 0.1 * bump(t, T.n725, 0.4)), { size: 54 });
    }
    // the gap: flashes when it is named
    const gapA = win(t, T.tips - 0.1, T.frozen + 0.2, 0.2, 0.3);
    if (gapA > 0) {
      ctx.save(); ctx.globalAlpha = gapA * (0.6 + 0.4 * Math.sin(t * 7) ** 2); ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.lineDashOffset = t * 50;
      rrect(ctx, JX - JW / 2 + 22, JTOP + 16, JW - 44, Y213 - JTOP - 32, 20); ctx.stroke(); ctx.restore();
      // tip coins drift in as "tips" is said
      for (let i = 0; i < 3; i++) {
        const k = pop(t, T.tips - 0.1 + i * 0.12, 0.35), x = JX - 110 + i * 110, y = GAPC + Math.sin(t * 3 + i) * 12;
        if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha = gapA; ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
        text(ctx, "$", 0, 3, { font: FONT, size: 52, fill: C.ink }); ctx.restore();
      }
    }
    // the year: 1991, 1996, then frozen while the years run on to 2026
    const yrA = win(t, T.y1991 - 0.1, T.states - 0.05, 0.15, 0.25);
    if (yrA > 0) {
      let yr = t < T.y1996 - 0.05 ? 1991 : 1996;
      if (t > T.froze + 0.3) yr = Math.round(lerp(1996, 2026, tw(t, T.froze + 0.3, B.frozen.end + 0.1, ease.easeCubicIn)));
      const k = 0.8 + 0.2 * pop(t, T.y1991 - 0.1, 0.3) + 0.12 * bump(t, T.y1996 - 0.05, 0.35);
      ctx.save(); ctx.translate(JX, GAPC - 40); ctx.scale(k, k);
      text(ctx, String(yr), 0, 0, { font: FONT, size: 140, fill: C.white, alpha: yrA, stroke: C.ink, sw: 18 });
      ctx.restore();
    }
    padlock(ctx, JX + JW / 2 - 20, Y213 + 6, pop(t, T.froze - 0.1, 0.35) * win(t, T.froze - 0.1, T.full - 0.1, 0.05, 0.3) * (1 + 0.15 * bump(t, T.froze, 0.4)));
    // frost on the $2.13 surface while it is frozen
    const frost = win(t, T.froze - 0.05, T.full - 0.1, 0.3, 0.3);
    if (frost > 0) { ctx.save(); ctx.globalAlpha = 0.75 * frost; ctx.fillStyle = C.paper; for (let i = 0; i < 9; i++) { const x = JX - JW / 2 + 30 + i * 45; ctx.beginPath(); ctx.moveTo(x - 14, Y213); ctx.lineTo(x, Y213 + 26 + (i % 3) * 8); ctx.lineTo(x + 14, Y213); ctx.closePath(); ctx.fill(); } ctx.fillRect(JX - JW / 2 + 6, Y213 - 6, JW - 12, 12); ctx.restore(); }
    // the state, one at a time
    const stA = win(t, T.states - 0.05, T.topup - 0.05, 0.15, 0.25);
    if (stA > 0) {
      const name = t < T.texas - 0.05 ? "CALIFORNIA" : t < T.alabama - 0.05 ? "TEXAS" : "ALABAMA";
      const t0 = name === "CALIFORNIA" ? T.states - 0.05 : name === "TEXAS" ? T.texas - 0.05 : T.alabama - 0.05;
      chip(ctx, name, JX, JTOP + 130, stA * (0.75 + 0.25 * pop(t, t0, 0.3)), { size: 58, bg: C.paper, fg: C.ink, edge: "rgba(0,0,0,0)" });
    }
    // the clock of one hour
    const clA = win(t, T.hour - 0.05, T.restP - 0.1, 0.2, 0.3);
    clockFace(ctx, JX, GAPC, 150 * (0.8 + 0.2 * pop(t, T.hour - 0.05, 0.3)), tw(t, T.one - 0.05, T.pay + 0.1, ease.easeCubicInOut), clA);
    // the hidden slice: a gold "?" waits in the empty part from the restaurant's part until the last word
    const qA = clamp((t - T.restP + 0.05) / 0.25) * (1 - clamp((t - T.n71 + 0.05) / 0.1));
    if (qA > 0) { const qs = (0.75 + 0.25 * pop(t, T.restP - 0.05, 0.3)) * (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.2 * bump(t, T.tip, 0.5)); text(ctx, "?", JX, GAPC, { font: FONT, size: 230 * qs, fill: gk > 0.3 ? C.white : C.gold, alpha: qA, stroke: C.ink, sw: 18 }); }
    if (t >= T.n71 - 0.05) { const k = 0.6 + 0.4 * pop(t, T.n71 - 0.05, 0.3); ctx.save(); ctx.translate(JX, GAPC); ctx.scale(k, k); text(ctx, `${SHARE}%`, 0, 0, { font: FONT, size: 170, fill: C.white, stroke: C.ink, sw: 20 }); ctx.restore(); }
    if (gk > 0) { ctx.save(); ctx.globalAlpha = gk * (0.5 + 0.3 * Math.sin(t * 6)); jarPath(ctx); ctx.shadowColor = C.gold; ctx.shadowBlur = 60; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
    jarFront(ctx, t);

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n213, type: "pop" },
    { t: T.n725 - 0.1, type: "swish" }, { t: T.n725, type: "thud" }, { t: T.tips - 0.1, type: "pop" }, { t: T.tips + 0.02, type: "pop" }, { t: T.tips + 0.14, type: "pop" },
    { t: T.y1991 - 0.1, type: "pop" }, { t: T.y1996 - 0.05, type: "pop" }, { t: T.froze - 0.1, type: "thud" }, { t: T.froze + 0.3, type: "rise", dur: 0.8 },
    { t: T.states - 0.05, type: "swish" }, { t: T.full - 0.1, type: "rise", dur: 0.5 }, { t: T.texas - 0.05, type: "swish" }, { t: T.alabama - 0.05, type: "swish" }, { t: T.s213, type: "pop" },
    { t: T.ttips - 0.05, type: "rise", dur: 0.6 }, { t: T.short + 0.1, type: "thud" }, { t: T.make - 0.1, type: "rise", dur: 0.5 },
    { t: T.hour - 0.05, type: "swish" }, { t: T.one, type: "whoosh", dur: 0.6 }, { t: T.restP - 0.05, type: "pop" }, { t: T.h213, type: "pop" },
    { t: T.bonus - 0.25, type: "swish" }, { t: T.pays - 0.12, type: "whoosh", dur: 0.4 }, { t: T.pays + 0.05, type: "rise", dur: Math.max(0.4, T.n71 - T.pays - 0.15) }, { t: T.n71 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
