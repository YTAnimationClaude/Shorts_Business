// An engineer bought over 12,000 cups of pudding on purpose (The Scheme).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Storyboard: a mountain of pudding cups (frame 0) -> the deal: 10 barcodes = an airliner tag "500 MILES" -> a May calendar page, 500 becomes 1,000
// -> two price bars to scale: frozen dinner $2 against pudding cup 25 cents -> storefronts emptied one after another, crates of "more" drop in
// -> a conveyor: volunteers peel the barcodes into an envelope, the cups go into a donation box -> the long receipt, total $3,140
// -> the mileage counter, "?" digits until the last line lands on 1,253,000 MILES (the reveal; the video ends on it).
// Arithmetic (sources in script.json):
//   May rate: 10 barcodes = 1,000 miles, so 1,253,000 miles = 12,530 barcodes (= 2,506 certificates x 500 miles, SFGate).
//   $3,140 / $0.25 = 12,560 cups; 12,150 cups x $0.25 = $3,037.50 -> "over 12,000 cups", "about $3,140".
//   Price bars: $2.00 / $0.25 = 8, so the pudding bar is 1/8 of the dinner bar (drawn to scale).
//   1,253,000 / 3,140 = about 399 miles per dollar (not said; the number is the reveal).
// Generic drawings only: no Healthy Choice logo, no airline livery, no Salvation Army shield.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const CHOC = "#5A3422", CHOC2 = "#7A4A30", FOIL = "#D9DCE0", KRAFT = "#B98A55";

