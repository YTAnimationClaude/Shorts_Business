// Printer ink costs more than champagne (Where Your Money Goes, idea 16).
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one ounce of each liquid sits on a stack of $1 bills, one bill per dollar it costs. Stacks are to scale (7.1 px a bill).
// Arithmetic (Consumer Reports, "The High Cost of Wasted Printer Ink"):
//   cheapest cartridge ink   about $13 an ounce  -> 13 bills
//   priciest cartridge ink   close to $95 an ounce -> 95 bills (its example: 0.45 oz of black ink for $42 = $93 an ounce)
//   champagne: the report says $13 an ounce is "more than twice as much" as a fine champagne, so champagne is under 13 / 2 = $6.50 -> 6.5 bills
//   95 / 6.5 = 14.6: the tall stack is at least 14.6 times the short one.
// The second half (printer sold at a loss, money made on the ink) has no published amounts, so nothing there is drawn as a quantity and the screen says so.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const LOW = 13, HIGH = 95, CHAMP = LOW / 2; // dollars an ounce; champagne is "under $6.50"
const BASE = 1290, PX = 7.1, SW = 220, CX = 290, IX = 710; // stack base, pixels per $1 bill, stack width, the two columns
const RED = "#D8362C";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    more: wt("hook", /more/), champ: wt("hook", /champagne/),
    // the price is the reveal: it is spoken, and the stacks are drawn, only in the last beat
    cheapB: B.cheap.start, cheap1: wt("cheap", /cheap/, 0), susp: wt("cheap", /Suspiciously/), cheap2: wt("cheap", /cheap/, 1),
    notAcc: wt("plan", /not/), business: wt("plan", /business/),
    every: B.page.start, payment: wt("page", /payment/), owned: wt("page", /owned/),
    chipB: B.chip.start, chipW: wt("chip", /chip/), reject: wt("chip", /reject/), own: wt("chip", /own/),
    tvB: B.tv.start, y2024: wt("tv", /2024/), chief: wt("tv", /chief/), hp: wt("tv", /HP/), explained: wt("tv", /explained/), tele: wt("tv", /television/),
    rev: B.quote.start, loses: wt("quote", /loses/), printerW: wt("quote", /printer/), makes: wt("quote", /makes/), inkW: wt("quote", /ink\./), customer: wt("quote", /customer/), someone: wt("quote", /someone/), bad: wt("quote", /bad/), invest: wt("quote", /investment/),
    fin: B.reveal.start, cost: wt("reveal", /cost/), cheapest: wt("reveal", /cheapest/), twice: wt("reveal", /twice/), champ2: wt("reveal", /champagne/), n13: wt("reveal", /\$13/), most: wt("reveal", /most/), n95: wt("reveal", /\$95/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const champV = (t) => CHAMP * tw(t, T.twice - 0.25, T.champ2 + 0.1, ease.easeCubicOut); // nothing is stacked until the last beat
  const inkV = (t) => lerp(LOW * tw(t, T.twice - 0.25, T.n13, ease.easeCubicOut), HIGH, tw(t, T.most - 0.05, T.n95 + 0.12, ease.easeCubicIn));
  const PAGE = 0.42, pages = (t) => clamp(Math.floor((t - T.every) / PAGE) + 1, 0, 99) * (t < T.every ? 0 : 1);

  // ---------- props ----------
  /** A stack of $1 bills, v bills high. Every tenth bill carries a paper band so the tens can be counted. */
  function stack(ctx, cx, v) {
    const n = Math.ceil(v);
    for (let i = 0; i < n; i++) {
      const k = Math.min(1, v - i), y = BASE - (i + k) * PX;
      ctx.fillStyle = i % 2 ? "#25C978" : C.green; ctx.fillRect(cx - SW / 2, y, SW, PX * k - 1);
      if (i % 10 === 9) { ctx.fillStyle = C.paper; ctx.fillRect(cx - 22, y, 44, PX * k - 1); }
    }
    ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(cx + SW / 2 - 14, BASE - v * PX, 14, v * PX);
  }
  /** A champagne flute holding one ounce. x, y = centre of the foot. */
  function flute(ctx, x, y, t, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const bowl = () => { ctx.beginPath(); ctx.moveTo(-34, -170); ctx.lineTo(-30, -92); ctx.quadraticCurveTo(-26, -62, 0, -60); ctx.quadraticCurveTo(26, -62, 30, -92); ctx.lineTo(34, -170); };
    ctx.save(); bowl(); ctx.clip(); ctx.fillStyle = C.gold; ctx.fillRect(-40, -146, 80, 90);
    ctx.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 6; i++) { const k = (t * 0.6 + i / 6) % 1; ctx.beginPath(); ctx.arc(-18 + ((i * 37) % 36), -66 - k * 76, 3.5, 0, 7); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 6; bowl(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -6); ctx.moveTo(-34, -3); ctx.lineTo(34, -3); ctx.stroke();
    ctx.restore();
  }
  /** A generic ink cartridge (no brand). x, y = centre of its base. own = the maker's cartridge with its gold chip. */
  function cartridge(ctx, x, y, s, own = true, a = 1, rot = 0, glint = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -62, -132, 124, 132, 12); ctx.fillStyle = own ? "#0B1512" : "#DDD6C0"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = own ? C.paper : C.ink; ctx.stroke();
    rrect(ctx, -36, -150, 46, 20, 5); ctx.fillStyle = own ? C.paper : C.ink; ctx.fill();
    ctx.fillStyle = own ? C.paper : "#FFFFFF"; ctx.fillRect(-59, -100, 118, 40);
    text(ctx, own ? "INK" : "OTHER", 0, -79, { font: FONT, size: own ? 30 : 24, fill: own ? C.ink : RED, ls: 2 });
    ["#22B8F0", "#E6399B", C.gold].forEach((c, i) => { ctx.beginPath(); ctx.arc(-26 + i * 26, -118, 7, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    // the chip
    rrect(ctx, -30, -46, 60, 30, 4); ctx.fillStyle = own ? C.gold : "#8E8A7C"; if (glint > 0) { ctx.shadowColor = C.gold; ctx.shadowBlur = 40 * glint; } ctx.fill(); ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 15, -46); ctx.lineTo(-30 + i * 15, -16); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-30, -31); ctx.lineTo(30, -31); ctx.stroke();
    ctx.restore();
  }
  /** A plain inkjet printer. x, y = centre of the body (560 x 260 at s = 1). */
  function printer(ctx, x, y, s, t, { display = "READY", dcol = C.green, out = 0, tray = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.moveTo(-170, -108); ctx.lineTo(-150, -236); ctx.lineTo(150, -236); ctx.lineTo(170, -108); ctx.closePath(); ctx.fill(); // paper waiting
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 18; rrect(ctx, -280, -110, 560, 260, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, -280, -110, 560, 70, 26); ctx.fillStyle = "#CFC6AD"; ctx.fill();
    rrect(ctx, -250, -22, 190, 64, 10); ctx.fillStyle = C.ink; ctx.fill(); // display
    text(ctx, display, -155, 12, { font: FONT, size: Math.min(30, 30 * 170 / measure(ctx, display, FONT, 30)), fill: dcol });
    rrect(ctx, 96, -110, 160, 26, 6); ctx.fillStyle = C.ink; ctx.fill(); // the cartridge bay
    [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.arc(20 + i * 44, 10, 13, 0, 7); ctx.fillStyle = "#CFC6AD"; ctx.fill(); });
    rrect(ctx, -220, 74, 440, 22, 8); ctx.fillStyle = C.ink; ctx.fill(); // the slot
    if (out > 0) { const py = 84 + out * 96; ctx.save(); ctx.beginPath(); ctx.rect(-230, 84, 460, 400); ctx.clip(); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-190, py - 150, 380, 150); ctx.fillStyle = "rgba(3,16,11,.35)"; for (let i = 0; i < 4; i++) ctx.fillRect(-160, py - 126 + i * 28, 320 - (i % 2) * 90, 10); ctx.restore(); }
    for (let i = 0; i < Math.min(tray, 6); i++) { ctx.fillStyle = i % 2 ? "#EDE7D6" : "#FFFFFF"; ctx.fillRect(-196 + i * 3, 178 - i * 7, 392, 8); }
    rrect(ctx, -240, 150, 480, 40, 10); ctx.fillStyle = "#CFC6AD"; ctx.fill();
    ctx.restore();
  }
  function coin(ctx, x, y, r = 22) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#8A6400"; ctx.stroke(); text(ctx, "$", x, y + 2, { font: FONT, size: r * 1.2, fill: "#8A6400" }); }
  function stamp(ctx, str, x, y, rot, k, color = RED, size = 70) {
    if (k <= 0) return; const w = measure(ctx, str, FONT, size, 2) + 60, s = 1 + 1.2 * (1 - clamp(k));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.5);
    rrect(ctx, -w / 2, -size * 0.75, w, size * 1.5, 14); ctx.fillStyle = "rgba(3,16,11,.82)"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 3, { font: FONT, size, fill: color, ls: 2 }); ctx.restore();
  }
  function tag(ctx, x, y, rot, str, color) { // a price tag on a string
    const w = measure(ctx, str, FONT, 40) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 44); ctx.stroke();
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; rrect(ctx, -w / 2, 44, w, 76, 16); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    text(ctx, str, 0, 85, { font: FONT, size: 40, fill: color }); ctx.restore();
  }

  // ---------- the three scenes ----------
  const aOut = (t) => tw(t, T.cheapB - 0.15, T.cheapB + 0.4), cIn = (t) => tw(t, T.tvB - 0.1, T.tvB + 0.45), fIn = (t) => tw(t, T.fin - 0.12, T.fin + 0.4);
  const PRX = 530, PRY = 1010;

  function sceneStacks(ctx, t) { // one ounce of each: side by side at the start, on what it costs at the end
    const o = aOut(t), back = fIn(t); if (o >= 1 && back <= 0) return;
    ctx.save(); ctx.globalAlpha = back > 0 ? back : 1 - o; ctx.translate(back > 0 ? -760 * (1 - ease.easeCubicOut(back)) : -760 * ease.easeCubicIn(o), 0);
    ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.fillRect(90, BASE, 860, 5);
    const cv = champV(t), iv = inkV(t), iy = BASE - iv * PX, cy = BASE - cv * PX;
    stack(ctx, CX, cv); stack(ctx, IX, iv);
    // large while the price is a question, small once they sit on their stacks
    const hs = lerp(2.2, 1, tw(t, T.most - 0.1, T.most + 0.4)), bob = Math.sin(t * 2.2) * 5 * (hs - 1);
    flute(ctx, CX, cy + bob, t, hs);
    cartridge(ctx, IX, iy - bob, 1.05 * hs, true, 1, 0.03 * Math.sin(t * 40) * (iv > LOW + 1 && iv < HIGH - 1 ? 1 : 0));
    text(ctx, "CHAMPAGNE", CX, BASE + 38, { font: FONT, size: 36, stroke: C.ink, sw: 9, ls: 1 });
    text(ctx, "PRINTER INK", IX, BASE + 38, { font: FONT, size: 36, stroke: C.ink, sw: 9, ls: 1 });
    const oz = 30 * Math.min(hs, 1.7);
    text(ctx, "1 OZ", CX + 86 * hs, cy - 118 * hs + bob, { font: FONT, size: oz, fill: C.paper, stroke: C.ink, sw: 8 });
    text(ctx, "1 OZ", IX + (hs > 1.05 ? 0 : 124), iy - (hs > 1.05 ? 185 * hs : 70) - bob, { font: FONT, size: oz, fill: C.paper, stroke: C.ink, sw: 8 });
    // the hidden slice: what an ounce of ink costs
    const qA = 1 - clamp((t - T.n13 + 0.12) / 0.1);
    if (qA > 0) text(ctx, "$ ?", IX, iy - 185 * hs - 96 - bob, { font: FONT, size: 120 * (0.9 + 0.1 * Math.sin(t * 5)) * (0.7 + 0.3 * pop(t, T.more - 0.05, 0.3)) * Math.min(1, 0.45 + hs / 2.2), fill: C.gold, alpha: qA * clamp((t - T.more + 0.05) / 0.1), stroke: C.ink, sw: 16 });
    // champagne: under $6.50 an ounce (the report says $13 is more than twice a fine champagne)
    const chA = clamp((t - T.champ2 + 0.1) / 0.15);
    text(ctx, "UNDER $6.50", CX, cy - 170 * hs - 60, { font: FONT, size: 50 * (0.8 + 0.2 * pop(t, T.champ2 - 0.1, 0.25)), alpha: chA, stroke: C.ink, sw: 12 });
    // ink: $13 for the cheapest, $95 for the most expensive, marked on the stack itself
    const mark = (v, a, big, t0) => {
      if (a <= 0) return; const y = BASE - v * PX, k = 0.75 + 0.25 * pop(t, t0, 0.28);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(IX - SW / 2 - 70, y); ctx.lineTo(IX - SW / 2 - 8, y); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(IX - SW / 2 - 84, y); ctx.scale(k, k); text(ctx, `$${v}`, 0, 0, { font: FONT, size: big ? 150 : 76, fill: C.gold, align: "right", alpha: a, stroke: C.ink, sw: big ? 20 : 14 }); ctx.restore();
    };
    mark(LOW, clamp((t - T.n13 + 0.05) / 0.1), false, T.n13 - 0.05);
    mark(HIGH, clamp((t - T.n95 + 0.03) / 0.08), true, T.n95 - 0.03);
    ctx.restore();
  }

  function scenePrinter(ctx, t) { // the cheap printer and what it is for
    const i = aOut(t), o = cIn(t); if (i <= 0 || o >= 1) return;
    const n = pages(t), pk = t >= T.every && t < T.chipB ? ((t - T.every) / PAGE) % 1 : 0, rej = bump(t, T.reject + 0.28, 0.5);
    ctx.save(); ctx.globalAlpha = i * (1 - o); ctx.translate(900 * (1 - ease.easeCubicOut(i)) + Math.sin(t * 60) * 9 * rej, 0);
    printer(ctx, PRX, PRY + Math.sin(t * 1.6) * 4, 1, t, { display: t >= T.reject + 0.25 && t < T.tvB ? "REJECTED" : t >= T.every && t < T.chipB ? "PRINTING" : "READY", dcol: t >= T.reject + 0.25 && t < T.tvB ? C.red : C.green, out: ease.easeCubicOut(clamp(pk * 1.6)), tray: Math.max(0, n - 1) });
    const still = t >= T.owned - 0.05;
    tag(ctx, PRX + 250, PRY - 82, 0.06 * Math.sin(t * 3) + 0.3 * bump(t, T.susp, 0.5) * Math.sin(t * 30) + 0.25 * bump(t, T.owned - 0.05, 0.4), still ? "STILL PAYING" : "CHEAP", still ? RED : C.ink);
    // the hidden slice stays in view: what does the ink cost?
    const qk = pop(t, T.cheap2 - 0.05, 0.3);
    chip(ctx, "INK: $ ? AN OUNCE", PRX, 1296, qk * (1 + 0.04 * Math.sin(t * 5)), { size: 46, ...CHIP.gold });
    // the words over the printer
    const top = (str, a, color, size, y = 620, rot = 0, k = 1) => { if (a > 0) { ctx.save(); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(k, k); text(ctx, str, 0, 0, { font: FONT, size: Math.min(size, size * 900 / measure(ctx, str, FONT, size)), fill: color, alpha: a, stroke: C.ink, sw: 16 }); ctx.restore(); } };
    top("CHEAP.", win(t, T.cheap1 - 0.05, T.susp - 0.05, 0.1, 0.12), C.white, 150, 620, 0, 0.8 + 0.2 * pop(t, T.cheap1 - 0.05, 0.25));
    top("SUSPICIOUSLY CHEAP.", win(t, T.susp - 0.05, T.notAcc - 0.1, 0.1, 0.15), C.gold, 96, 620, -0.03 + 0.02 * Math.sin(t * 8), 0.8 + 0.2 * pop(t, T.susp - 0.05, 0.25));
    top("NOT AN ACCIDENT.", win(t, T.notAcc - 0.05, T.business - 0.08, 0.1, 0.12), C.white, 96, 620, 0, 0.8 + 0.2 * pop(t, T.notAcc - 0.05, 0.25));
    stamp(ctx, "THE BUSINESS MODEL", 540, 630, -0.05, t >= T.business - 0.08 && t < T.every + 0.1 ? clamp((t - T.business + 0.08) / 0.16) * clamp((T.every + 0.1 - t) / 0.15) : 0, C.gold, 68);
    // every page is a small payment: the two counters tick together
    const cA = win(t, T.every, T.chipB, 0.2, 0.2);
    if (cA > 0) {
      const tick = 1 + 0.18 * (1 - clamp(pk * 3)) * (n > 0 ? 1 : 0);
      [[300, "PAGES", C.white], [780, "PAYMENTS", C.gold]].forEach(([x, lab, col]) => { ctx.save(); ctx.translate(x, 600); ctx.scale(tick, tick); text(ctx, String(n), 0, 0, { font: FONT, size: 170, fill: col, alpha: cA, stroke: C.ink, sw: 20 }); ctx.restore(); text(ctx, lab, x, 708, { font: FONT, size: 40, fill: col, alpha: cA, stroke: C.ink, sw: 10, ls: 2 }); });
      text(ctx, "=", 540, 596, { font: FONT, size: 120, fill: C.paper, alpha: cA, stroke: C.ink, sw: 16 });
      if (n > 0 && pk < 0.85) { const k = ease.easeQuadInOut(clamp(pk / 0.85)); ctx.save(); ctx.globalAlpha = cA; coin(ctx, lerp(150, PRX - 155, k), lerp(1000, PRY + 4, k) - Math.sin(k * Math.PI) * 190); ctx.restore(); }
    }
    // the chip: the maker's cartridge goes in, the other one is turned away
    const kA = win(t, T.chipB + 0.05, T.tvB + 0.1, 0.2, 0.2);
    if (kA > 0) {
      const inK = tw(t, T.chipW + 0.45, T.reject - 0.15), ox = PRX + 176;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, PRY - 108); ctx.clip(); // it slides down into the bay
      cartridge(ctx, lerp(760, ox, tw(t, T.chipB + 0.05, T.chipW)), lerp(700, PRY - 108 + 150 * inK, tw(t, T.chipB + 0.05, T.chipW)), 1, true, kA, 0, bump(t, T.chipW, 0.7)); ctx.restore();
      const cl = win(t, T.chipW - 0.05, T.chipW + 0.9, 0.1, 0.2); if (cl > 0) { ctx.save(); ctx.globalAlpha = cl * kA; ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ox - 36, PRY - 139); ctx.lineTo(ox - 110, PRY - 250); ctx.stroke(); ctx.restore(); text(ctx, "CHIP", ox - 96, PRY - 290, { font: FONT, size: 56, fill: C.gold, align: "right", alpha: cl * kA, stroke: C.ink, sw: 12 }); }
      const dn = tw(t, T.reject - 0.3, T.reject + 0.25, ease.easeCubicIn), up = tw(t, T.reject + 0.25, T.reject + 0.7, ease.easeCubicOut), ry = lerp(600, PRY - 112, dn) - 150 * up, rx = lerp(330, ox, dn) - 250 * up;
      cartridge(ctx, rx, ry, 1, false, kA * clamp((t - T.chipW - 0.6) / 0.2), -0.5 * up);
      const xA = clamp((t - T.reject - 0.25) / 0.1) * kA;
      if (xA > 0) { ctx.save(); ctx.globalAlpha = xA; ctx.strokeStyle = C.red; ctx.lineWidth = 18; ctx.lineCap = "round"; const s = 44 * (0.6 + 0.4 * pop(t, T.reject + 0.25, 0.25)); ctx.beginPath(); ctx.moveTo(rx - s, ry - 70 - s); ctx.lineTo(rx + s, ry - 70 + s); ctx.moveTo(rx + s, ry - 70 - s); ctx.lineTo(rx - s, ry - 70 + s); ctx.stroke(); ctx.restore(); }
      text(ctx, "NOT THE MAKER'S OWN", 540, 560, { font: FONT, size: 60, fill: C.red, alpha: kA * clamp((t - T.reject - 0.3) / 0.15), stroke: C.ink, sw: 14 });
    }
    ctx.restore();
  }

  function sceneTV(ctx, t) { // the chief executive explains it on television
    const i = cIn(t) * (1 - fIn(t)); if (i <= 0) return;
    ctx.save(); ctx.globalAlpha = i; ctx.translate(900 * ease.easeCubicIn(fIn(t)), 500 * (1 - ease.easeBackOut(cIn(t))) * 0.4);
    const sx = 100, sy = 470, sw = 880, sh = 440;
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, sx, sy, sw, sh, 34); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, sx + 22, sy + 22, sw - 44, sh - 44, 18); ctx.fillStyle = "#06150F"; ctx.fill();
    ctx.fillStyle = C.paper; ctx.fillRect(sx + 180, sy + sh, 40, 22); ctx.fillRect(sx + sw - 220, sy + sh, 40, 22);
    ctx.save(); rrect(ctx, sx + 22, sy + 22, sw - 44, sh - 44, 18); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.035)"; for (let y = sy + ((t * 40) % 12); y < sy + sh; y += 12) ctx.fillRect(sx, y, sw, 3); // scan lines
    const mx = 540, pre = 1 - tw(t, T.rev - 0.1, T.rev + 0.25);
    if (pre > 0) { // before he speaks: the year, a plain figure, a caption bar
      ctx.globalAlpha = i * pre;
      const yk = pop(t, T.y2024 - 0.03, 0.3), up = tw(t, T.chief - 0.15, T.chief + 0.3);
      ctx.save(); ctx.translate(lerp(mx, 800, up), lerp(sy + 200, sy + 96, up)); ctx.scale(yk * lerp(1, 0.42, up), yk * lerp(1, 0.42, up)); text(ctx, "2024", 0, 0, { font: FONT, size: 230, fill: C.gold, stroke: C.ink, sw: 20 }); ctx.restore();
      const fA = clamp((t - T.chief + 0.1) / 0.2);
      if (fA > 0) { ctx.globalAlpha = i * pre * fA; ctx.fillStyle = "#2A5A4B"; ctx.beginPath(); ctx.arc(300, sy + 180, 62, 0, 7); ctx.fill(); rrect(ctx, 190, sy + 250, 220, 200, 80); ctx.fill(); // a plain figure, nobody's likeness
        for (let k = 0; k < 9; k++) { const hgt = 20 + 70 * Math.abs(Math.sin(t * 9 + k * 1.3)) * clamp((t - T.explained) / 0.2); ctx.fillStyle = C.green; ctx.fillRect(500 + k * 34, sy + 215 - hgt / 2, 18, hgt); }
        ctx.globalAlpha = i * pre * clamp((t - T.hp + 0.25) / 0.2); ctx.fillStyle = C.paper; ctx.fillRect(sx + 22, sy + 312, sw - 44, 84); text(ctx, "HP · CHIEF EXECUTIVE", mx, sy + 356, { font: FONT, size: 50, fill: C.ink, ls: 2 }); }
    }
    ctx.globalAlpha = i;
    // what he said (reported speech, not his exact words, except the two in quotation marks)
    const line = (str, y, a, col, size, hi, hcol) => { if (a <= 0) return; const fs = Math.min(size, size * 780 / measure(ctx, str, FONT, size)); text(ctx, str, mx, y, { font: FONT, size: fs, fill: col, alpha: a });
      if (hi) { const w = measure(ctx, str, FONT, fs), x0 = mx - w / 2 + measure(ctx, str.slice(0, str.indexOf(hi)), FONT, fs); text(ctx, hi, x0, y, { font: FONT, size: fs, fill: hcol, align: "left", alpha: a }); } };
    const q1 = win(t, T.loses - 0.08, T.makes - 0.1, 0.12, 0.12), q2 = win(t, T.makes - 0.08, T.customer - 0.1, 0.12, 0.15);
    line("LOSES MONEY", sy + 130, q1, C.white, 96, "LOSES", C.red); line("ON THE PRINTER", sy + 236, q1 * clamp((t - T.printerW + 0.45) / 0.15), C.white, 76);
    line("MAKES IT BACK", sy + 130, q2, C.white, 92); line("ON THE INK", sy + 236, q2 * clamp((t - T.inkW + 0.4) / 0.15), C.white, 92, "INK", C.green);
    const q3 = clamp((t - T.customer + 0.08) / 0.15), q4 = clamp((t - T.bad + 0.08) / 0.1);
    line("A CUSTOMER WHO BUYS", sy + 86, q3, C.white, 46); line("SOMEONE ELSE'S INK IS", sy + 142, q3 * clamp((t - T.someone + 0.1) / 0.15), C.white, 46);
    if (q4 > 0) { const k = 0.75 + 0.25 * pop(t, T.bad - 0.08, 0.3); ctx.save(); ctx.translate(mx, sy + 248); ctx.scale(k, k); text(ctx, "“A BAD INVESTMENT”", 0, 0, { font: FONT, size: Math.min(74, 74 * 760 / measure(ctx, "“A BAD INVESTMENT”", FONT, 74)), fill: C.gold, alpha: q4 }); ctx.restore(); }
    text(ctx, "HP'S CHIEF EXECUTIVE · CNBC · JANUARY 2024", mx, sy + sh - 62, { font: FONT, size: 26, fill: C.paper, alpha: 0.85 * clamp((t - T.loses) / 0.3), ls: 1 });
    ctx.restore();

    // under the television: the printer and the ink, and which one earns
    const px = 290, cx = 770, by = 1130;
    printer(ctx, px, by, 0.52, t, { display: "READY" });
    const swap = tw(t, T.someone - 0.25, T.someone + 0.2);
    cartridge(ctx, cx + 400 * ease.easeCubicIn(swap), by + 96 + Math.sin(t * 2) * 4, 1.45, true, 1 - swap, 0, bump(t, T.inkW, 0.8));
    cartridge(ctx, cx - 30, lerp(by - 500, by + 96, ease.easeBounceOut(swap)), 1.45, false, clamp(swap * 3));
    const lossK = pop(t, T.loses + 0.15, 0.3), profK = pop(t, T.inkW - 0.05, 0.3) * (1 - swap);
    chip(ctx, "SOLD AT A LOSS", px, 1296, lossK, { size: 40, ...CHIP.red });
    chip(ctx, "THE PROFIT", cx, 1296, profK, { size: 40, ...CHIP.green });
    stamp(ctx, "BAD INVESTMENT", cx - 42, by + 58, -0.1, t >= T.bad - 0.05 ? clamp((t - T.bad + 0.05) / 0.14) : 0, RED, 33);
    ctx.restore();
  }

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.6, -0.5], flip = false;
    if (t < T.cheapB) { // beside the two ounces
      x = lerp(-60, 96, tw(t, 0, 1.1, ease.easeCubicOut)); if (t < 0.05) x = 40; y = BASE - 277 * s; run = t < 1.1; look = [0.8, -0.5];
      x -= 760 * ease.easeCubicIn(aOut(t));
    } else if (t < T.tvB) { // beside the printer, paying for every page
      const k = tw(t, T.cheapB, T.cheapB + 0.6); s = 0.36; x = lerp(-200, 135, k) - 60 * bump(t, T.reject + 0.28, 0.6); y = 1190 - 277 * s - 50 * bump(t, T.susp, 0.45) - 40 * bump(t, T.reject + 0.28, 0.5); run = k < 1; look = t > T.chipB ? [0.8, -0.7] : [0.8, -0.2];
    } else if (t < T.fin + 0.1) { // with the printer when it loses, with the ink when it earns, back away from the other ink
      const k = tw(t, T.makes - 0.1, T.inkW), b = tw(t, T.someone, T.someone + 0.4); s = 0.3; x = lerp(lerp(505, 600, k), 462, b) - 700 * ease.easeCubicIn(fIn(t)); y = 1250 - 277 * s - 50 * bump(t, T.inkW, 0.45) - 60 * bump(t, T.bad, 0.5) + 400 * (1 - cIn(t)); run = (k > 0 && k < 1) || (b > 0 && b < 1) || fIn(t) > 0; flip = (b > 0 && b < 1) || fIn(t) > 0; look = k < 0.5 ? [-0.8, 0.1] : [0.8, 0.1];
    } else { // back beside the two ounces, watching the ink's stack climb
      const k = tw(t, T.fin + 0.1, T.fin + 0.6); x = lerp(-80, 96, k); y = BASE - 277 * s - 50 * bump(t, T.n13, 0.4) - 70 * bump(t, T.n95, 0.5); run = k < 1; look = [0.8, -0.4 - 0.5 * tw(t, T.most, T.n95)];
    }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
  }

  function draw(ctx, t) {
    const shake = 0.5 * tw(t, T.most, T.n95) * (1 - bump(t, T.n95, 0.01)) + bump(t, T.n95, 0.4) + bump(t, T.reject + 0.28, 0.4) + bump(t, T.bad, 0.35);
    const sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.015 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.045 * (bump(t, T.more) + bump(t, T.n13) + bump(t, T.n95, 0.5) + bump(t, T.susp) + bump(t, T.business) + bump(t, T.chipW) + bump(t, T.loses) + bump(t, T.inkW) + bump(t, T.bad, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);
    headline(ctx, "PRINTER INK COSTS", "MORE THAN CHAMPAGNE", 1, { k2: 1 + 0.08 * bump(t, T.more), size: 104, y: 244 });
    sceneStacks(ctx, t); scenePrinter(ctx, t); sceneTV(ctx, t);
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.more - 0.05, type: "pop" }, { t: T.champ, type: "ding" },
    { t: T.fin - 0.12, type: "whoosh", dur: 0.5 }, { t: T.twice - 0.25, type: "rise", dur: Math.max(0.5, T.n13 - T.twice + 0.2) }, { t: T.champ2 - 0.1, type: "pop" }, { t: T.n13 - 0.05, type: "ding" }, { t: T.most - 0.05, type: "rise", dur: Math.max(0.5, T.n95 - T.most + 0.1) }, { t: T.n95 - 0.03, type: "thud" }, { t: T.n95, type: "ding" },
    { t: T.cheapB - 0.15, type: "whoosh", dur: 0.5 }, { t: T.cheap1 - 0.05, type: "pop" }, { t: T.susp - 0.05, type: "swish" }, { t: T.cheap2 - 0.05, type: "pop" },
    { t: T.notAcc - 0.05, type: "pop" }, { t: T.business - 0.05, type: "thud" },
    ...Array.from({ length: Math.max(0, Math.floor((T.chipB - T.every) / PAGE)) }, (_, i) => ({ t: T.every + i * PAGE + 0.3, type: i % 2 ? "beep" : "pop" })),
    { t: T.owned - 0.05, type: "swish" }, { t: T.chipB + 0.05, type: "swish" }, { t: T.chipW, type: "ding" }, { t: T.reject - 0.3, type: "swish" }, { t: T.reject + 0.26, type: "thud" }, { t: T.reject + 0.3, type: "beep" },
    { t: T.tvB - 0.1, type: "whoosh", dur: 0.5 }, { t: T.y2024, type: "pop" }, { t: T.hp, type: "pop" },
    { t: T.loses - 0.05, type: "swish" }, { t: T.loses + 0.15, type: "thud" }, { t: T.makes - 0.05, type: "swish" }, { t: T.inkW - 0.05, type: "ding" },
    { t: T.someone - 0.2, type: "whoosh", dur: 0.4 }, { t: T.bad - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
