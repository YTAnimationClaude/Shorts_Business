// Delta's biggest customer has never bought a ticket (The Real Business, idea 6).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: a boarding pass for a customer whose name is "?" until the last word.
// Scale:
//   Cash bundles: 1 bundle = $1 billion; American Express remuneration to Delta in 2025 was $8.2 billion -> 8 bundles and one bundle 20% wide.
//   Squares (areas to scale): United valued MileagePlus at about $21.9 billion in June 2020 (8-K, 12 x 2019 EBITDA).
//   United's stock-market value at the June 15, 2020 close: $39.00 x 290.98 million shares = $11.3 billion.
//   21.9 / 11.3 = 1.93 ("about twice"). Side of square 2 = side of square 1 x sqrt(11.3 / 21.9) = 0.719.
//   Gauge: 850 px = $10 billion a year (Delta's stated goal); 2025's $8.2 billion fills 82% of it.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PAID = 8.2, GOAL = 10, PROGRAM = 21.9, AIRLINE = 39.0 * 290.98 / 1000; // $ billions; 11.3
const SIDE1 = 440, SIDE2 = SIDE1 * Math.sqrt(AIRLINE / PROGRAM); // 316
const RED = "#D8362C"; // red that reads on paper

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    never: wt("hook", /never/), ticket: wt("hook", /ticket/),
    paid: B.paid.start, one: wt("paid", /one/), paidw: wt("paid", /paid/), n82: wt("paid", /8\.2/),
    nofly: B.nofly.start, bag: wt("nofly", /bag/), board: wt("nofly", /board/),
    miles: B.miles.start, milesw: wt("miles", /miles/), billion: wt("miles", /billion/),
    swipe: B.swipe.start, people: wt("swipe", /people/), groc: wt("swipe", /groceries/), gas: wt("swipe", /gas/), credit: wt("swipe", /credit/),
    worth: B.worth.start, good: wt("worth", /good/), n2020: wt("worth", /2020/), lenders: wt("worth", /lenders/), program: wt("worth", /program/), n219: wt("worth", /21\.9/), twice: wt("worth", /twice/), whole: wt("worth", /whole/), stock: wt("worth", /stock/),
    target: B.target.start, own: wt("target", /own/), n10: wt("target", /\$10/),
    reveal: B.reveal.start, notp: wt("reveal", /not/), pass: wt("reveal", /passenger/), amex: wt("reveal", /American/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;

  // ---------- art ----------
  /** Generic airliner seen from the side, nose to the left; (x, y) is the middle of the fuselage. No livery. */
  function plane(ctx, x, y, s, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    ctx.beginPath(); ctx.moveTo(96, -24); ctx.lineTo(150, -92); ctx.lineTo(176, -92); ctx.lineTo(158, -20); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); // tail fin
    ctx.beginPath(); ctx.moveTo(-150, 4); ctx.bezierCurveTo(-150, -30, -110, -34, -80, -34); ctx.lineTo(150, -34); ctx.bezierCurveTo(176, -30, 176, 14, 150, 22); ctx.lineTo(-96, 34); ctx.bezierCurveTo(-130, 34, -150, 24, -150, 4); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(40, 10); ctx.lineTo(96, 78); ctx.lineTo(62, 78); ctx.closePath(); ctx.fillStyle = "#CFC6AD"; ctx.fill(); // wing
    ctx.fillStyle = C.ink; for (let i = 0; i < 9; i++) { rrect(ctx, -88 + i * 24, -18, 13, 16, 5); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-134, -12); ctx.lineTo(-108, -22); ctx.lineTo(-108, -6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** One bundle of cash = $1 billion. frac < 1 shows that share of its width. */
  function bundle(ctx, x, y, frac = 1, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (frac < 1) { ctx.beginPath(); ctx.rect(-48, -20, 96 * frac, 40); ctx.clip(); }
    rrect(ctx, -46, -15, 92, 30, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.paper; ctx.fillRect(-10, -15, 20, 30); ctx.strokeRect(-10, -15, 20, 30);
    ctx.restore();
  }
  function token(ctx, x, y, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = C.gold; ctx.shadowColor = "rgba(255,197,61,.6)"; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, "M", x, y + 1, { font: FONT, size: r * 1.05, fill: C.ink }); ctx.restore();
  }
  /** The customer nobody has named yet. */
  function mystery(ctx, x, y, s, t, a = 1) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrect(ctx, -86, -86, 172, 172, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.gold; ctx.stroke();
    text(ctx, "?", 0, 6, { font: FONT, size: 130 * (1 + 0.05 * Math.sin(t * 4)), fill: C.gold });
    ctx.restore();
  }
  function icon(ctx, kind, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    if (kind === "cart") {
      ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(40, -22); ctx.lineTo(30, 16); ctx.lineTo(-24, 16); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-56, -36); ctx.lineTo(-40, -36); ctx.lineTo(-34, -22); ctx.stroke();
      [-14, 22].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, 32, 9, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); });
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(-6, -30, 13, 0, 7); ctx.fill(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(18, -30, 11, 0, 7); ctx.fill();
    } else if (kind === "pump") {
      rrect(ctx, -30, -40, 50, 82, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; rrect(ctx, -22, -32, 34, 24, 4); ctx.fillStyle = C.ink; ctx.fill();
      ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(20, -14); ctx.bezierCurveTo(46, -14, 44, 30, 32, 30); ctx.stroke(); rrect(ctx, -38, 40, 66, 10, 4); ctx.fillStyle = "rgba(244,238,220,.6)"; ctx.fill();
    } else if (kind === "card") { // a plain credit card: no brand
      rrect(ctx, -52, -34, 104, 68, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.fillStyle = C.ink; ctx.fillRect(-52, -20, 104, 14);
      rrect(ctx, -40, 6, 24, 16, 4); ctx.fillStyle = C.gold; ctx.fill(); ctx.fillStyle = "rgba(3,16,11,.4)"; ctx.fillRect(-8, 12, 46, 6);
    } else if (kind === "bag") {
      rrect(ctx, -30, -22, 60, 56, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(-12, -38); ctx.lineTo(12, -38); ctx.lineTo(12, -22); ctx.stroke();
      ctx.fillStyle = "rgba(3,16,11,.3)"; ctx.fillRect(-30, 0, 60, 6);
    } else { // jet bridge door
      rrect(ctx, -26, -40, 52, 80, [26, 26, 6, 6]); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent"; rrect(ctx, -14, -24, 28, 26, 10); ctx.fillStyle = C.ink; ctx.fill();
    }
    ctx.restore();
  }
  function cross(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke(); ctx.restore();
  }
  function stamp(ctx, str, x, y, k, rot, color = C.gold, size = 76) {
    if (k <= 0) return;
    const w = measure(ctx, str, FONT, size, 3) + 60;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    rrect(ctx, -w / 2, -size * 0.78, w, size * 1.56, 16); ctx.fillStyle = "rgba(3,16,11,.9)"; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 10; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, str, 0, 4, { font: FONT, size, fill: color, ls: 3 });
    ctx.restore();
  }
  /** The boarding pass, 940 x 430, centred on (x, y). Its fields fill in as the narration names them. */
  function boardingPass(ctx, x, y, s, rot, t) {
    const w = 940, h = 430, px = 230; // perforation
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 30); ctx.clip(); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 78); ctx.restore();
    ctx.globalCompositeOperation = "destination-out"; [[px, -h / 2], [px, h / 2]].forEach(([nx, ny]) => { ctx.beginPath(); ctx.arc(nx, ny, 22, 0, 7); ctx.fill(); }); ctx.globalCompositeOperation = "source-over";
    ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.beginPath(); ctx.moveTo(px, -h / 2 + 96); ctx.lineTo(px, h / 2 - 26); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, "BOARDING PASS", -436, -h / 2 + 41, { font: FONT, size: 40, fill: C.gold, align: "left", ls: 3 });
    text(ctx, "DELTA", 350, -h / 2 + 41, { font: FONT, size: 36, fill: C.paper, ls: 3 });
    const lab = (str, lx, ly, al = "left") => text(ctx, str, lx, ly, { font: FONT, size: 24, fill: "rgba(3,16,11,.58)", align: al, ls: 2 });
    // who is it?
    lab("CUSTOMER", -436, -106);
    const named = t >= T.amex - 0.05;
    if (named) { const nm = "AMERICAN EXPRESS", sz = Math.min(64, 64 * 640 / measure(ctx, nm, FONT, 64)); text(ctx, nm, -436, -44, { font: FONT, size: sz * (0.8 + 0.2 * pop(t, T.amex - 0.05, 0.3)), fill: RED, align: "left" }); }
    else text(ctx, "?", -400, -40, { font: FONT, size: 124 * (1 + 0.06 * Math.sin(t * 4)), fill: RED });
    lab("TICKETS", -436, 66);
    const k0 = pop(t, T.never - 0.04, 0.28); if (k0 > 0) text(ctx, "0", -436, 132, { font: FONT, size: 92 * (0.7 + 0.3 * k0), fill: C.ink, align: "left" });
    lab("PAID DELTA, 2025", -236, 66);
    const k1 = pop(t, T.n82 - 0.05, 0.3);
    if (k1 > 0) text(ctx, `$${(PAID * tw(t, T.n82 - 0.05, T.n82 + 0.5, out)).toFixed(1)} BILLION`, -236, 130, { font: FONT, size: 56 * (0.8 + 0.2 * k1) * (1 + 0.12 * bump(t, T.n82 + 0.45, 0.4)), fill: RED, align: "left" });
    // the stub
    lab("BAGS", 350, -106, "center");
    const k2 = pop(t, T.bag - 0.04, 0.28); if (k2 > 0) text(ctx, "0", 350, -44, { font: FONT, size: 84 * (0.7 + 0.3 * k2), fill: C.ink });
    lab("BOARDED", 350, 40, "center");
    const k3 = pop(t, T.board - 0.04, 0.28); if (k3 > 0) text(ctx, "NO", 350, 104, { font: FONT, size: 78 * (0.7 + 0.3 * k3), fill: RED });
    ctx.fillStyle = "rgba(3,16,11,.7)"; for (let i = 0; i < 26; i++) ctx.fillRect(262 + i * 7, 160, i % 3 ? 3 : 5, 34);
    ctx.restore();
  }

  // ---------- timeline ----------
  const away = (t) => tw(t, T.worth - 0.05, T.worth + 0.45) * (1 - tw(t, T.target - 0.05, T.target + 0.45)); // the pass leaves for the United comparison
  const toShop = (t) => tw(t, T.swipe - 0.05, T.swipe + 0.45); // the customer hands the miles on
  const STACK = { x: 432, base: 1368, step: 34 };

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.5, -0.6], flip = false;
    if (t < T.swipe) { // runs to Delta's plane, where the money is going
      x = lerp(30, 250, tw(t, 0, 1.3, out)); y = 1322 - 40 * bump(t, T.never, 0.4) - 44 * bump(t, T.n82 + 0.45, 0.4) - 26 * (bump(t, T.bag, 0.3) + bump(t, T.board, 0.3) + bump(t, T.milesw, 0.3)); s = 0.28; run = t < 1.3; look = t < T.paidw ? [0.6, -0.7] : [0.9, -0.5];
    } else if (t < T.worth) { // follows the miles to the customer and rides on its shoulder
      const k = toShop(t); x = lerp(250, 236, k); y = lerp(1322, 1034, k) - 60 * Math.sin(Math.PI * k) - 24 * (bump(t, T.groc, 0.3) + bump(t, T.gas, 0.3) + bump(t, T.credit, 0.3)); s = lerp(0.28, 0.26, k); run = k > 0.02 && k < 0.98; look = [0.9, 0.5];
    } else if (t < T.target) { const k = tw(t, T.worth, T.worth + 0.6); x = lerp(236, 540, k); y = lerp(1034, 1308, k) - 40 * bump(t, T.n219 + 0.2, 0.4) - 46 * bump(t, T.twice, 0.45); s = 0.26; run = k < 0.98; look = [-0.5, -0.9];
    } else if (t < T.reveal) { const k = tw(t, T.target, T.own + 0.2); x = lerp(540, 80 + 850 * PAID / GOAL - 46, k); y = lerp(1308, 1024, k) - 40 * bump(t, T.n10, 0.4); s = lerp(0.26, 0.27, k); run = k > 0.02 && k < 0.98; look = [0.9, -0.1];
    } else { const k = tw(t, T.reveal, T.reveal + 0.5); x = lerp(80 + 850 * PAID / GOAL - 46, 200, k); y = lerp(1024, 1290, k) - 60 * bump(t, T.amex, 0.45); s = lerp(0.27, 0.32, k); run = k < 0.98; flip = run; look = [0.5, -0.9]; }
    drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: false });
  }

  function draw(ctx, t) {
    const shake = 0.7 * bump(t, T.n82, 0.3) + 0.7 * bump(t, T.n219, 0.3) + bump(t, T.amex, 0.45), sx = Math.sin(t * 90) * 13 * shake, sy = Math.cos(t * 70) * 10 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.never, 0.35) + bump(t, T.n82) + bump(t, T.board, 0.35) + bump(t, T.n219, 0.5) + bump(t, T.twice, 0.5) + bump(t, T.n10, 0.5) + bump(t, T.amex, 0.6));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    headline(ctx, "DELTA'S BIGGEST", "CUSTOMER NEVER FLIES", 1, { k2: 1 + 0.1 * bump(t, T.never) });
    const named = t >= T.amex - 0.05, qK = pop(t, T.one - 0.05, 0.3) * (1 + 0.12 * bump(t, T.own, 0.5) + 0.2 * bump(t, T.amex - 0.05, 0.5));
    chip(ctx, named ? "ITS BIGGEST CUSTOMER: AMERICAN EXPRESS" : "ITS BIGGEST CUSTOMER: ?", 540, 480, qK, { size: 34, ...(named ? CHIP.green : CHIP.gold) });

    // ===== the boarding pass =====
    const aw = away(t);
    if (aw < 1) {
      ctx.save(); ctx.globalAlpha = 1 - clamp(aw * 1.4);
      boardingPass(ctx, 540, 768 - 420 * aw + Math.sin(t * 1.3) * 6, 1 + 0.05 * bump(t, T.amex, 0.5), -0.025 + 0.01 * Math.sin(t * 1.0), t);
      stamp(ctx, "NOT A PASSENGER", 600, 1004, pop(t, T.notp - 0.04, 0.28), -0.05, C.red, 54);
      ctx.restore();
    }

    // ===== the deal: cash one way, miles the other (beats 1-5) =====
    if (t < T.worth + 0.5) {
      const sh = toShop(t), gone = tw(t, T.worth - 0.05, T.worth + 0.35), a = 1 - gone;
      ctx.save(); ctx.globalAlpha = a;
      const pIn = tw(t, -0.6, 1.1, out), px = lerp(-260, 214, pIn) - 520 * sh;
      plane(ctx, px, 1150 + Math.sin(t * 1.6) * 5, 1, 1 - sh);
      text(ctx, "DELTA", px + 10, 1238, { font: FONT, size: 40, fill: C.white, alpha: (1 - sh) * clamp(pIn * 2 - 1), stroke: C.ink, sw: 10, ls: 3 });
      const mx = lerp(780, 236, sh), my = lerp(1196, 1196, sh);
      // 8.2 bundles cross from the customer to Delta and stack up: 1 bundle = $1 billion
      const n = Math.ceil(PAID);
      for (let i = 0; i < n; i++) {
        const t0 = lerp(T.paidw - 0.05, T.n82 + 0.15, i / (n - 1)), k = tw(t, t0, t0 + 0.45, ease.easeCubicInOut); if (t < t0) continue;
        const frac = i === n - 1 ? PAID - (n - 1) : 1, tx = STACK.x - 520 * sh, ty = STACK.base - i * STACK.step - 17;
        ctx.save(); ctx.globalAlpha = a * (1 - sh); bundle(ctx, lerp(mx - 110, tx, k), lerp(my, ty, k) - Math.sin(Math.PI * k) * 70, frac); ctx.restore();
      }
      const lk = pop(t, T.n82 - 0.05, 0.3) * (1 - sh);
      if (lk > 0) text(ctx, "1 bundle = $1 billion", 628, 1352, { font: "Inter", size: 24, fill: C.paper, alpha: 0.75 * clamp(lk) });
      // miles flow back
      const mA = win(t, T.miles, T.worth, 0.2, 0.3);
      if (mA > 0) for (let i = 0; i < 12; i++) {
        const k = ((t - T.miles) * 0.55 + i / 12) % 1;
        if (t < T.swipe) token(ctx, lerp(330, 720, k), 1150 - Math.sin(Math.PI * k) * 96, 19, mA * clamp(k * 6) * clamp((1 - k) * 6));
        else { // from the customer on to groceries, gas and the card
          const dest = [[T.groc, 1136], [T.gas, 1240], [T.credit, 1342]][i % 3]; if (t < dest[0] - 0.25) continue;
          token(ctx, lerp(mx + 96, 716, k), lerp(my, dest[1], k) - Math.sin(Math.PI * k) * 30, 17, mA * clamp(k * 6) * clamp((1 - k) * 6));
        }
      }
      chip(ctx, t >= T.people - 0.05 ? "HANDED ON TO PEOPLE" : "MILES, BY THE BILLION", 556, 1040, pop(t, T.milesw - 0.05, 0.28) * (1 + 0.14 * bump(t, T.billion, 0.35) + 0.14 * bump(t, T.people - 0.05, 0.35)), { size: 32, ...CHIP.gold });
      mystery(ctx, mx, my + Math.sin(t * 1.6 + 1) * 4, 1 + 0.08 * bump(t, T.one, 0.35), t);
      chip(ctx, "ONE CUSTOMER", mx, my - 122, pop(t, T.one - 0.05, 0.28) * (1 - clamp((t - T.miles + 0.2) / 0.2)), { size: 28, ...CHIP.paper });
      // it did not check a bag, it did not board
      const nA = win(t, T.nofly, T.miles - 0.05, 0.15, 0.2);
      if (nA > 0) { ctx.save(); ctx.globalAlpha = a * nA; icon(ctx, "bag", 596, 1130, 1.3 * pop(t, T.bag - 0.25, 0.26)); cross(ctx, 596, 1130, 38, pop(t, T.bag - 0.04, 0.22)); icon(ctx, "door", 596, 1262, 1.3 * pop(t, T.board - 0.25, 0.26)); cross(ctx, 596, 1262, 38, pop(t, T.board - 0.04, 0.22)); ctx.restore(); }
      icon(ctx, "cart", 806, 1136, 1.5 * pop(t, T.groc - 0.05, 0.26)); icon(ctx, "pump", 806, 1240, 1.35 * pop(t, T.gas - 0.05, 0.26)); icon(ctx, "card", 806, 1342, 1.4 * pop(t, T.credit - 0.05, 0.26));
      ctx.restore();
    }

    // ===== United, 2020: the program against the whole airline, areas to scale =====
    const uA = win(t, T.worth + 0.15, T.target, 0.3, 0.3);
    if (uA > 0) {
      ctx.save(); ctx.globalAlpha = uA;
      const base = 1110, g1 = tw(t, T.program - 0.1, T.n219 + 0.1, out), g2 = tw(t, T.twice - 0.05, T.twice + 0.5, back);
      // a pile of miles first, then the square it is worth
      const pile = 1 - clamp((t - T.program + 0.1) / 0.3);
      if (pile > 0) for (let i = 0; i < 28; i++) { const k = pop(t, T.worth + 0.2 + i * 0.03, 0.24), r = Math.floor((Math.sqrt(8 * i + 1) - 1) / 2), c = i - r * (r + 1) / 2; token(ctx, 300 + (c - r / 2) * 50, base - 300 + r * 44, 24 * k, uA * pile); }
      chip(ctx, t >= T.lenders - 0.05 ? "UNITED, 2020: WHAT IT TOLD LENDERS" : t >= T.n2020 - 0.05 ? "UNITED, 2020" : "MILES ARE GOOD BUSINESS", 540, 560, pop(t, T.good - 0.05, 0.28) * (1 + 0.14 * bump(t, T.n2020 - 0.05, 0.35) + 0.1 * bump(t, T.lenders - 0.05, 0.35)), { size: 34, ...CHIP.paper });
      const dk = pop(t, T.n2020 - 0.05, 0.3) * (1 - tw(t, T.twice - 0.5, T.twice - 0.15));
      if (dk > 0) {
        ctx.save(); ctx.translate(740, 880 + Math.sin(t * 1.4) * 5); ctx.rotate(0.04); ctx.scale(dk, dk);
        ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12; rrect(ctx, -160, -200, 320, 400, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
        text(ctx, "UNITED", 0, -138, { font: FONT, size: 54, fill: C.ink, ls: 2 }); text(ctx, "JUNE 2020", 0, -86, { font: FONT, size: 30, fill: "rgba(3,16,11,.6)", ls: 2 });
        ctx.fillStyle = "rgba(3,16,11,.25)"; ctx.fillRect(-124, -54, 248, 4);
        const lk = clamp((t - T.lenders + 0.08) / 0.15);
        text(ctx, "PRESENTATION", 0, -6, { font: FONT, size: 32, fill: C.ink, alpha: lk }); text(ctx, "TO LENDERS", 0, 38, { font: FONT, size: 32, fill: RED, alpha: lk });
        ctx.fillStyle = "rgba(3,16,11,.16)"; [92, 122, 152].forEach((ly, i) => ctx.fillRect(-124, ly, 248 - i * 46, 12));
        ctx.restore();
      }
      if (g1 > 0) {
        const s1 = SIDE1 * g1; ctx.save(); ctx.shadowColor = "rgba(255,197,61,.5)"; ctx.shadowBlur = 30; rrect(ctx, 80, base - s1, s1, s1, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
        text(ctx, "ITS MILES PROGRAM", 80 + SIDE1 / 2, base - SIDE1 / 2 - 70, { font: FONT, size: 36, fill: C.ink, alpha: clamp(g1 * 2 - 1) });
        text(ctx, `$${(PROGRAM * tw(t, T.n219 - 0.4, T.n219 + 0.2, out)).toFixed(1)}`, 80 + SIDE1 / 2, base - SIDE1 / 2 + 14, { font: FONT, size: 124 * (1 + 0.1 * bump(t, T.n219 + 0.2, 0.4)), fill: C.ink, alpha: clamp(g1 * 2 - 1) });
        text(ctx, "BILLION", 80 + SIDE1 / 2, base - SIDE1 / 2 + 104, { font: FONT, size: 50, fill: C.ink, alpha: clamp(g1 * 2 - 1) });
      }
      if (g2 > 0) {
        const s2 = SIDE2 * g2, x2 = 584; rrect(ctx, x2, base - s2, s2, s2, 14); ctx.fillStyle = C.paper; ctx.fill();
        plane(ctx, x2 + SIDE2 / 2, base - s2 - 54, 0.62 * g2);
        const wk = clamp((t - T.whole + 0.1) / 0.15);
        text(ctx, "THE WHOLE", x2 + SIDE2 / 2, base - SIDE2 / 2 - 76, { font: FONT, size: 34, fill: C.ink, alpha: wk }); text(ctx, "AIRLINE", x2 + SIDE2 / 2, base - SIDE2 / 2 - 38, { font: FONT, size: 34, fill: C.ink, alpha: wk });
        text(ctx, `ABOUT $${Math.round(AIRLINE)}`, x2 + SIDE2 / 2, base - SIDE2 / 2 + 22, { font: FONT, size: 42, fill: C.ink, alpha: wk }); text(ctx, "BILLION", x2 + SIDE2 / 2, base - SIDE2 / 2 + 66, { font: FONT, size: 34, fill: C.ink, alpha: wk });
        text(ctx, "ON THE STOCK MARKET", x2 + SIDE2 / 2, base - 34, { font: FONT, size: 21, fill: RED, alpha: clamp((t - T.stock + 0.1) / 0.15), ls: 1 });
        chip(ctx, "ABOUT TWICE", 300, base - SIDE1 - 36, pop(t, T.twice - 0.05, 0.28), { size: 38, ...CHIP.gold });
      }
      const nA = 0.75 * clamp((t - T.n219) / 0.3);
      text(ctx, "United's own valuation for a loan (it ignores debt). Market value at the", 540, 1158, { font: "Inter", size: 25, fill: C.paper, alpha: nA });
      text(ctx, "June 15, 2020 close. Areas are to scale.", 540, 1190, { font: "Inter", size: 25, fill: C.paper, alpha: nA });
      text(ctx, "Sources: United 8-K (June 15, 2020), closing price and share count", 540, 1222, { font: "Inter", size: 25, fill: C.white, alpha: nA * 0.8 });
      ctx.restore();
    }

    // ===== Delta's own deal: $8.2 billion now, $10 billion a year expected =====
    const gA = clamp((t - T.target - 0.1) / 0.3);
    if (gA > 0) {
      const x0 = 80, wMax = 850, y = 1112, h = 70, f = tw(t, T.target + 0.1, T.own + 0.2, out), goal = pop(t, T.n10 - 0.05, 0.3);
      ctx.save(); ctx.globalAlpha = gA;
      rrect(ctx, x0, y, wMax, h, 16); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fill();
      ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.globalAlpha = gA * clamp(goal); rrect(ctx, x0, y, wMax, h, 16); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = gA;
      rrect(ctx, x0, y, Math.max(h, wMax * PAID / GOAL * f), h, 16); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, `$${PAID} BILLION IN 2025`, x0 + 28, y + h / 2 + 2, { font: FONT, size: 40, fill: C.ink, align: "left", alpha: clamp(f * 2 - 1) });
      if (goal > 0) text(ctx, `$${GOAL} BILLION A YEAR`, x0 + wMax, y + h + 56, { font: FONT, size: 58 * (0.8 + 0.2 * goal), fill: C.gold, align: "right", stroke: C.ink, sw: 12 });
      text(ctx, "Delta's stated goal for its card deal", x0 + wMax, y + h + 112, { font: "Inter", size: 26, fill: C.paper, align: "right", alpha: 0.75 * clamp(goal) });
      ctx.restore();
    }
    const srcA = win(t, T.n82 + 0.3, T.miles, 0.3, 0.2) + clamp((t - T.n10) / 0.3);
    text(ctx, "Source: Delta annual report, 2025", 640, 1396, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * clamp(srcA) });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.8 }, { t: T.never - 0.04, type: "thud" }, { t: T.one - 0.05, type: "pop" }, { t: T.paidw - 0.05, type: "rise", dur: Math.max(0.5, T.n82 - T.paidw + 0.5) }, { t: T.n82 + 0.45, type: "ding" },
    { t: T.bag - 0.04, type: "pop" }, { t: T.board - 0.04, type: "pop" }, { t: T.miles, type: "swish" }, { t: T.milesw - 0.05, type: "pop" }, { t: T.billion, type: "beep" },
    { t: T.swipe - 0.05, type: "whoosh", dur: 0.45 }, { t: T.groc - 0.05, type: "pop" }, { t: T.gas - 0.05, type: "pop" }, { t: T.credit - 0.05, type: "pop" },
    { t: T.worth - 0.05, type: "whoosh", dur: 0.5 }, { t: T.n2020 - 0.05, type: "pop" }, { t: T.lenders - 0.05, type: "swish" }, { t: T.program - 0.1, type: "rise", dur: Math.max(0.5, T.n219 - T.program + 0.2) }, { t: T.n219 + 0.2, type: "ding" },
    { t: T.twice - 0.05, type: "pop" }, { t: T.stock - 0.05, type: "beep" }, { t: T.target - 0.05, type: "whoosh", dur: 0.45 }, { t: T.target + 0.1, type: "rise", dur: 0.7 }, { t: T.n10 - 0.05, type: "ding" },
    { t: T.reveal, type: "swish" }, { t: T.notp - 0.04, type: "pop" }, { t: T.amex - 0.05, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