module.exports = ({ timing, bare = false }) => { // bare: no headline and no captions (for thumbnail.js)
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    bought: wt("hook", /bought/), n12: wt("hook", /12,000/), cups: wt("hook", /cups/), purpose: wt("hook", /purpose/),
    rules: B.rules.start, y99: wt("rules", /1999/), hc: wt("rules", /Healthy/), n500: wt("rules", /^500$/), airline: wt("rules", /airline/), n10: wt("rules", /^10$/), bars: wt("rules", /barcodes/), mailed: wt("rules", /mailed/),
    bonus: B.bonus.start, may: wt("bonus", /May/), doubled: wt("bonus", /doubled/),
    cheap: B.cheap.start, frozen: wt("cheap", /frozen/), d2: wt("cheap", /\$2/), but: wt("cheap", /But/), discount: wt("cheap", /discount/), pud: wt("cheap", /pudding/), c25: wt("cheap", /^25$/), cup: wt("cheap", /cup/),
    shelves: B.shelves.start, cleared: wt("shelves", /cleared/), store1: wt("shelves", /store/, 0), store2: wt("shelves", /store/, 1), manager: wt("shelves", /manager/), order: wt("shelves", /order/), more: wt("shelves", /more/),
    peel: B.peel.start, barcodesP: wt("peel", /barcodes/), peelw: wt("peel", /^peel$/), deadline: wt("peel", /deadline/), salv: wt("peel", /Salvation/), volunteers: wt("peel", /volunteers/), peeled: wt("peel", /peeled/), exchange: wt("peel", /exchange/), pudP: wt("peel", /pudding/),
    bill: B.bill.start, billw: wt("bill", /bill/), about: wt("bill", /about/),
    rev: B.reveal.start, paid: wt("reveal", /paid/), up: wt("reveal", /up/), num: wt("reveal", /1,253,000/), airlineR: wt("reveal", /airline/), miles: wt("reveal", /miles/),
  };
  // the transcript times a spoken number as one word, so the number's start is taken just after the word before it
  T.amt = T.about + 0.4; T.n = T.up + 0.32;
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut, inn = ease.easeCubicIn;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- art ----------
  /** Generic barcode label; (x, y) = centre. */
  function barcode(ctx, x, y, w, h, a = 1, rot = 0) {
    if (a <= 0 || w <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    rrect(ctx, -w / 2, -h / 2, w, h, Math.min(8, h * 0.12)); ctx.fillStyle = C.white; ctx.fill();
    ctx.fillStyle = C.ink;
    const n = 15, x0 = -w / 2 + w * 0.12, span = w * 0.76;
    for (let i = 0; i < n; i++) { const bw = span / n * (0.3 + 0.55 * rnd(i + 3)); ctx.fillRect(x0 + (i * span) / n, -h / 2 + h * 0.14, bw, h * 0.72); }
    ctx.restore();
  }
  /** Generic pudding cup (side view); (x, y) = centre of the body; s = 1 is 120 px wide. lab = barcode label opacity, peel 0..1 lifts it off. */
  function cup(ctx, x, y, s, { a = 1, lab = 1, peel = 0, rot = 0 } = {}) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    // body: tapered cup
    ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(60, -50); ctx.lineTo(46, 56); ctx.quadraticCurveTo(0, 64, -46, 56); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    // chocolate band
    ctx.save(); ctx.clip(); ctx.fillStyle = CHOC2; ctx.fillRect(-70, -50, 140, 34); ctx.restore();
    // foil lid
    ctx.beginPath(); ctx.ellipse(0, -52, 66, 14, 0, 0, 7); ctx.fillStyle = FOIL; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.stroke();
    // barcode label on the front
    if (lab > 0) {
      ctx.save(); ctx.translate(0, 18 - peel * 30); ctx.rotate(-peel * 0.7);
      barcode(ctx, peel * 60, 0, 62, 34, lab * (1 - peel)); ctx.restore();
    }
    ctx.restore();
  }
  /** Generic airliner, side view, nose right; (x, y) = middle of the fuselage. */
  function plane(ctx, x, y, s, rot = 0, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(-170, -14); ctx.lineTo(-210, -92); ctx.lineTo(-176, -92); ctx.lineTo(-120, -20); ctx.closePath(); ctx.fillStyle = "#D7CFB6"; ctx.fill(); // tail fin
    ctx.beginPath(); ctx.moveTo(-200, -10); ctx.lineTo(150, -28); ctx.bezierCurveTo(206, -28, 232, -6, 236, 6); ctx.bezierCurveTo(230, 22, 200, 30, 150, 30); ctx.lineTo(-190, 22); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); // fuselage
    ctx.shadowColor = "transparent";
    ctx.fillStyle = C.gold; ctx.fillRect(-180, 4, 340, 8); // cheat line
    ctx.fillStyle = "rgba(3,16,11,.55)"; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-120 + i * 22, -8, 5, 0, 7); ctx.fill(); } // windows
    ctx.beginPath(); ctx.moveTo(196, -16); ctx.lineTo(220, -10); ctx.lineTo(214, -2); ctx.lineTo(192, -6); ctx.closePath(); ctx.fill(); // cockpit
    ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(60, 10); ctx.lineTo(-40, 92); ctx.lineTo(-90, 92); ctx.closePath(); ctx.fillStyle = "#C5BC9F"; ctx.fill(); // wing
    rrect(ctx, -10, 40, 56, 24, 10); ctx.fillStyle = "#A9A086"; ctx.fill(); // engine
    ctx.restore();
  }
  /** Gold tag with one short text, centred. */
  function tag(ctx, str, x, y, k, { size = 76, fill = C.gold, fg = C.ink, minW = 0, punch = 0 } = {}) {
    if (k <= 0) return;
    const w = Math.max(minW, measure(ctx, str, FONT, size, 2) + 80), h = size * 1.55;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + 0.14 * punch), k * (1 + 0.14 * punch));
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: fg, ls: 2 });
    ctx.restore();
  }
  /** Generic frozen dinner tray, three compartments; (x, y) = centre. 220 x 150 at s = 1. */
  function dinner(ctx, x, y, s, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -110, -75, 220, 150, 22); ctx.fillStyle = "#2B2F33"; ctx.fill(); ctx.shadowColor = "transparent";
    rrect(ctx, -96, -60, 110, 120, 14); ctx.fillStyle = "#B5683A"; ctx.fill(); // main
    rrect(ctx, 24, -60, 72, 54, 12); ctx.fillStyle = "#6FB04A"; ctx.fill(); // peas
    rrect(ctx, 24, 6, 72, 54, 12); ctx.fillStyle = "#F0D48A"; ctx.fill(); // corn
    ctx.fillStyle = "rgba(255,255,255,.18)"; rrect(ctx, -110, -75, 220, 40, 22); ctx.fill(); // frost
    ctx.restore();
  }
  /** Storefront with striped awning and a window of pudding cups (n = cups left, 0..9). */
  function store(ctx, x, y, s, n, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.fillStyle = C.paper; ctx.fillRect(-300, -260, 600, 520); ctx.shadowColor = "transparent";
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.paper : C.green; ctx.beginPath(); ctx.moveTo(-320 + i * 640 / 6, -250); ctx.lineTo(-320 + (i + 1) * 640 / 6, -250); ctx.lineTo(-320 + (i + 1) * 640 / 6, -170); ctx.arc(-320 + (i + 0.5) * 640 / 6, -170, 640 / 12, 0, Math.PI); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = "#123A2E"; ctx.fillRect(-250, -100, 500, 250); // window
    ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fillRect(-250, 20, 500, 6); // shelf
    for (let i = 0; i < 9; i++) { const k = clamp(n - i); if (k <= 0) continue; const col = i % 5, row = Math.floor(i / 5); cup(ctx, -190 + col * 95 + row * 45, -30 + row * 110, 0.62, { a: k, lab: 1 }); }
    ctx.fillStyle = "#123A2E"; rrect(ctx, 150, 160, 100, 100, 6); ctx.fill(); // door
    ctx.restore();
  }
  /** Cardboard crate of pudding; (x, y) = centre, 220 x 150. */
  function crate(ctx, x, y, s, a = 1, rot = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -110, -75, 220, 150, 10); ctx.fillStyle = KRAFT; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.18)"; ctx.fillRect(-110, -10, 220, 10); ctx.fillRect(-8, -75, 16, 150);
    cup(ctx, -55, 30, 0.42); cup(ctx, 55, 30, 0.42);
    ctx.restore();
  }
  /** A volunteer: a simple generic figure (no uniform, no insignia). */
  function person(ctx, x, y, s, t, i, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y + 6 * Math.sin(t * 6 + i)); ctx.scale(s, s);
    ctx.fillStyle = ["#E8C9A8", "#B98560", "#8A5A3C"][i % 3]; ctx.beginPath(); ctx.arc(0, -150, 46, 0, 7); ctx.fill();
    ctx.fillStyle = ["#3D6B8C", "#8C3D52", "#6B5B8C"][i % 3]; rrect(ctx, -70, -100, 140, 170, 50); ctx.fill();
    // arms reaching to the belt, peeling
    ctx.strokeStyle = ["#E8C9A8", "#B98560", "#8A5A3C"][i % 3]; ctx.lineWidth = 22; ctx.lineCap = "round";
    const sw = Math.sin(t * 10 + i * 2) * 14;
    ctx.beginPath(); ctx.moveTo(-50, -60); ctx.lineTo(-40 + sw, 60); ctx.moveTo(50, -60); ctx.lineTo(40 - sw, 60); ctx.stroke();
    ctx.restore();
  }
  /** Envelope; (x, y) = centre, 300 x 190 at s = 1. fill 0..1 = how full (it bulges). */
  function envelope(ctx, x, y, s, a = 1, rot = 0, fill = 0) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + 0.06 * fill), s * (1 + 0.1 * fill));
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -150, -95, 300, 190, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.beginPath(); ctx.moveTo(-150, -95); ctx.lineTo(0, 15); ctx.lineTo(150, -95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-150, 95); ctx.lineTo(-30, 0); ctx.moveTo(150, 95); ctx.lineTo(30, 0); ctx.stroke();
    ctx.restore();
  }
  /** Donation box with a heart. */
  function donation(ctx, x, y, s, k, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rrect(ctx, -120, -90, 240, 180, 12); ctx.fillStyle = KRAFT; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-120, -90, 240, 16);
    ctx.save(); ctx.translate(0, 10); ctx.scale(1 + 0.25 * k, 1 + 0.25 * k);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-70, -10, -40, -60, 0, -26); ctx.bezierCurveTo(40, -60, 70, -10, 0, 40); ctx.fill();
    ctx.restore(); ctx.restore();
  }
  /** Mileage counter: seven digit wheels with commas; value shown as "?" until it lands. */
  function counter(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    const target = "1253000", dw = 116, dh = 170, gap = 14, comma = 34;
    const widths = []; let tot = 0;
    for (let i = 0; i < 7; i++) { widths.push(dw); tot += dw + (i < 6 ? gap : 0); if (i === 0 || i === 3) tot += comma; }
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    // housing, centred
    const pw = tot + 80, ph = dh + 80;
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(ctx, -pw / 2, -ph / 2, pw, ph, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    let cx = -tot / 2;
    const landed = t >= T.n;
    for (let i = 0; i < 7; i++) {
      rrect(ctx, cx, -dh / 2, dw, dh, 16); ctx.fillStyle = "#0E2A21"; ctx.fill();
      ctx.save(); rrect(ctx, cx, -dh / 2, dw, dh, 16); ctx.clip();
      if (landed) {
        const k = pop(t, T.n + i * 0.06, 0.3);
        // the last wheels roll into place
        const roll = (1 - clamp((t - T.n - i * 0.06) / 0.3)) * dh;
        text(ctx, target[i], cx + dw / 2, 6 - roll, { font: FONT, size: 132 * (0.85 + 0.15 * k), fill: C.gold });
      } else {
        const spin = t > T.paid - 0.1; // spinning blur while "paid up" is said, no readable digit
        if (spin) {
          const off = ((t * 22 + i * 0.37) % 1) * dh;
          for (let j = -1; j <= 1; j++) { ctx.fillStyle = "rgba(255,197,61,.35)"; ctx.fillRect(cx + 28, -dh / 2 + off + j * dh - 6, dw - 56, 12); }
          text(ctx, "?", cx + dw / 2, 6 + Math.sin(t * 40 + i) * 8, { font: FONT, size: 120, fill: "rgba(255,197,61,.55)" });
        } else text(ctx, "?", cx + dw / 2, 6, { font: FONT, size: 120, fill: "rgba(255,255,255,.55)" });
      }
      ctx.restore();
      cx += dw;
      if (i === 0 || i === 3) { text(ctx, ",", cx + (gap + comma) / 2, 52, { font: FONT, size: 110, fill: landed ? C.gold : "rgba(255,255,255,.4)" }); cx += comma; }
      cx += gap;
    }
    ctx.restore();
  }

  // ---------- layout ----------
  const CY = 930; // centre of the stage
  // the cup mountain: rows from the bottom, centred
  const pyramid = [];
  for (let r = 0; r < 6; r++) { const n = 7 - r; for (let c = 0; c < n; c++) pyramid.push({ x: 540 + (c - (n - 1) / 2) * 118, y: 1180 - r * 96, r, c }); }

  function buck(ctx, t) {
    let x, y, s = 0.26, run = false, look = [0.6, -0.6], flip = false, streaks = false;
    const hop = (t0, h = 30) => h * bump(t, t0, 0.35);
    if (t < T.rules) { x = lerp(-120, 150, tw(t, 0, 1.0, out)); y = 1330 - hop(T.n12, 50) - hop(T.purpose, 40); run = t < 1.0; look = [0.7, -0.8]; }
    else if (t < T.cheap) { x = 150; y = 1330 - hop(T.n500, 40) - hop(T.n10, 30) - hop(T.doubled, 60); look = [0.7, -0.9]; }
    else if (t < T.shelves) { x = lerp(150, 900, tw(t, T.but, T.but + 0.8)); y = 1330 - hop(T.d2, 30) - hop(T.c25, 60); run = t > T.but && t < T.but + 0.8; look = t < T.but ? [0.7, -0.7] : [-0.7, -0.7]; flip = false; }
    else if (t < T.peel) { x = 900 - 30 * Math.sin((t - T.shelves) * 3); y = 1330 - hop(T.more, 50); run = true; streaks = t > T.cleared && t < T.manager; flip = true; look = [0.7, -0.6]; }
    else if (t < T.bill) { x = lerp(900, 150, tw(t, T.peel, T.peel + 0.8)); y = 1330 - hop(T.peeled, 30) - hop(T.pudP, 40); run = t < T.peel + 0.8; flip = t < T.peel + 0.8; look = [0.7, -0.7]; }
    else if (t < T.rev) { x = 150; y = 1330 - hop(T.amt + 0.6, 50); look = [0.6, -1]; }
    else { x = 150; y = 1330 - hop(T.n, 70) - hop(T.miles, 40); look = [0.7, -0.8]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks });
  }

  function draw(ctx, t) {
    const shake = 0.6 * bump(t, T.n12, 0.35) + 0.6 * bump(t, T.doubled, 0.35) + 0.5 * bump(t, T.c25, 0.35) + 0.5 * bump(t, T.more, 0.35) + 0.6 * bump(t, T.amt + 0.6, 0.35) + bump(t, T.n, 0.45) + 0.5 * bump(t, T.n + 0.45, 0.35);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n12, 0.5) + bump(t, T.n500) + bump(t, T.doubled, 0.5) + bump(t, T.c25, 0.5) + bump(t, T.store2) + bump(t, T.more) + bump(t, T.peeled) + bump(t, T.amt + 0.6, 0.5) + bump(t, T.n, 0.7));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    if (!bare) headline(ctx, "OVER 12,000 CUPS", "OF PUDDING", 1, { k2: 1 + 0.1 * bump(t, T.cups) });

    // ===== beat 1: the mountain of cups (on screen at frame 0) =====
    const mOut = tw(t, T.rules - 0.1, T.rules + 0.35, inn);
    if (mOut < 1) {
      const grow = 1 + 0.06 * tw(t, T.n12 - 0.1, T.n12 + 0.6, back) + 0.03 * bump(t, T.purpose);
      ctx.save(); ctx.translate(540, 1180); ctx.scale(grow, grow); ctx.translate(-540 - 1100 * mOut * mOut, -1180);
      pyramid.forEach((p, i) => {
        // the whole mountain is there at frame 0; a hop runs up through the rows on "bought" and on "12,000"
        const hopR = 26 * (bump(t, T.bought + p.r * 0.06, 0.3) + bump(t, T.n12 + p.r * 0.05, 0.35));
        cup(ctx, p.x, p.y - hopR + Math.sin(t * 2 + i) * 2, 0.95, { rot: (rnd(i) - 0.5) * 0.08 });
      });
      ctx.restore();
    }

    // ===== beats 2-3: the deal, 10 barcodes = 500 miles, doubled in May =====
    const dA = win(t, T.rules - 0.05, T.cheap + 0.15, 0.2, 0.3);
    if (dA > 0) {
      const ci = tw(t, T.rules - 0.05, T.rules + 0.45, back), co = tw(t, T.cheap - 0.1, T.cheap + 0.3, inn);
      const ox = lerp(1100, 0, ci) - 1100 * co;
      ctx.save(); ctx.globalAlpha = dA; ctx.translate(ox, 0);
      // the plane and its tag (top)
      const pk = pop(t, T.rules + 0.4, 0.35) * (1 + 0.08 * bump(t, T.airline, 0.4));
      plane(ctx, 540 + 10 * Math.sin(t * 1.4), 640 + 8 * Math.sin(t * 2.1), 1.15 * pk, -0.04 + 0.02 * Math.sin(t * 1.7));
      const tg = pop(t, T.n500 - 0.08, 0.3), dbl = t >= T.doubled - 0.05;
      tag(ctx, dbl ? "1,000 MILES" : "500 MILES", 540, 860, tg, { size: 78, minW: 560, fill: dbl ? C.gold : C.paper, punch: bump(t, T.doubled - 0.05, 0.5) });
      // equals sign, then ten barcodes (true count) in two rows of five
      if (t > T.n10 - 0.2) text(ctx, "=", 540, 980, { font: FONT, size: 100, fill: C.white, alpha: clamp((t - T.n10 + 0.2) * 4), stroke: C.ink, sw: 10 });
      for (let i = 0; i < 10; i++) {
        const k = pop(t, T.n10 - 0.12 + i * 0.045, 0.26), col = i % 5, row = Math.floor(i / 5);
        const fly = tw(t, T.mailed - 0.05 + i * 0.02, T.mailed + 0.35 + i * 0.02, inn) * (1 - tw(t, T.bonus - 0.1, T.bonus + 0.2)); // into the envelope, out again for May
        const bx = 540 + (col - 2) * 170, by = 1090 + row * 96;
        barcode(ctx, lerp(bx, 540, fly), lerp(by, 1140, fly), 140 * k * (1 - 0.7 * fly), 76 * k * (1 - 0.7 * fly), 1 - fly * 0.9);
      }
      const ek = win(t, T.mailed - 0.15, T.bonus + 0.1, 0.15, 0.2);
      envelope(ctx, 540, 1140, 0.8 * pop(t, T.mailed - 0.15, 0.25), ek, 0.04 * Math.sin(t * 5), tw(t, T.mailed, T.mailed + 0.5));
      // May: a calendar page slaps on beside the tag
      const mk = pop(t, T.may - 0.08, 0.28);
      if (mk > 0) {
        ctx.save(); ctx.translate(880, 560); ctx.rotate(0.12); ctx.scale(mk, mk);
        ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
        rrect(ctx, -110, -110, 220, 220, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        ctx.save(); rrect(ctx, -110, -110, 220, 220, 18); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-110, -110, 220, 64); ctx.restore();
        ctx.fillStyle = C.ink; [-60, 60].forEach((rx) => { rrect(ctx, rx - 8, -126, 16, 34, 8); ctx.fill(); });
        text(ctx, "MAY", 0, 28, { font: FONT, size: 82, fill: C.ink, ls: 2 });
        ctx.restore();
      }
      ctx.restore();
    }

    // ===== beat 4: price bars to scale, $2 dinner against a 25-cent cup =====
    const pA = win(t, T.cheap - 0.1, T.shelves + 0.1, 0.25, 0.3);
    if (pA > 0) {
      const ci = tw(t, T.cheap - 0.1, T.cheap + 0.4, back), co = tw(t, T.shelves - 0.15, T.shelves + 0.25, inn);
      ctx.save(); ctx.globalAlpha = pA; ctx.translate(lerp(1100, 0, ci) - 1100 * co, 0);
      const base = 1220, full = 440; // $2 = 440 px, so 25 cents = 55 px (1/8)
      ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(140, base, 800, 8);
      // dinner bar
      const k1 = tw(t, T.d2 - 0.25, T.d2 + 0.3, out), hd = full * k1;
      rrect(ctx, 220, base - hd, 220, hd, 14); ctx.fillStyle = C.red; ctx.fill();
      dinner(ctx, 330, base - hd - 100, 0.95 * pop(t, T.frozen - 0.1, 0.3));
      tag(ctx, "$2", 330, base - hd - 250, pop(t, T.d2 - 0.08, 0.28), { size: 70, minW: 200, fill: C.paper });
      // pudding bar
      const k2 = tw(t, T.c25 - 0.15, T.c25 + 0.25, out), hp = full / 8 * k2;
      rrect(ctx, 640, base - hp, 220, Math.max(hp, 0.1), 14); ctx.fillStyle = C.green; ctx.fill();
      cup(ctx, 750, base - hp - 75, 1.15 * pop(t, T.pud - 0.1, 0.3) * (1 + 0.1 * bump(t, T.c25, 0.4)));
      tag(ctx, "25¢", 750, base - hp - 230, pop(t, T.c25 - 0.08, 0.28), { size: 70, minW: 200, punch: bump(t, T.cup, 0.4) });
      ctx.restore();
    }

    // ===== beat 5: store after store, emptied; crates of more =====
    const sA = win(t, T.shelves - 0.1, T.peel + 0.1, 0.2, 0.3);
    if (sA > 0) {
      ctx.save(); ctx.globalAlpha = sA;
      // the street scrolls left: one store per "store"
      const scroll = tw(t, T.store1 + 0.15, T.store2 + 0.1, ease.easeCubicInOut) + tw(t, T.store2 + 0.25, T.manager - 0.05, ease.easeCubicInOut);
      const ci = tw(t, T.shelves - 0.1, T.shelves + 0.35, back);
      for (let i = 0; i < 3; i++) {
        const x = 540 + (i - scroll) * 1100 + lerp(1100, 0, ci);
        if (x < -420 || x > 1500) continue;
        const t0 = i === 0 ? T.cleared : i === 1 ? T.store2 + 0.2 : T.manager - 0.2;
        const n = 9 * (1 - tw(t, t0, t0 + 0.55, inn));
        store(ctx, x, CY + 40, 1.05, n, t);
        // cups flying out of the window toward Buck's cart (right edge)
        for (let j = 0; j < 9; j++) {
          const f = tw(t, t0 + j * 0.05, t0 + j * 0.05 + 0.4, inn);
          if (f <= 0 || f >= 1) continue;
          cup(ctx, lerp(x - 190 + (j % 5) * 95, 1000, f), lerp(CY + 10, CY + 380, f) - 160 * Math.sin(f * Math.PI), 0.6 * (1 - 0.4 * f), { rot: f * 4 });
        }
      }
      // the manager orders more: crates drop in, stacked
      for (let i = 0; i < 3; i++) {
        const k = tw(t, T.order - 0.05 + i * 0.14, T.order + 0.3 + i * 0.14, ease.easeBounceOut);
        if (k <= 0) continue;
        crate(ctx, 540 + (i - 1) * 230 + (i === 1 ? 0 : 0), lerp(-200, 1170 - (i === 1 ? 0 : 0), k), 1, 1, (rnd(i + 9) - 0.5) * 0.1);
      }
      ctx.restore();
    }

    // ===== beat 6: the barcodes peeled off by volunteers, the pudding goes to them =====
    const vA = win(t, T.peel - 0.1, T.bill + 0.1, 0.25, 0.3);
    if (vA > 0) {
      ctx.save(); ctx.globalAlpha = vA;
      const ci = tw(t, T.peel - 0.1, T.peel + 0.4, back);
      ctx.translate(lerp(1100, 0, ci), 0);
      // conveyor belt
      const by = 1120;
      rrect(ctx, 60, by + 50, 960, 40, 20); ctx.fillStyle = "#24493C"; ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 14; i++) { const x = 60 + ((i * 70 + t * 160) % 960); ctx.fillRect(x, by + 62, 30, 16); }
      // volunteers behind the belt, from "volunteers"
      for (let i = 0; i < 3; i++) person(ctx, 300 + i * 240, by - 160, 1.0, t, i, pop(t, T.volunteers - 0.2 + i * 0.1, 0.3));
      // cups ride the belt left to right; the label comes off at the middle once peeling starts
      const speed = 220;
      for (let i = 0; i < 9; i++) {
        const x = 60 + (((i * 130 + (t - T.peel) * speed) % 1170) + 1170) % 1170 - 60;
        if (x < 20 || x > 1060) continue;
        const peeling = t > T.peelw - 0.1;
        const pk = peeling ? clamp((x - 380) / 160) : 0;
        cup(ctx, x, by, 0.9, { peel: pk });
      }
      // peeled labels fly up into the envelope (top centre)
      envelope(ctx, 540, 640, 1.0 * pop(t, T.barcodesP - 0.1, 0.3), 1, 0.03 * Math.sin(t * 3), tw(t, T.peeled, T.pudP));
      if (t > T.peelw) for (let j = 0; j < 6; j++) {
        const ph = ((t - T.peelw) * 1.6 + j / 6) % 1;
        barcode(ctx, lerp(520 + (j - 2.5) * 30, 540, ph), lerp(by - 20, 660, ph), 70 * (1 - 0.5 * ph), 38 * (1 - 0.5 * ph), Math.sin(ph * Math.PI), ph * 3);
      }
      // deadline: a ticking clock face in the corner of the envelope
      const dk = pop(t, T.deadline - 0.1, 0.3) * (1 - tw(t, T.salv, T.salv + 0.3));
      if (dk > 0) {
        ctx.save(); ctx.translate(800, 560); ctx.scale(dk, dk);
        ctx.beginPath(); ctx.arc(0, 0, 80, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = "round"; const a1 = t * 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * 56, Math.sin(a1) * 56); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke();
        ctx.restore();
      }
      // the pudding goes into the donation box at the right end of the belt
      donation(ctx, 900, by - 10, pop(t, T.exchange - 0.15, 0.3), bump(t, T.pudP, 0.5));
      ctx.restore();
    }

    // ===== beat 7: the receipt =====
    const rA = win(t, T.bill - 0.1, T.rev + 0.1, 0.2, 0.3);
    if (rA > 0) {
      ctx.save(); ctx.globalAlpha = rA;
      const unroll = tw(t, T.bill - 0.05, T.amt - 0.05, out), out2 = tw(t, T.rev - 0.1, T.rev + 0.3, inn);
      const rw = 560, top = 520, len = lerp(80, 760, unroll);
      ctx.translate(0, -1000 * out2 * out2);
      ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
      ctx.beginPath(); ctx.moveTo(540 - rw / 2, top); ctx.lineTo(540 + rw / 2, top); ctx.lineTo(540 + rw / 2, top + len);
      for (let i = 0; i <= 14; i++) ctx.lineTo(540 + rw / 2 - (i * rw) / 14, top + len + (i % 2 ? 18 : 0));
      ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      // line items as plain rules (no text) with a tiny cup icon: pudding, pudding, pudding...
      ctx.save(); ctx.beginPath(); ctx.rect(540 - rw / 2, top, rw, len - 190); ctx.clip();
      for (let i = 0; i < 14; i++) { const y = top + 50 + i * 46; cup(ctx, 540 - rw / 2 + 60, y, 0.26); ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(540 - rw / 2 + 110, y - 6, 240, 12); ctx.fillRect(540 + rw / 2 - 130, y - 6, 80, 12); }
      ctx.restore();
      // total, centred in its box at the bottom
      const ak = pop(t, T.amt - 0.05, 0.3);
      if (unroll > 0.9) {
        const ty = top + len - 95;
        rrect(ctx, 540 - rw / 2 + 40, ty - 70, rw - 80, 140, 16); ctx.fillStyle = C.ink; ctx.fill();
        if (ak > 0) text(ctx, "$3,140", 540, ty + 4, { font: FONT, size: 96 * (0.8 + 0.2 * ak) * (1 + 0.1 * bump(t, T.amt + 0.6, 0.4)), fill: C.gold });
      }
      ctx.restore();
    }

    // ===== beat 8: the miles (the reveal) =====
    const cA = tw(t, T.rev - 0.1, T.rev + 0.35, back);
    if (cA > 0) {
      plane(ctx, lerp(-300, 1400, tw(t, T.rev, D + 0.6, ease.easeLinear)), 660 + 20 * Math.sin(t * 2), 0.9, -0.08, clamp(cA));
      counter(ctx, 540, CY + 60, 0.95 * cA * (1 + 0.06 * bump(t, T.n, 0.6)), t, clamp(cA * 2));
      tag(ctx, "MILES", 540, CY + 280, pop(t, T.rev + 0.05, 0.3), { size: 80, minW: 360, fill: t >= T.n ? C.gold : C.paper, punch: bump(t, T.miles, 0.4) });
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: 0.3, type: "pop" }, { t: T.n12 - 0.05, type: "thud" }, { t: T.purpose - 0.04, type: "pop" },
    { t: T.rules - 0.1, type: "whoosh", dur: 0.45 }, { t: T.airline - 0.1, type: "swish" }, { t: T.n500 - 0.08, type: "pop" }, { t: T.n10 - 0.12, type: "beep" }, { t: T.mailed - 0.05, type: "swish" },
    { t: T.may - 0.08, type: "thud" }, { t: T.doubled - 0.08, type: "rise", dur: 0.5 },
    { t: T.cheap - 0.1, type: "whoosh", dur: 0.45 }, { t: T.d2 - 0.08, type: "pop" }, { t: T.c25 - 0.08, type: "pop" },
    { t: T.shelves - 0.1, type: "whoosh", dur: 0.45 }, { t: T.cleared, type: "swish" }, { t: T.store2 + 0.2, type: "swish" }, { t: T.order, type: "thud" }, { t: T.order + 0.28, type: "thud" },
    { t: T.peel - 0.1, type: "whoosh", dur: 0.45 }, { t: T.deadline - 0.1, type: "beep" }, { t: T.volunteers - 0.2, type: "pop" }, { t: T.pudP - 0.05, type: "pop" },
    { t: T.bill - 0.05, type: "rise", dur: 0.9 }, { t: T.amt - 0.05, type: "thud" },
    { t: T.rev - 0.1, type: "whoosh", dur: 0.5 }, { t: T.paid - 0.1, type: "rise", dur: 0.8 }, { t: T.n - 0.02, type: "thud" }, { t: T.miles - 0.05, type: "pop" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
