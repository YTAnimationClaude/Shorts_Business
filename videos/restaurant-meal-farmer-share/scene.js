// How much of a $20 restaurant meal reaches a farm? (Where Your Money Goes, idea restaurant-meal-farmer-share)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: a meal paid with a $20 bill; the government's "food dollar" as a $1 bill whose farm part is drawn to scale
// for groceries; then the $20 bill of the restaurant meal, with everyone it pays shown as pictures (no amounts: their split
// for food eaten out is not on the idea card, so no quantity is drawn for them). Only the farm's strip of the $20 is drawn
// to scale, cut off in the last line and carried to the barn.
// Arithmetic (USDA ERS Food Dollar Series, 2024, revised model):
//   grocery dollar: farm share 18.5 cents  -> the gold part of the $1 bill is 18.5% of its width
//   eating out:     farm share 7.1 cents   -> the farm strip of the $20 bill is 7.1% of its width
//   $20 x 0.071 = $1.42 (the reveal; on average, an average applied to one meal)
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const GROCERY = 0.185, OUT = 0.071, MEAL = 20;
const FARM20 = Math.round(MEAL * OUT * 100) / 100; // 1.42
// a loose pile of fries beside the burger: [x, y, angle, length] in plate radii
const FRIES = [[0.42, -0.2, 0.3, 0.42], [0.5, 0.05, -0.4, 0.38], [0.36, 0.22, 1.2, 0.4], [0.55, -0.05, 0.9, 0.34], [0.44, 0.0, -1.1, 0.44], [0.32, -0.02, 0.1, 0.36], [0.5, 0.28, 0.5, 0.3], [0.6, -0.25, -0.2, 0.3], [0.4, 0.38, -0.7, 0.32]];
const BUN = "#D99A4E", BUN_D = "#A8662A", FRY = "#F2C14E", FRY_D = "#C98F22", BARN = C.red; // prop colours only

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const every = wt("reveal", /every/);
  const T = {
    n20: wt("hook", /\$20/), meal: wt("hook", /meal/), farm0: wt("hook", /farm/),
    track: B.track.start, every0: wt("track", /every/), dollar: wt("track", /dollar/), from: wt("track", /from/), field: wt("track", /field/), plate: wt("track", /plate/),
    grocery: B.grocery.start, store: wt("grocery", /grocery/), farms: wt("grocery", /farms/), n185: wt("grocery", /18/), each: wt("grocery", /each/),
    out: B.out.start, outW: wt("out", /out/), n20b: wt("out", /\$20/), more: wt("out", /more/), food: wt("out", /food/),
    kitchen: B.kitchen.start, cooks: wt("kitchen", /cooks/), servers: wt("kitchen", /servers/), dish: wt("kitchen", /dish/),
    rent: B.rent.start, rentW: wt("rent", /rent/), gas: wt("rent", /gas/), electric: wt("rent", /electric/),
    trucks: B.trucks.start, truck: wt("trucks", /trucks/), pack: wt("trucks", /packaging/), plants: wt("trucks", /plants/), wash: wt("trucks", /wash/), cut: wt("trucks", /cut/), freeze: wt("trucks", /freeze/),
    reveal: B.reveal.start, farmsR: wt("reveal", /farms/), grew: wt("reveal", /grew/), avg: wt("reveal", /average/), seven: wt("reveal", /^7|seven/i), cents: wt("reveal", /cents/), every,
    n142: Math.min(wt("reveal", /\$1/), every + 0.9), // the answer is the last thing said, and the video ends on it
  };
  const t20 = T.n20b - 0.25; // the restaurant $20 lands just before it is said
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- props ----------
  /** A generic banknote (no portrait, no real design), centred at 0,0. */
  function bill(ctx, w, h, label) {
    rrect(ctx, -w / 2, -h / 2, w, h, 18); ctx.fillStyle = C.green; ctx.fill();
    rrect(ctx, -w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 10); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.16)"; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) { const y = -h / 2 + 52 + i * (h - 104) / 5; ctx.beginPath(); ctx.moveTo(-w / 2 + w * 0.15, y); ctx.lineTo(-w / 2 + w * 0.3, y); ctx.moveTo(w / 2 - w * 0.3, y); ctx.lineTo(w / 2 - w * 0.15, y); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.2, h * 0.3, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    text(ctx, label, 0, 4, { font: FONT, size: h * 0.3, fill: C.paper });
    const n = label.replace("$", "");
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => text(ctx, n, sx * (w / 2 - 56), sy * (h / 2 - 44), { font: FONT, size: h * 0.12, fill: C.ink }));
  }
  /** A plate from above with a burger and fries, centred at 0,0, radius r. k = how much food is on it (0..1). */
  function plate(ctx, r, k = 1) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#E9E3D2"; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.fillStyle = C.white; ctx.fill();
    if (k <= 0) return;
    ctx.save(); ctx.scale(k, k);
    // fries
    FRIES.forEach(([x, y, a, l]) => { ctx.save(); ctx.translate(r * x, r * y); ctx.rotate(a); rrect(ctx, -r * 0.045, -r * l / 2, r * 0.09, r * l, 6); ctx.fillStyle = FRY; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = FRY_D; ctx.stroke(); ctx.restore(); });
    // burger bun from above with sesame
    ctx.beginPath(); ctx.arc(-r * 0.2, r * 0.05, r * 0.42, 0, 7); ctx.fillStyle = BUN_D; ctx.fill();
    ctx.beginPath(); ctx.arc(-r * 0.22, r * 0.02, r * 0.38, 0, 7); ctx.fillStyle = BUN; ctx.fill();
    ctx.fillStyle = "#FFF4DA"; [[-0.3, -0.1], [-0.1, -0.15], [-0.2, 0.1], [-0.35, 0.12], [-0.05, 0.08], [-0.25, -0.22]].forEach(([x, y], i) => { ctx.save(); ctx.translate(r * x, r * y); ctx.rotate(i); ctx.beginPath(); ctx.ellipse(0, 0, 9, 5, 0, 0, 7); ctx.fill(); ctx.restore(); });
    ctx.restore();
  }
  /** A red barn with a white X door, centred at 0,0 (about 300 x 270 at s = 1). */
  function barn(ctx) {
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
    ctx.beginPath(); ctx.moveTo(-150, -30); ctx.lineTo(-100, -120); ctx.lineTo(0, -150); ctx.lineTo(100, -120); ctx.lineTo(150, -30); ctx.lineTo(150, 120); ctx.lineTo(-150, 120); ctx.closePath(); ctx.fillStyle = BARN; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-162, -26); ctx.lineTo(-108, -128); ctx.lineTo(0, -162); ctx.lineTo(108, -128); ctx.lineTo(162, -26); ctx.lineWidth = 14; ctx.strokeStyle = C.paper; ctx.lineJoin = "round"; ctx.stroke();
    rrect(ctx, -58, 10, 116, 110, 4); ctx.fillStyle = "#B8332C"; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.paper; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, 10); ctx.lineTo(58, 120); ctx.moveTo(58, 10); ctx.lineTo(-58, 120); ctx.stroke();
    rrect(ctx, -34, -96, 68, 58, 4); ctx.fillStyle = C.ink; ctx.fill(); ctx.stroke(); // the loft window: the "?" sits here
  }
  /** A field of crop rows with a few stalks. */
  function field(ctx) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(-110, 60); ctx.lineTo(110, 60); ctx.lineTo(80, -40); ctx.lineTo(-80, -40); ctx.closePath(); ctx.fillStyle = "#6B4A2A"; ctx.fill();
    ctx.strokeStyle = C.green; ctx.lineWidth = 9; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) { const y = -28 + i * 21, hw = lerp(78, 104, i / 4); ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.stroke(); }
    ctx.strokeStyle = C.gold; ctx.lineWidth = 7;
    [-60, -20, 20, 60].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, -95); ctx.stroke(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(x, -100, 10, 20, 0, 0, 7); ctx.fill(); });
    ctx.restore();
  }
  // payee pictures, drawn in paper on an ink badge
  const icon = {
    chef(ctx) { ctx.beginPath(); ctx.arc(0, 10, 20, 0, 7); ctx.fill(); [-17, 0, 17].forEach((x) => { ctx.beginPath(); ctx.arc(x, -30, 16, 0, 7); ctx.fill(); }); ctx.fillRect(-20, -30, 40, 20); rrect(ctx, -30, 34, 60, 26, 12); ctx.fill(); },
    server(ctx) { ctx.beginPath(); ctx.arc(0, 8, 34, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, -32, 7, 0, 7); ctx.fill(); rrect(ctx, -46, 10, 92, 10, 5); ctx.fill(); rrect(ctx, -6, 20, 12, 30, 4); ctx.fill(); },
    dishes(ctx) { ctx.lineWidth = 8; ctx.strokeStyle = ctx.fillStyle; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 34 - i * 18, 42, 12, 0, 0, 7); ctx.stroke(); } [[-24, -30, 10], [6, -42, 14], [30, -26, 8]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = 5; ctx.stroke(); }); },
    store(ctx) { ctx.fillRect(-42, -6, 84, 56); ctx.beginPath(); ctx.moveTo(-50, -6); ctx.lineTo(-40, -42); ctx.lineTo(40, -42); ctx.lineTo(50, -6); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(-12, 16, 24, 34); [-40, -20, 0, 20].forEach((x, i) => { if (i % 2) ctx.fillRect(x, -42, 20, 36); }); },
    flame(ctx) { ctx.beginPath(); ctx.moveTo(0, -50); ctx.bezierCurveTo(34, -12, 40, 20, 0, 48); ctx.bezierCurveTo(-40, 20, -34, -12, 0, -50); ctx.fillStyle = C.gold; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -6); ctx.bezierCurveTo(16, 12, 16, 30, 0, 44); ctx.bezierCurveTo(-16, 30, -16, 12, 0, -6); ctx.fillStyle = C.red; ctx.fill(); },
    bulb(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, -12, 30, 0, 7); ctx.fill(); ctx.fillStyle = C.paper; rrect(ctx, -14, 16, 28, 26, 5); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 26); ctx.lineTo(14, 26); ctx.moveTo(-14, 34); ctx.lineTo(14, 34); ctx.stroke(); },
    truck(ctx) { rrect(ctx, -52, -30, 66, 50, 5); ctx.fill(); ctx.beginPath(); ctx.moveTo(18, -14); ctx.lineTo(40, -14); ctx.lineTo(54, 4); ctx.lineTo(54, 20); ctx.lineTo(18, 20); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.ink; [-32, 34].forEach((x) => { ctx.beginPath(); ctx.arc(x, 24, 13, 0, 7); ctx.fill(); }); ctx.fillStyle = C.paper; [-32, 34].forEach((x) => { ctx.beginPath(); ctx.arc(x, 24, 5, 0, 7); ctx.fill(); }); },
    box(ctx) { ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(42, -24); ctx.lineTo(42, 26); ctx.lineTo(0, 46); ctx.lineTo(-42, 26); ctx.lineTo(-42, -24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-42, -24); ctx.lineTo(0, -4); ctx.lineTo(42, -24); ctx.moveTo(0, -4); ctx.lineTo(0, 46); ctx.stroke(); },
    plant(ctx) { ctx.beginPath(); ctx.moveTo(-50, 44); ctx.lineTo(-50, -4); ctx.lineTo(-24, -20); ctx.lineTo(-24, -4); ctx.lineTo(2, -20); ctx.lineTo(2, -4); ctx.lineTo(28, -20); ctx.lineTo(28, 44); ctx.closePath(); ctx.fill(); ctx.fillRect(34, -46, 16, 90); ctx.fillStyle = "rgba(244,238,220,.55)"; ctx.beginPath(); ctx.arc(46, -58, 10, 0, 7); ctx.arc(32, -70, 8, 0, 7); ctx.fill(); ctx.fillStyle = C.green; [-40, -14, 12].forEach((x) => ctx.fillRect(x, 12, 14, 14)); },
  };
  function badge(ctx, name, x, y, k, glow = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.shadowColor = glow ? `rgba(43,227,138,${0.8 * glow})` : "rgba(0,0,0,.45)"; ctx.shadowBlur = glow ? 40 : 18; ctx.shadowOffsetY = glow ? 0 : 8;
    ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 6; ctx.strokeStyle = C.green; ctx.stroke();
    ctx.scale(1.5, 1.5); ctx.fillStyle = C.paper; ctx.strokeStyle = C.paper; icon[name](ctx);
    ctx.restore();
  }

  // the three groups of payees: each picture pops on its word; the row slides out when the next one comes
  const GROUPS = [
    { t0: T.kitchen, t1: T.rent, items: [["chef", T.cooks], ["server", T.servers], ["dishes", T.dish]] },
    { t0: T.rent, t1: T.trucks, items: [["store", T.rentW], ["flame", T.gas], ["bulb", T.electric]] },
    { t0: T.trucks, t1: T.reveal, items: [["truck", T.truck], ["box", T.pack], ["plant", T.plants]] },
  ];
  const ROWY = 1135, COLS = [250, 540, 830];
  const B1 = { x: 540, y: 735, w: 620, h: 270 }, B20 = { x: 540, y: 735, w: 780, h: 330 };

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const hop = (t0, h = 36) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const LANE = 1300;
    let x, y = LANE, run = false, flip = false, look = [0.7, -0.4];
    const s = 0.27;
    if (t < T.from - 0.1) { // runs in beside the plate, then looks up at the bill
      const k = tw(t, 0, 0.9, ease.easeCubicOut); x = lerp(-120, 150, k); run = k < 1;
      y -= hop(T.n20, 40) + hop(T.meal, 30) + hop(T.farm0, 30) + hop(T.dollar, 40);
    } else if (t < T.grocery) { // runs along the road from the field to the plate
      const k = tw(t, T.from, T.plate + 0.1, ease.easeSinInOut);
      x = lerp(230, 820, k); y = 1165 - 70 - 10 * Math.sin(k * Math.PI * 6) ** 2; run = k > 0 && k < 1;
      if (t < T.from) { const kk = tw(t, T.from - 0.1, T.from + 0.15); x = lerp(150, 230, kk); y = lerp(LANE, 1095, kk); }
    } else if (t < T.out) { // next to the cart, hops when the farm part lights up
      const k = tw(t, T.grocery, T.grocery + 0.5); x = lerp(820, 860, k); y = lerp(1095, LANE, k); run = k > 0 && k < 1; flip = k > 0 && k < 1 ? false : true;
      look = [-0.7, -0.6]; y -= hop(T.n185, 46);
    } else if (t < T.reveal) { // under each payee in turn, as the money goes to it
      const stops = [{ t: T.out, x: 860 }, { t: T.food - 0.1, x: 690 }];
      GROUPS.forEach((g) => g.items.forEach(([, tt], j) => stops.push({ t: tt - 0.12, x: COLS[j] + 60 })));
      let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j].t) i = j;
      const a = stops[Math.max(0, i - 1)].x, b = stops[i].x, k = tw(t, stops[i].t, stops[i].t + 0.35);
      x = lerp(a, b, k); run = k > 0 && k < 1; flip = b < a && run; y -= 28 * Math.sin(Math.PI * k);
      look = [flip ? 0.6 : -0.6, -0.7];
    } else { // follows the farm's strip to the barn, jumps on the answer
      const k = tw(t, T.reveal, T.reveal + 0.6); x = lerp(COLS[2] + 60, 770, k); run = k > 0 && k < 1; flip = true; look = [0.6, -0.5];
      y -= hop(T.grew, 30) + hop(T.seven, 30);
    }
    y -= 44 * bump(t, T.n142, 0.55);
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n142, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const nb = bump(t, T.n20, 0.45) + bump(t, T.n185 - 0.05, 0.45) + bump(t, T.n20b, 0.45) + bump(t, T.seven, 0.45);
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * nb + 0.06 * bump(t, T.n142, 0.5)
      + 0.035 * win(t, T.n185 - 0.3, T.out, 0.4, 0.3) + 0.045 * win(t, T.reveal, D + 1, 0.7, 0.3);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ----- headline: the "?" is answered only when the narrator says it -----
    const solved = t >= T.n142;
    if (!bare) headline(ctx, "A $20 RESTAURANT MEAL", solved ? `THE FARM GETS $${FARM20.toFixed(2)}` : "THE FARM GETS ?", 1, { k2: 1 + 0.08 * bump(t, T.farm0) + 0.08 * bump(t, T.n142, 0.5) });

    const float = Math.sin(t * 1.4) * 6;

    // ----- 1. the meal, paid with a $20 bill (until the food dollar takes over) -----
    const mealA = 1 - tw(t, T.every0 - 0.2, T.dollar);
    if (mealA > 0) {
      const up = tw(t, T.every0 - 0.2, T.dollar, ease.easeCubicIn);
      ctx.save(); ctx.globalAlpha = mealA; ctx.translate(0, -200 * up);
      const bk = (t < 0.05 ? 1 : 0.9 + 0.1 * pop(t, 0, 0.3)) * (1 + 0.08 * bump(t, T.n20, 0.4));
      ctx.save(); ctx.translate(540, 640 + float); ctx.rotate(-0.06); ctx.scale(bk * 0.82, bk * 0.82); bill(ctx, B20.w, B20.h, "$20"); ctx.restore();
      ctx.save(); ctx.translate(540, 1010 - float * 0.5); const pk = 1 + 0.06 * bump(t, T.meal, 0.4); ctx.scale(pk, pk); plate(ctx, 225); ctx.restore();
      ctx.restore();
    }

    // ----- 2. the food dollar: a $1 bill; the road from the field to the plate -----
    const oneA = win(t, T.dollar - 0.15, T.outW + 0.2, 0.2, 0.3);
    if (oneA > 0) {
      const away = tw(t, T.outW - 0.1, T.outW + 0.35, ease.easeCubicIn);
      const k = (0.7 + 0.3 * pop(t, T.dollar - 0.15, 0.35)) * (1 + 0.05 * bump(t, T.n185, 0.4));
      ctx.save(); ctx.globalAlpha = oneA; ctx.translate(B1.x - 700 * away, B1.y + float - 150 * away); ctx.rotate(-0.4 * away); ctx.scale(k, k);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rrect(ctx, -B1.w / 2, -B1.h / 2, B1.w, B1.h, 18); ctx.fillStyle = C.green; ctx.fill(); ctx.restore();
      bill(ctx, B1.w, B1.h, "$1");
      const g = tw(t, T.n185 - 0.15, T.n185 + 0.45, ease.easeCubicOut); // the farm part of the grocery dollar, to scale
      if (g > 0) {
        ctx.save(); rrect(ctx, -B1.w / 2, -B1.h / 2, B1.w, B1.h, 18); ctx.clip();
        ctx.fillStyle = C.gold; ctx.globalAlpha = 0.92; ctx.fillRect(-B1.w / 2, -B1.h / 2, B1.w * GROCERY * g, B1.h); ctx.restore();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-B1.w / 2 + B1.w * GROCERY * g, -B1.h / 2); ctx.lineTo(-B1.w / 2 + B1.w * GROCERY * g, B1.h / 2); ctx.stroke();
      }
      ctx.restore();
      // the farm's cents of the grocery dollar, under its strip
      const lA = win(t, T.n185 - 0.1, T.outW, 0.15, 0.2);
      if (lA > 0) { const lk = 0.7 + 0.3 * pop(t, T.n185 - 0.1, 0.3); ctx.save(); ctx.translate(B1.x - B1.w / 2 + B1.w * GROCERY / 2 + 40, B1.y + B1.h / 2 + 95); ctx.scale(lk, lk); text(ctx, "18.5¢", 0, 0, { font: FONT, size: 104, fill: C.gold, alpha: lA, stroke: C.ink, sw: 18 }); ctx.restore(); }
    }
    const roadA = win(t, T.from - 0.2, T.grocery + 0.1, 0.2, 0.3);
    if (roadA > 0) { // field -> plate
      const d = tw(t, T.from, T.plate, ease.easeSinInOut), y = 1165;
      ctx.save(); ctx.globalAlpha = roadA;
      ctx.strokeStyle = C.paper; ctx.lineWidth = 10; ctx.setLineDash([26, 18]); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(lerp(300, 760, d), y); ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(200, y - 10); const fk = pop(t, T.field - 0.1, 0.3) * (1 + 0.1 * bump(t, T.field, 0.4)); ctx.scale(fk, fk); field(ctx); ctx.restore();
      ctx.save(); ctx.translate(870, y); const pk = pop(t, T.plate - 0.1, 0.3); ctx.scale(pk, pk); plate(ctx, 90, 0.9); ctx.restore();
      ctx.restore();
    }
    const cartA = win(t, T.store - 0.1, T.out + 0.1, 0.2, 0.3);
    if (cartA > 0) { // the grocery cart, then the farm it pays
      const ck = pop(t, T.store - 0.1, 0.3);
      ctx.save(); ctx.globalAlpha = cartA; ctx.translate(560, 1150); ctx.scale(ck * 1.5, ck * 1.5); ctx.fillStyle = C.paper; ctx.strokeStyle = C.paper;
      ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(-58, -50); ctx.lineTo(-38, 30); ctx.lineTo(52, 30); ctx.lineTo(66, -30); ctx.lineTo(-50, -30); ctx.stroke();
      [[-30, 52], [44, 52]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); });
      ctx.fillStyle = C.green; ctx.fillRect(-36, -26, 26, 22); ctx.fillStyle = C.gold; ctx.fillRect(-6, -40, 22, 36); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(38, -12, 14, 0, 7); ctx.fill();
      ctx.restore();
    }

    // ----- 3. the restaurant's $20 and everyone it pays -----

    const bigA = t < t20 ? 0 : 1;
    const revealK = tw(t, T.seven - 0.1, T.cents + 0.1); // the farm strip glows, then is cut off and carried to the barn
    const fall = tw(t, T.cents + 0.05, T.cents + 0.75, ease.easeCubicInOut);
    if (bigA > 0) {
      const k = 0.6 + 0.4 * pop(t, t20, 0.4), drop = 260 * (1 - tw(t, t20, t20 + 0.35, ease.easeCubicOut));
      const pulse = GROUPS.reduce((s, g) => s + g.items.reduce((s2, [, tt]) => s2 + bump(t, tt, 0.35), 0), 0);
      const lift = tw(t, T.cents + 0.2, T.cents + 0.9); // the rest of the bill steps back for the answer
      const bx = B20.x, by = B20.y - drop + float - 60 * lift, sc = k * (1 + 0.03 * pulse) * (1 - 0.15 * lift);
      const dim = 1 - 0.5 * tw(t, T.cents, T.cents + 0.5);
      ctx.save(); ctx.translate(bx, by); ctx.scale(sc, sc);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 34; ctx.shadowOffsetY = 16; rrect(ctx, -B20.w / 2, -B20.h / 2, B20.w, B20.h, 18); ctx.fillStyle = C.green; ctx.fill(); ctx.restore();
      // the bill minus the farm strip (drawn clipped), dimmed once the strip is cut off
      const sw = B20.w * OUT;
      ctx.save(); ctx.globalAlpha = dim; ctx.beginPath(); ctx.rect(-B20.w / 2 + sw * (fall > 0 ? 1 : 0), -B20.h / 2 - 5, B20.w, B20.h + 10); ctx.clip(); bill(ctx, B20.w, B20.h, "$20"); ctx.restore();
      // the farm strip: 7.1% of the bill's width, to scale
      const fx = lerp(0, 150, fall), fy = lerp(0, 470, fall), fs = lerp(1, 0.75, fall); // lands beside the barn
      ctx.save(); ctx.translate(fx - B20.w / 2 + sw / 2, fy); ctx.rotate(-0.25 * Math.sin(Math.PI * fall)); ctx.scale(fs, fs); ctx.translate(B20.w / 2 - sw / 2, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(-B20.w / 2, -B20.h / 2, sw, B20.h); ctx.clip(); bill(ctx, B20.w, B20.h, "$20");
      if (revealK > 0) { ctx.globalAlpha = 0.9 * revealK; ctx.fillStyle = C.gold; ctx.fillRect(-B20.w / 2, -B20.h / 2, sw, B20.h); }
      ctx.restore();
      if (revealK > 0) { ctx.save(); ctx.shadowColor = `rgba(255,197,61,${revealK})`; ctx.shadowBlur = 30 + 14 * Math.sin(t * 6); rrect(ctx, -B20.w / 2, -B20.h / 2, sw, B20.h, 6); ctx.lineWidth = 6; ctx.strokeStyle = C.gold; ctx.stroke(); ctx.restore(); }
      ctx.restore();
      // the cut line, drawn down the bill on "seven"
      const cl = tw(t, T.seven - 0.1, T.seven + 0.3) * (1 - tw(t, T.cents + 0.05, T.cents + 0.3));
      if (cl > 0) { ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); ctx.shadowColor = C.gold; ctx.shadowBlur = 16; ctx.beginPath(); ctx.moveTo(-B20.w / 2 + sw, -B20.h / 2 - 20); ctx.lineTo(-B20.w / 2 + sw, -B20.h / 2 - 20 + (B20.h + 40) * cl); ctx.stroke(); ctx.restore(); }
      ctx.restore();

      // the money streams down from the bill to each payee as it is named
      GROUPS.forEach((g, gi) => {
        const slide = tw(t, g.t1 - 0.15, g.t1 + 0.25, ease.easeCubicIn), a = win(t, g.t0 - 0.2, g.t1 + 0.25, 0.15, 0.4);
        if (a <= 0 || t > g.t1 + 0.3) return;
        g.items.forEach(([n, tt], j) => {
          const k = pop(t, tt - 0.08, 0.32), x = COLS[j] - 900 * slide, y = ROWY + float * 0.4;
          if (k <= 0) return;
          const flow = clamp((t - tt + 0.08) / 0.5);
          ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.green; ctx.lineWidth = 8; ctx.setLineDash([4, 22]); ctx.lineCap = "round"; ctx.lineDashOffset = -t * 120;
          ctx.beginPath(); ctx.moveTo(lerp(bx, x, 0.3), by + B20.h / 2 - 10); ctx.lineTo(lerp(lerp(bx, x, 0.3), x, flow), lerp(by + B20.h / 2 - 10, y - 96, flow)); ctx.stroke(); ctx.restore();
          ctx.save(); ctx.globalAlpha = a; badge(ctx, n, x, y, k * (1 + 0.15 * bump(t, tt, 0.35)), bump(t, tt, 0.6)); ctx.restore();
        });
      });
      // "more than food": a small plate where the payees will be
      const fA = win(t, T.food - 0.1, T.kitchen + 0.1, 0.15, 0.25);
      if (fA > 0) { ctx.save(); ctx.globalAlpha = fA; ctx.translate(540, ROWY); const kk = pop(t, T.food - 0.1, 0.3); ctx.scale(kk, kk); plate(ctx, 110, 0.9); ctx.restore(); }
    }

    // ----- 4. the barn: a "?" in its loft until the last word -----
    const barnK = pop(t, T.farmsR - 0.1, 0.35);
    if (barnK > 0) {
      const BX = 540, BY = 1185;
      ctx.save(); ctx.translate(BX, BY + float * 0.3); ctx.scale(barnK * 0.95, barnK * 0.95); barn(ctx); ctx.restore();
      const qA = 1 - clamp((t - T.n142 + 0.05) / 0.1);
      if (qA > 0) { const qs = (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.25 * bump(t, T.farmsR, 0.5)); text(ctx, "?", BX, BY - 64 * 0.95 + 4, { font: FONT, size: 62 * qs * barnK, fill: C.gold, alpha: qA, stroke: C.ink, sw: 8 }); }
      if (t >= T.n142 - 0.05) { const k = 0.6 + 0.4 * pop(t, T.n142 - 0.05, 0.3); ctx.save(); ctx.translate(540, 935); ctx.scale(k, k); text(ctx, `$${FARM20.toFixed(2)}`, 0, 0, { font: FONT, size: 140, fill: C.gold, stroke: C.ink, sw: 20, shadow: {} }); ctx.restore(); }
    }

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n20, type: "pop" }, { t: T.meal, type: "pop" }, { t: T.farm0, type: "pop" },
    { t: T.every0 - 0.2, type: "swish" }, { t: T.dollar - 0.15, type: "pop" }, { t: T.field - 0.1, type: "pop" }, { t: T.from, type: "whoosh", dur: 0.5 }, { t: T.plate - 0.1, type: "pop" },
    { t: T.store - 0.1, type: "pop" }, { t: T.n185 - 0.15, type: "rise", dur: 0.5 }, { t: T.n185 + 0.3, type: "thud" },
    { t: T.outW - 0.1, type: "swish" }, { t: t20, type: "whoosh", dur: 0.4 }, { t: t20 + 0.35, type: "thud" }, { t: T.food - 0.1, type: "pop" },
    ...GROUPS.flatMap((g, i) => [...(i ? [{ t: g.t0 - 0.15, type: "swish" }] : []), ...g.items.map(([, tt]) => ({ t: tt - 0.08, type: "pop" }))]),
    { t: T.reveal - 0.15, type: "swish" }, { t: T.farmsR - 0.1, type: "pop" },
    { t: T.seven - 0.1, type: "rise", dur: Math.max(0.5, T.n142 - T.seven - 0.1) }, { t: T.cents + 0.05, type: "swish" }, { t: T.n142 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
