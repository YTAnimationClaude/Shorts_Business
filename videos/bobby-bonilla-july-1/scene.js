// The Mets pay a retired player $1.19 million every July 1 (The Deal).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story of the money: one check (the July 1 payment) -> 2000: the release and the $5.9 million owed (a bag) ->
// the deal: the bag goes into a safe marked "?" (where the money waited), nothing until 2011, then 25 checks, 8% ->
// 25 checks light up 2011..2035 -> the 25 checks stacked against the $5.9 million, to scale -> 1999 to 2035, age 72 ->
// back to the safe: "?" until the last word, then BERNIE MADOFF.
// Scale:
//   Total beat: one check = 26 px of stack; 25 checks = 650 px ($29.83 million); the $5.9 million bar = 5.9 / 1.193248 x 26 = 128.6 px.
//   Timeline in the deal beat: 2000 at x=110, 2035 at x=900, 22.57 px per year; the 25 checks stand at 2011..2035.
// Arithmetic: 5.9 x 1.08^10 = 12.738 million; x 0.08 / (1 - 1.08^-25) = 1.19325 million a year = $1,193,248.20.
//   25 x 1,193,248.20 = 29,831,205 -> "about $29.8 million"; 29.83 / 5.9 = 5.06 -> "five times". Born Feb 23, 1963 -> 72 on July 1, 2035.
// No Mets logo, uniform or team colors: the jersey is a plain cream shirt with the player's name; the team is plain text on the check.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const RED = "#D8362C"; // red that reads on paper
const BASE = 1240, SLAB = 24, BAR_OWED = (5.9 / 1.193248) * SLAB; // total beat, to scale
const TL = { x0: 110, x1: 900, y: 1150, y0: 2000, y1: 2035 };
const yx = (yr) => lerp(TL.x0, TL.x1, (yr - TL.y0) / (TL.y1 - TL.y0));
const money = (v) => "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ri = new RegExp(re.source, "i"), ws = B[id].words.filter((w) => ri.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    mets: wt("hook", /Mets/), retired: wt("hook", /retired/), player: wt("hook", /player/), n119: wt("hook", /1\.19/), million: wt("hook", /million/), july: wt("hook", /July/), one: wt("hook", /^1/),
    cut: B.cut.start, y2000: wt("cut", /2000/), released: wt("cut", /released/), bonilla: wt("cut", /Bonilla/), owed: wt("cut", /owed/), n59: wt("cut", /5\.9/), m59: wt("cut", /million/),
    deal: B.deal.start, dealW: wt("deal", /deal/), nothing: wt("deal", /nothing/), y2011: wt("deal", /2011/), n25: wt("deal", /^25/), checksW: wt("deal", /checks/), p8: wt("deal", /8%/), interest: wt("deal", /interest/),
    checks: B.checks.start, every: wt("checks", /every/), c2011: wt("checks", /2011/), c2035: wt("checks", /2035/), bon2: wt("checks", /Bonilla/), c119: wt("checks", /1\.19/), cmil: wt("checks", /million/),
    total: B.total.start, n298: wt("total", /29\.8/), tmil: wt("total", /million/), five: wt("total", /five/), times: wt("total", /times/), owed2: wt("total", /owed/),
    age: B.age.start, played: wt("age", /played/), y1999: wt("age", /1999/), lastCheck: wt("age", /check/), comes: wt("age", /comes/), n72: wt("age", /72/),
    why: B.why.start, whyW: wt("why", /why/), agree: wt("why", /agree/), w8: wt("why", /8%/),
    reveal: B.reveal.start, owners: wt("reveal", /owners/), reportedly: wt("reveal", /reportedly/), moneyW: wt("reveal", /money/), earn: wt("reveal", /earn/), more: wt("reveal", /more/), bernie: wt("reveal", /Bernie/), madoff: wt("reveal", /Madoff/),
  };
  // when each of the 25 checks lights up in the checks beat (2011 on "every" .. 2035 just after "2035")
  const lightT = (i) => lerp(T.every - 0.05, T.c2035 + 0.35, i / 24);
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const out = ease.easeCubicOut, back = ease.easeBackOut;

  // ---------- art ----------
  /** A signature scribble drawn left to right with k. */
  function scribble(ctx, x, y, w, seed, k, color = C.ink) {
    if (k <= 0) return;
    const n = 36, m = Math.max(2, Math.floor(n * clamp(k)));
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i < m; i++) {
      const u = i / (n - 1), px = x - w / 2 + u * w + Math.sin(u * 29 + seed) * 9, py = y + Math.sin(u * 17 + seed * 2) * 18 * (1 - Math.abs(u - 0.4)) + Math.cos(u * 6 + seed) * 6;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke(); ctx.restore();
  }
  /** The July 1 check, 900 x 420, centred on (x, y). o: { amountK (0..1 count-up), amtPop, dateK, sigK } */
  function bigCheck(ctx, x, y, s, rot, o = {}) {
    const w = 900, h = 420;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 24); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(43,227,138,.9)"; rrect(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 14); ctx.stroke();
    text(ctx, "THE METS", -w / 2 + 60, -h / 2 + 80, { font: FONT, size: 44, fill: C.ink, align: "left", ls: 2 });
    const dk = o.dateK ?? 1;
    if (dk > 0) { // date field, top right
      ctx.save(); ctx.translate(w / 2 - 170, -h / 2 + 80); ctx.scale(dk, dk);
      text(ctx, "JULY 1", 0, 0, { font: FONT, size: 52, fill: RED, ls: 2 });
      ctx.fillStyle = "rgba(3,16,11,.5)"; ctx.fillRect(-120, 34, 240, 4);
      ctx.restore();
    }
    // the amount box, centred on the check
    const ak = o.amountK ?? 1;
    ctx.save(); ctx.scale(o.amtPop ?? 1, o.amtPop ?? 1);
    rrect(ctx, -380, -70, 760, 140, 16); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    if (ak > 0) text(ctx, money(1193248.2 * ak), 0, 4, { font: FONT, size: 86, fill: C.ink });
    ctx.restore();
    ctx.fillStyle = "rgba(3,16,11,.55)"; ctx.fillRect(w / 2 - 360, h / 2 - 66, 300, 4);
    scribble(ctx, w / 2 - 210, h / 2 - 96, 240, 1.7, o.sigK ?? 1, "#1C4A8A");
    ctx.restore();
  }
  /** A small check card (one of the 25), w x h centred; lit 0..1 turns it from dim to bright. */
  function card(ctx, x, y, w, h, lit, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x - w / 2, y - h / 2, w, h, Math.min(10, w * 0.2));
    ctx.fillStyle = lit > 0.5 ? C.paper : "rgba(244,238,220,.16)"; ctx.fill();
    ctx.lineWidth = Math.max(2.5, w * 0.03); ctx.strokeStyle = lit > 0.5 ? C.green : "rgba(255,255,255,.25)"; ctx.stroke();
    if (w > 60 && lit > 0.5) { // a hint of a check: amount box and a signature line
      ctx.fillStyle = "rgba(43,227,138,.85)"; rrect(ctx, x - w * 0.28, y - h * 0.16, w * 0.56, h * 0.3, 5); ctx.fill();
      ctx.fillStyle = "rgba(3,16,11,.45)"; ctx.fillRect(x + w * 0.05, y + h * 0.26, w * 0.32, 3);
    }
    ctx.restore();
  }
  /** Plain cream jersey seen from the back with the player's name. No team logo or colours. */
  function jersey(ctx, x, y, s, nameK) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
    ctx.beginPath();
    ctx.moveTo(-110, -230); ctx.quadraticCurveTo(0, -190, 110, -230); // collar
    ctx.lineTo(300, -150); ctx.lineTo(340, 0); ctx.lineTo(220, 30); ctx.lineTo(210, -40); // right sleeve
    ctx.lineTo(210, 260); ctx.lineTo(-210, 260); ctx.lineTo(-210, -40); // body
    ctx.lineTo(-220, 30); ctx.lineTo(-340, 0); ctx.lineTo(-300, -150); ctx.closePath(); // left sleeve
    ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.25)"; ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(0, 258); ctx.stroke(); // seam
    if (nameK > 0) text(ctx, "BONILLA", 0, -120, { font: FONT, size: 74 * (0.9 + 0.1 * nameK), fill: C.ink, ls: 4, alpha: clamp(nameK * 2) });
    // hanger
    ctx.lineWidth = 8; ctx.strokeStyle = "#B9B2A0"; ctx.beginPath(); ctx.moveTo(-150, -222); ctx.lineTo(0, -290); ctx.lineTo(150, -222); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -318, 26, Math.PI * 0.9, Math.PI * 2.3); ctx.stroke();
    ctx.restore();
  }
  function stampRed(ctx, x, y, k, str) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16); ctx.scale(k, k);
    const w = measure(ctx, str, FONT, 78, 4) + 90;
    rrect(ctx, -w / 2, -66, w, 132, 16); ctx.fillStyle = "rgba(216,54,44,.12)"; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size: 78, fill: C.red, ls: 4 });
    ctx.restore();
  }
  /** Money bag with its amount centred on it. */
  function bag(ctx, x, y, s, labelK) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.moveTo(-70, -150); ctx.quadraticCurveTo(0, -120, 70, -150); ctx.lineTo(40, -95);
    ctx.bezierCurveTo(230, -40, 230, 190, 0, 190); ctx.bezierCurveTo(-230, 190, -230, -40, -40, -95); ctx.closePath();
    ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 12; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.moveTo(-48, -98); ctx.quadraticCurveTo(0, -84, 48, -98); ctx.stroke(); // tie
    text(ctx, "$", 0, 30, { font: FONT, size: 150, fill: C.ink, alpha: 0.22 });
    ctx.restore();
    if (labelK > 0) { // label on a dark plate across the bag, centred
      ctx.save(); ctx.translate(x, y + 50 * s); ctx.scale(labelK * Math.min(1, s / 0.9), labelK * Math.min(1, s / 0.9));
      rrect(ctx, -140, -78, 280, 156, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gold; ctx.stroke();
      text(ctx, "$5.9", 0, -22, { font: FONT, size: 78, fill: C.gold });
      text(ctx, "MILLION", 0, 42, { font: FONT, size: 40, fill: C.white, ls: 3 });
      ctx.restore();
    }
  }
  /** The safe the money waits in. face: "?" until the last word, then the name. flip 0..1 squashes the face plate for the turn. */
  function safe(ctx, x, y, s, t, { open = 0, face = "?", flip = 1, glow = 0, badge = 0, arrow = 0 } = {}) {
    if (s <= 0) return;
    const w = 440, h = 440;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow > 0) { ctx.save(); ctx.globalAlpha = glow * (0.55 + 0.25 * Math.sin(t * 7)); ctx.shadowColor = C.gold; ctx.shadowBlur = 80; rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.fillStyle = "rgba(255,197,61,.25)"; ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.fillStyle = "#1E2B26"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; rrect(ctx, -w / 2, -h / 2, w, h, 40); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,197,61,.75)"; rrect(ctx, -w / 2 + 26, -h / 2 + 26, w - 52, h - 52, 26); ctx.stroke();
    // feet
    ctx.fillStyle = C.ink; rrect(ctx, -w / 2 + 40, h / 2 - 6, 70, 30, 8); ctx.fill(); rrect(ctx, w / 2 - 110, h / 2 - 6, 70, 30, 8); ctx.fill();
    // face plate: "?" or the answer, centred
    const fw = 340 * Math.max(0.02, flip), fh = 250;
    rrect(ctx, -fw / 2, -fh / 2 - 6, fw, fh, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke();
    if (flip > 0.15) {
      ctx.save(); ctx.scale(flip, 1);
      if (face === "?") text(ctx, "?", 0, 0, { font: FONT, size: 190 * (1 + 0.04 * Math.sin(t * 4)), fill: C.gold });
      else { text(ctx, face[0], 0, -60, { font: FONT, size: 66, fill: C.white, ls: 3 }); text(ctx, face[1], 0, 34, { font: FONT, size: Math.min(96, 96 * 300 / measure(ctx, face[1], FONT, 96)), fill: C.gold }); }
      ctx.restore();
    }
    // dial
    ctx.save(); ctx.translate(0, h / 2 - 66); ctx.rotate(t * 0.8 + open * 6);
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(-3, -24, 6, 16); ctx.restore();
    // 8% badge, top right corner
    if (badge > 0) {
      ctx.save(); ctx.translate(w / 2 - 20, -h / 2 + 10); ctx.scale(badge, badge);
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
      text(ctx, "8%", 0, 4, { font: FONT, size: 78, fill: C.ink });
      ctx.restore();
      if (arrow > 0) { // "earn more": a green arrow rising from the badge
        ctx.save(); ctx.translate(w / 2 + 70, 150); ctx.globalAlpha *= clamp(arrow * 2);
        const len = 150 * arrow;
        ctx.fillStyle = C.green; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -len); ctx.lineTo(-56, -len); ctx.lineTo(0, -len - 64); ctx.lineTo(56, -len); ctx.lineTo(22, -len); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function baseball(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = RED; ctx.lineWidth = 6;
    [-1, 1].forEach((sd) => {
      ctx.beginPath(); ctx.arc(sd * r * 1.25, 0, r * 0.85, Math.PI - 0.95, Math.PI + 0.95); if (sd < 0) { ctx.beginPath(); ctx.arc(-r * 1.25, 0, r * 0.85, -0.95, 0.95); }
      ctx.stroke();
    });
    ctx.restore();
  }
  function plate(ctx, str, x, y, k, { size = 70, fill = C.gold, bg = C.ink, edge = C.gold } = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const w = measure(ctx, str, FONT, size, 1) + size * 0.9, h = size * 1.55;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = bg; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = edge; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size, fill, ls: 1 });
    ctx.restore();
  }

  // ---------- layout of the 25 checks in each beat ----------
  const GRID = (i) => { const c = i % 5, r = Math.floor(i / 5); return [540 + (c - 2) * 184, 740 + r * 100]; }; // checks beat: 5 x 5, card 170 x 86
  const LINE = (i) => [yx(2011 + i), TL.y - 40]; // deal beat: one sliver per year on the timeline
  const STACK = (i) => [680, BASE - SLAB / 2 - i * SLAB]; // total beat: stacked to scale

  function buck(ctx, t) {
    let x, y = 1335, s = 0.26, run = false, look = [0.7, -0.6], flip = false;
    const hop = (t0, d = 0.35, hgt = 40) => hgt * Math.sin(Math.PI * clamp((t - t0) / d));
    if (t < T.cut) { // runs in to the check
      x = lerp(-90, 170, tw(t, 0, 1.1, out)); run = t < 1.1;
      y -= hop(T.n119, 0.4, 55) + hop(T.july, 0.35, 40);
    } else if (t < T.deal) { // toward the bag he was owed
      const k = tw(t, T.owed - 0.2, T.owed + 0.5); x = lerp(170, 420, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.released, 0.35, 30) + hop(T.n59 + 0.1, 0.45, 60); look = [0.9, -0.5];
    } else if (t < T.checks) { // follows the bag to the safe, then waits at 2011
      const k = tw(t, T.nothing - 0.1, T.y2011 + 0.3); x = lerp(420, 230, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.n25, 0.35, 40) + hop(T.p8, 0.4, 50); look = [0.6, -0.8];
    } else if (t < T.total) { // runs along under the checks as they light up
      const k = tw(t, T.every - 0.1, T.c2035 + 0.4); x = lerp(230, 850, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.c119, 0.45, 60); look = [0.6, -0.8];
    } else if (t < T.age) { // beside the tall stack
      const k = tw(t, T.total, T.total + 0.5); x = lerp(850, 880, k); run = k > 0.02 && k < 0.98;
      y -= hop(T.n298, 0.4, 50) + hop(T.five, 0.45, 60); look = [-0.6, -0.8]; flip = true;
    } else if (t < T.why) { // walks from 1999 to 2035
      const k = tw(t, T.lastCheck - 0.2, T.n72); x = lerp(880 - 0, 230, tw(t, T.age, T.age + 0.6)); x = lerp(x, 760, k); run = (t > T.age && t < T.age + 0.6) || (k > 0.02 && k < 0.98); flip = t < T.age + 0.6;
      y -= hop(T.y1999, 0.35, 40) + hop(T.n72, 0.45, 60);
    } else { // in front of the safe, looking up at it
      const k = tw(t, T.why, T.why + 0.6); x = lerp(760, 200, k); run = k > 0.02 && k < 0.98; flip = run;
      y -= hop(T.w8, 0.35, 40) + hop(T.madoff, 0.35, 80); look = [0.7, -0.9];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n119, 0.35) + 0.8 * bump(t, T.released, 0.35) + 0.7 * bump(t, T.n59, 0.3) + 0.6 * bump(t, T.nothing, 0.3) + 0.6 * bump(t, T.p8, 0.3) + 0.8 * bump(t, T.five, 0.35) + 0.7 * bump(t, T.n72, 0.35) + 1.3 * bump(t, T.madoff, 0.45);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.retired, 0.35) + bump(t, T.n119) + bump(t, T.july) + bump(t, T.y2000) + bump(t, T.bonilla) + bump(t, T.n59) + bump(t, T.nothing) + bump(t, T.n25) + bump(t, T.p8) + bump(t, T.c2035) + bump(t, T.c119) + bump(t, T.n298) + bump(t, T.five) + bump(t, T.y1999) + bump(t, T.n72) + bump(t, T.w8) + bump(t, T.more, 0.35) + 1.5 * bump(t, T.madoff, 0.6));
    // a slow camera drift that changes direction on every beat
    const drift = keys(t, [[0, [0, 0]], [T.cut, [0, -10]], [T.deal, [8, 0]], [T.checks, [-8, 6]], [T.total, [6, -6]], [T.age, [-6, 0]], [T.why, [0, 8]], [D, [0, -12]]]);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx + drift[0], 960 + sy + drift[1]); ctx.scale(z, z); ctx.translate(-540, -960);

    // the title as the headline, in three lines so it stays big: white premise, then the gold figure and the date
    text(ctx, "THE METS PAY A RETIRED PLAYER", 540, 222, { font: FONT, size: Math.min(80, 80 * 980 / measure(ctx, "THE METS PAY A RETIRED PLAYER", FONT, 80)), fill: C.white, stroke: C.ink, sw: 16, shadow: {} });
    [["$1.19 MILLION", 330, T.n119], ["EVERY JULY 1", 448, T.july]].forEach(([str, y, t0]) => {
      ctx.save(); ctx.translate(540, y); const k = 1 + 0.08 * bump(t, t0); ctx.scale(k, k);
      text(ctx, str, 0, 0, { font: FONT, size: Math.min(118, 118 * 980 / measure(ctx, str, FONT, 118)), fill: C.gold, stroke: C.ink, sw: 16, shadow: {} });
      ctx.restore();
    });

    // ===== hook: the July 1 check =====
    const ck = 1 - tw(t, T.cut - 0.15, T.cut + 0.3);
    if (ck > 0) {
      const away = 1 - ck;
      const amtPop = 1 + 0.08 * bump(t, T.n119 + 0.4, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(ck * 1.4);
      bigCheck(ctx, lerp(540, 1000, away) + Math.sin(t * 1.3) * 4, lerp(830, 520, away) + Math.cos(t * 1.1) * 5, (0.97 + 0.04 * bump(t, T.player, 0.4)) * (1 - 0.5 * away), -0.03 + 0.012 * Math.sin(t) + 0.3 * away, {
        amountK: t < T.n119 - 0.05 ? 0 : tw(t, T.n119 - 0.05, T.million + 0.15, out), amtPop,
        dateK: pop(t, T.july - 0.05, 0.3), sigK: tw(t, 0.2, 1.4),
      });
      ctx.restore();
    }

    // ===== cut: 2000, released, owed $5.9 million =====
    const jA = win(t, T.cut - 0.1, T.deal + 0.1, 0.25, 0.3);
    if (jA > 0) {
      const enter = tw(t, T.cut - 0.1, T.cut + 0.45, out), aside = tw(t, T.owed - 0.15, T.owed + 0.35);
      const jx = lerp(540, 270, aside), jy = lerp(1500, 900, enter) + Math.sin(t * 1.4) * 5, js = lerp(1.05, 0.62, aside) * (1 + 0.04 * bump(t, T.bonilla, 0.4));
      ctx.save(); ctx.globalAlpha = jA;
      jersey(ctx, jx, jy, js, pop(t, T.bonilla - 0.1, 0.3) || clamp((t - T.cut) * 2));
      stampRed(ctx, jx, jy + 120 * js, pop(t, T.released - 0.03, 0.22) * js * 1.15, "RELEASED");
      ctx.restore();
      const yk = pop(t, T.y2000 - 0.05, 0.28) * (1 - tw(t, T.owed - 0.2, T.owed + 0.1));
      if (yk > 0) plate(ctx, "2000", 190, 600, yk * (1 + 0.08 * bump(t, T.y2000 + 0.2, 0.4)), { size: 72 });
    }
    // ===== deal: the safe, the empty years, 25 checks, 8% =====
    const sA1 = win(t, T.deal - 0.05, T.checks + 0.05, 0.3, 0.3);
    const tlA = win(t, T.nothing - 0.1, T.checks + 0.1, 0.25, 0.3);
    if (sA1 > 0) {
      const sk = pop(t, T.deal - 0.05, 0.35) * (1 + 0.05 * bump(t, T.nothing + 0.35, 0.4) + 0.05 * bump(t, T.interest, 0.4));
      ctx.save(); ctx.globalAlpha = sA1;
      safe(ctx, 540, 805 + Math.sin(t * 1.2) * 5, 0.9 * sk, t, { glow: tw(t, T.interest - 0.2, T.interest + 0.3), badge: pop(t, T.p8 - 0.05, 0.3) * (1 + 0.1 * bump(t, T.p8 + 0.25, 0.4)) });
      ctx.restore();
    }
    // the bag: drops in on "owed", rides into the safe on "nothing"
    const bagIn = t >= T.owed - 0.1 && t < T.y2011 + 0.2;
    if (bagIn) {
      const drop = tw(t, T.owed - 0.1, T.owed + 0.35, ease.easeBounceOut), into = tw(t, T.nothing - 0.1, T.nothing + 0.4, ease.easeCubicIn);
      const side = tw(t, T.deal - 0.1, T.deal + 0.4); // makes room for the safe when the deal starts
      const bx = lerp(lerp(770, 850, side), 540, into), by = lerp(lerp(lerp(600, 900, drop), 1060, side), 805, into), bs = lerp(0.95 * (1 + 0.08 * bump(t, T.n59, 0.4)) * (1 - 0.3 * side), 0.15, into);
      ctx.save(); ctx.globalAlpha = 1 - tw(t, T.nothing + 0.25, T.nothing + 0.4);
      bag(ctx, bx, by, bs, pop(t, T.n59 - 0.05, 0.3) * clamp(1 - into * 3));
      ctx.restore();
    }

    if (tlA > 0) {
      ctx.save(); ctx.globalAlpha = tlA;
      // the empty years 2000..2011, drawn as the line grows
      const g1 = tw(t, T.nothing - 0.05, T.y2011 + 0.05);
      ctx.lineCap = "round"; ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,255,255,.28)";
      ctx.beginPath(); ctx.moveTo(TL.x0, TL.y); ctx.lineTo(lerp(TL.x0, yx(2011), g1), TL.y); ctx.stroke();
      text(ctx, "2000", TL.x0 + 10, TL.y + 62, { font: FONT, size: 46, fill: C.white, alpha: clamp(g1 * 4), stroke: C.ink, sw: 10 });
      const y11 = pop(t, T.y2011 - 0.05, 0.28);
      if (y11 > 0) text(ctx, "2011", yx(2011), TL.y + 62, { font: FONT, size: 46 * y11, fill: C.gold, stroke: C.ink, sw: 10 });
      // the paying years 2011..2035, one check each
      const g2 = tw(t, T.n25 - 0.1, T.checksW + 0.1);
      if (g2 > 0) {
        ctx.lineWidth = 14; ctx.strokeStyle = C.green; ctx.beginPath(); ctx.moveTo(yx(2011), TL.y); ctx.lineTo(lerp(yx(2011), yx(2035), g2), TL.y); ctx.stroke();
        for (let i = 0; i < 25; i++) {
          const k = pop(t, lerp(T.n25 - 0.1, T.checksW, i / 24), 0.25); if (k <= 0) continue;
          const [cx, cy] = LINE(i); card(ctx, cx, cy, 17 * k, 58 * k, 1);
        }
        const y35 = pop(t, T.checksW - 0.05, 0.28);
        if (y35 > 0) text(ctx, "2035", yx(2035) - 20, TL.y + 62, { font: FONT, size: 46 * y35, fill: C.white, stroke: C.ink, sw: 10 });
      }
      ctx.restore();
    }

    // ===== checks: 25 checks light up, 2011..2035 =====
    const gA = win(t, T.checks - 0.1, T.total + 0.6, 0.2, 0.2);
    if (t >= T.checks - 0.1 && t < T.age) {
      const fly = tw(t, T.checks - 0.1, T.checks + 0.5, out);
      const toStack = tw(t, T.total - 0.05, T.total + 0.6, ease.easeCubicInOut);
      for (let i = 0; i < 25; i++) {
        const [lx, ly] = LINE(i), [gx, gy] = GRID(i), [sx2, sy2] = STACK(i);
        const lit = t >= lightT(i) ? 1 : 0, lk = bump(t, lightT(i), 0.3);
        const kk = clamp(fly * 1.3 - i * 0.012);
        let x = lerp(lx, gx, kk), y = lerp(ly, gy, kk), w = lerp(17, 170, kk), h = lerp(58, 86, kk);
        const sk = clamp(toStack * 1.25 - (24 - i) * 0.01);
        x = lerp(x, sx2, sk); y = lerp(y, sy2, sk); w = lerp(w, 220, sk); h = lerp(h, SLAB - 3, sk);
        card(ctx, x, y - 10 * lk, w * (1 + 0.12 * lk), h * (1 + 0.12 * lk), sk > 0.5 ? 1 : lit, 1 - tw(t, T.age - 0.2, T.age + 0.1));
      }
      // year counter above the grid
      const yrA = win(t, T.every - 0.15, T.total, 0.2, 0.25);
      if (yrA > 0) {
        const yr = t < lightT(0) ? 2011 : 2011 + Math.min(24, Math.max(0, Math.floor((t - lightT(0)) / ((lightT(24) - lightT(0)) / 24))));
        ctx.save(); ctx.globalAlpha = yrA; plate(ctx, `JULY 1, ${yr}`, 540, 598, 1 + 0.06 * bump(t, T.c2035, 0.35), { size: 62 }); ctx.restore();
      }
      const amA = win(t, T.c119 - 0.08, T.total + 0.05, 0.12, 0.25);
      if (amA > 0) { ctx.save(); ctx.globalAlpha = amA; plate(ctx, "$1.19 MILLION", 540, 1225, pop(t, T.c119 - 0.08, 0.3) * (1 + 0.08 * bump(t, T.cmil, 0.4)), { size: 70 }); ctx.restore(); }
    }

    // ===== total: 25 checks stacked against what they owed, to scale =====
    const tA = win(t, T.total - 0.05, T.age + 0.1, 0.2, 0.3);
    if (tA > 0) {
      ctx.save(); ctx.globalAlpha = tA;
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(150, BASE, 760, 6); // ground line
      const topY = BASE - 25 * SLAB;
      const lk = pop(t, T.n298 - 0.05, 0.3);
      if (lk > 0) text(ctx, `$${(29.8 * tw(t, T.n298 - 0.05, T.tmil + 0.2, out)).toFixed(1)} MILLION`, 680, topY - 60, { font: FONT, size: 64 * lk * (1 + 0.08 * bump(t, T.tmil, 0.4)), fill: C.gold, stroke: C.ink, sw: 12 });
      const ob = tw(t, T.five - 0.25, T.five + 0.25, back);
      if (ob > 0) {
        const hh = BAR_OWED * ob;
        ctx.save(); rrect(ctx, 340 - 110, BASE - hh, 220, hh, 10); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        text(ctx, "$5.9 MILLION", 330, BASE - hh - 50, { font: FONT, size: 50 * clamp(ob), fill: C.white, stroke: C.ink, sw: 10 });
      }
      const xk = pop(t, T.times - 0.1, 0.3);
      if (xk > 0) plate(ctx, "x5", 340, 860, xk * (1 + 0.1 * bump(t, T.owed2, 0.4)), { size: 110, fill: C.ink, bg: C.gold, edge: C.ink });
      ctx.restore();
    }

    // ===== age: 1999 to 2035, 72 =====
    const aA = win(t, T.age - 0.05, T.why + 0.05, 0.3, 0.3);
    if (aA > 0) {
      ctx.save(); ctx.globalAlpha = aA;
      const bk = pop(t, T.age, 0.4), roll = tw(t, T.age, T.age + 0.6, out);
      const lineK = tw(t, T.lastCheck - 0.2, T.n72 - 0.1);
      ctx.setLineDash([22, 18]); ctx.lineDashOffset = -t * 60; ctx.lineWidth = 10; ctx.strokeStyle = "rgba(255,255,255,.5)";
      if (lineK > 0) { ctx.beginPath(); ctx.moveTo(300, 860); ctx.lineTo(lerp(300, 780, lineK), 860); ctx.stroke(); }
      ctx.setLineDash([]);
      baseball(ctx, lerp(-100, 260, roll), 860 + Math.sin(t * 1.5) * 4, 110 * bk * (1 + 0.08 * bump(t, T.y1999, 0.4)), (1 - roll) * -6 + t * 0.2);
      const y99 = pop(t, T.y1999 - 0.05, 0.28);
      if (y99 > 0) text(ctx, "1999", 260, 1040, { font: FONT, size: 76 * y99, fill: C.white, stroke: C.ink, sw: 12 });
      const lc = pop(t, T.lastCheck - 0.1, 0.32);
      if (lc > 0) {
        card(ctx, 790, 860 + Math.cos(t * 1.4) * 4, 250 * lc, 130 * lc, 1);
        text(ctx, "2035", 790, 1040, { font: FONT, size: 76 * lc, fill: C.white, stroke: C.ink, sw: 12 });
      }
      const ak = pop(t, T.n72 - 0.05, 0.3);
      if (ak > 0) plate(ctx, "AGE 72", 790, 680, ak * (1 + 0.1 * bump(t, T.n72 + 0.2, 0.4)), { size: 72 });
      ctx.restore();
    }

    // ===== why + reveal: back to the safe; "?" until "Madoff" =====
    const sA2 = tw(t, T.why - 0.1, T.why + 0.3);
    if (sA2 > 0) {
      const flipK = tw(t, T.bernie - 0.12, T.bernie + 0.05); // squash the plate, then show the name
      const show = t >= T.bernie - 0.035;
      const flip = show ? tw(t, T.bernie - 0.035, T.bernie + 0.1, out) : 1 - flipK;
      const face = show ? ["BERNIE", t >= T.madoff - 0.03 ? "MADOFF" : ""] : "?";
      const sk = (0.75 + 0.25 * sA2) * (1 + 0.06 * bump(t, T.w8, 0.4) + 0.05 * bump(t, T.moneyW, 0.4) + 0.08 * bump(t, T.madoff, 0.5));
      ctx.save(); ctx.globalAlpha = clamp(sA2 * 1.5);
      safe(ctx, 540, 860 + Math.sin(t * 1.2) * 5, 1.1 * sk, t, {
        face, flip, glow: tw(t, T.madoff - 0.03, T.madoff + 0.15),
        badge: pop(t, T.agree - 0.05, 0.3) * (1 + 0.12 * bump(t, T.w8, 0.4)), arrow: tw(t, T.earn - 0.1, T.more + 0.25, out),
      });
      ctx.restore();
      // the money goes in on "money"
      const mk = tw(t, T.moneyW - 0.15, T.moneyW + 0.35, ease.easeCubicIn);
      if (mk > 0 && mk < 1) bag(ctx, lerp(900, 540, mk), lerp(1250, 880, mk) - Math.sin(Math.PI * mk) * 160, lerp(0.55, 0.12, mk), 0);
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.n119 - 0.05, type: "rise", dur: Math.max(0.4, T.million - T.n119 + 0.2) }, { t: T.july - 0.05, type: "pop" },
    { t: T.cut - 0.15, type: "whoosh", dur: 0.5 }, { t: T.y2000 - 0.05, type: "pop" }, { t: T.released - 0.03, type: "thud" }, { t: T.owed - 0.1, type: "swish" }, { t: T.owed + 0.2, type: "thud" }, { t: T.n59 - 0.05, type: "pop" },
    { t: T.deal - 0.05, type: "whoosh", dur: 0.4 }, { t: T.nothing - 0.1, type: "swish" }, { t: T.nothing + 0.35, type: "thud" }, { t: T.y2011 - 0.05, type: "pop" }, { t: T.n25 - 0.1, type: "rise", dur: Math.max(0.4, T.checksW - T.n25 + 0.1) }, { t: T.p8 - 0.05, type: "pop" },
    { t: T.checks - 0.1, type: "whoosh", dur: 0.5 }, { t: lightT(0), type: "rise", dur: lightT(24) - lightT(0) + 0.2 }, { t: T.c119 - 0.08, type: "pop" },
    { t: T.total - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n298 - 0.05, type: "pop" }, { t: T.five - 0.2, type: "thud" }, { t: T.times - 0.1, type: "pop" },
    { t: T.age - 0.05, type: "swish" }, { t: T.y1999 - 0.05, type: "pop" }, { t: T.lastCheck - 0.1, type: "pop" }, { t: T.n72 - 0.05, type: "thud" },
    { t: T.why - 0.1, type: "whoosh", dur: 0.4 }, { t: T.agree - 0.05, type: "pop" }, { t: T.moneyW - 0.15, type: "swish" }, { t: T.earn - 0.1, type: "rise", dur: 0.5 },
    { t: T.bernie - 0.12, type: "whoosh", dur: 0.25 }, { t: T.madoff - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
