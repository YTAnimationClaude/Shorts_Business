// Starbucks keeps surprisingly little of your $6 latte (Where Your Money Goes, idea starbucks-latte-keeps)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one tall latte glass that IS your $6, drawn as a true-scale stack (straight sides, so height = money):
//   bottom  31%   product and distribution (coffee, milk, cup, trucks)       6 x 0.31  = $1.86 ("less than $2")
//   middle  61.1% the stores and everything else (one band, no inner line: its parts are not known here)
//   top      7.9% the foam = Starbucks' GAAP operating profit, fiscal 2025    6 x 0.079 = $0.474 ("about 47 cents")
//   31 + 61.1 + 7.9 = 100. Six tick marks on the glass mark the six dollars (each 1/6 of the height).
// The camera visits each band as it is named; who gets paid appears as pictures beside the glass, never as amounts.
// The foam carries a "?" until the last word.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const P_PRODUCT = 0.31, P_PROFIT = 0.079, P_REST = 1 - P_PRODUCT - P_PROFIT; // 0.611
// the glass: straight sides, inner liquid area from TOP to BOT
const GX = 380, GW = 440, TOP = 570, BOT = 1340, GH = BOT - TOP; // 770 px = $6
const yProd = BOT - GH * P_PRODUCT, yRest = yProd - GH * P_REST; // band edges; the foam is TOP..yRest
const COFFEE = "#5B3216", LATTE = "#C89A6A", FOAM = C.paper; // props only
const IX = 830; // the column of pictures to the right of the glass
const QX = 835, QY = 870, QR = 118; // the callout for the hidden slice

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    sb0: wt("hook", /Starbucks/), keeps0: wt("hook", /keeps/), little: wt("hook", /little/), six0: wt("hook", /\$6/), latte0: wt("hook", /latte/),
    rep: B.report.start, report: wt("report", /report/), every: wt("report", /every/), dollar: wt("report", /dollar/), sales: wt("report", /sales/), follow: wt("report", /follow/), six1: wt("report", /six/),
    prod: B.product.start, two: wt("product", /\$2/), coffee: wt("product", /coffee/), milk: wt("product", /milk/), cup: wt("product", /cup/), trucks: wt("product", /trucks/), store1: wt("product", /store/),
    stores: B.stores.start, biggest: wt("stores", /biggest/), runs: wt("stores", /runs/), baristas: wt("stores", /barista/), benefits: wt("stores", /benefits/), rent: wt("stores", /rent/), lights: wt("stores", /lights/),
    office: B.office.start, head: wt("office", /head/), worn: wt("office", /worn/), costly: wt("office", /costly/), shake: wt("office", /shake/), closed: wt("office", /closed/),
    left: B.left.start, leftW: wt("left", /^left/), profit: wt("left", /profit/), tax: wt("left", /tax/),
    rev: B.reveal.start, avg: wt("reveal", /average/), six2: wt("reveal", /\$6/), sbR: wt("reveal", /Starbucks/), keepsR: wt("reveal", /keeps/), about: wt("reveal", /about/),
  };
  T.n47 = Math.min(wt("reveal", /47/), T.about + 0.8); // the answer is the last thing said, and the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- camera: [time, [pivot x, pivot y, zoom]]; the frame scales about the pivot, which stays where it is on screen ----------
  const midProd = (yProd + BOT) / 2, midRest = (yRest + yProd) / 2, midFoam = (TOP + yRest) / 2;
  const CAM = [
    [0, [380, 900, 1.05]], [1.2, [380, 900, 1.0]],
    [T.prod - 0.25, [380, 900, 1.0]], [T.prod + 0.5, [300, midProd, 1.12]],
    [T.stores - 0.25, [300, midProd, 1.12]], [T.stores + 0.5, [300, midRest, 1.07]],
    [T.left - 0.25, [300, midRest, 1.07]], [T.left + 0.55, [420, TOP, 1.2]],
    [T.rev - 0.1, [420, TOP, 1.2]], [T.rev + 0.7, [380, 900, 1.0]],
    [T.n47 - 0.15, [380, 900, 1.0]], [T.n47 + 0.4, [560, TOP, 1.12]],
  ];
  const cam = (t) => keys(t, CAM);

  // ---------- small pictures, each centred at 0,0, about 120 px ----------
  const icon = {
    bean(ctx) { ctx.fillStyle = COFFEE; ctx.beginPath(); ctx.ellipse(0, 0, 34, 46, 0.5, 0, 7); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.strokeStyle = LATTE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14, -30); ctx.bezierCurveTo(10, -10, -10, 10, 14, 30); ctx.stroke(); },
    milk(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-28, -20); ctx.lineTo(0, -48); ctx.lineTo(28, -20); ctx.lineTo(28, 46); ctx.lineTo(-28, 46); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(-28, 4, 56, 22); ctx.fillStyle = C.paper; ctx.fillRect(-8, -56, 16, 12); },
    cup(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-30, -36); ctx.lineTo(30, -36); ctx.lineTo(22, 46); ctx.lineTo(-22, 46); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#2A5A49"; rrect(ctx, -36, -50, 72, 16, 6); ctx.fill(); ctx.fillStyle = LATTE; ctx.fillRect(-27, -4, 52, 24); },
    truck(ctx) { ctx.fillStyle = C.paper; rrect(ctx, -54, -36, 70, 54, 6); ctx.fill(); ctx.fillStyle = C.green; rrect(ctx, 18, -18, 34, 36, 6); ctx.fill(); ctx.fillStyle = "#0B2219"; ctx.fillRect(28, -12, 16, 12); [-34, 34].forEach((x) => { ctx.beginPath(); ctx.arc(x, 22, 13, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.paper; ctx.stroke(); }); },
    barista(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(0, -28, 20, 0, 7); ctx.fill(); rrect(ctx, -30, -4, 60, 52, 18); ctx.fill(); ctx.fillStyle = C.green; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(22, 48); ctx.lineTo(-22, 48); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.ink; ctx.fillRect(-24, -52, 48, 10); },
    rent(ctx) { ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(-46, -6); ctx.lineTo(0, -48); ctx.lineTo(46, -6); ctx.closePath(); ctx.fill(); ctx.fillRect(-36, -8, 72, 54); ctx.fillStyle = "#0B2219"; ctx.fillRect(-10, 14, 20, 32); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(24, 10, 8, 0, 7); ctx.fill(); ctx.fillRect(22, 10, 4, 22); },
    bulb(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, -12, 32, 0, 7); ctx.fill(); ctx.fillStyle = C.paper; ctx.fillRect(-16, 18, 32, 24); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-16, 26); ctx.lineTo(16, 26); ctx.moveTo(-16, 34); ctx.lineTo(16, 34); ctx.stroke(); },
    tower(ctx) { ctx.fillStyle = C.paper; ctx.fillRect(-34, -52, 68, 104); ctx.fillStyle = "#0B2219"; for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-26 + c * 20, -44 + r * 19, 12, 11); },
    gear(ctx) { ctx.save(); ctx.fillStyle = C.paper; for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.fillRect(-9, -46, 18, 20); } ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.fill(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(10, -40); ctx.lineTo(-2, -12); ctx.lineTo(12, 4); ctx.lineTo(0, 30); ctx.stroke(); },
    closed(ctx) { ctx.fillStyle = C.paper; ctx.fillRect(-44, -30, 88, 72); ctx.fillStyle = "#2A5A49"; ctx.fillRect(-50, -46, 100, 20); ctx.fillStyle = "#0B2219"; ctx.fillRect(-14, 4, 28, 38); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(40, 40); ctx.moveTo(40, -40); ctx.lineTo(-40, 40); ctx.stroke(); },
  };
  function glyph(ctx, name, x, y, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); icon[name](ctx); ctx.restore(); }
  function bill(ctx, w = 110, h = 50) {
    rrect(ctx, -w / 2, -h / 2, w, h, 7); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, h * 0.28, h * 0.32, 0, 0, 7); ctx.strokeStyle = "rgba(3,16,11,.45)"; ctx.lineWidth = 3; ctx.stroke();
  }
  function flyBill(ctx, t, t0, a, b, { d = 0.5, s = 1, h = 110 } = {}) {
    if (t < t0 || t > t0 + d + 0.05) return;
    const k = ease.easeCubicInOut(clamp((t - t0) / d)), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - h * Math.sin(Math.PI * k);
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.6 * Math.sin(k * 6)); const sc = s * (1 - 0.4 * k * k); ctx.scale(sc, sc); bill(ctx); ctx.restore();
  }

  // ---------- the glass of latte: your $6 ----------
  function glass(ctx, t) {
    const x0 = GX - GW / 2, x1 = GX + GW / 2;
    // highlights: which band the narrator is on
    const hiProd = win(t, T.prod, T.stores - 0.1, 0.25, 0.3), hiRest = win(t, T.stores, T.left - 0.1, 0.25, 0.3), hiFoam = tw(t, T.left - 0.05, T.left + 0.3);
    const dimP = 1 - 0.45 * Math.max(hiRest, hiFoam * (1 - tw(t, T.rev, T.rev + 0.4))), dimR = 1 - 0.45 * Math.max(hiProd, hiFoam * (1 - tw(t, T.rev, T.rev + 0.4)));
    // fill rises at the start (the glass is poured as the hook names the latte)
    const fill = 0.82 + 0.18 * tw(t, 0, 0.9, ease.easeCubicOut);
    const surf = BOT - GH * fill;
    ctx.save(); ctx.beginPath(); rrect(ctx, x0, TOP - 40, GW, BOT - TOP + 40, [0, 0, 46, 46]); ctx.clip();
    const wave = (x) => 6 * Math.sin(x / 40 + t * 3);
    // bottom band: coffee (espresso)
    ctx.globalAlpha = dimP; ctx.fillStyle = COFFEE; ctx.fillRect(x0, yProd, GW, BOT - yProd);
    // middle band: latte
    ctx.globalAlpha = dimR; ctx.fillStyle = LATTE; ctx.fillRect(x0, Math.max(yRest, surf), GW, yProd - Math.max(yRest, surf));
    // top band: the foam
    ctx.globalAlpha = 1;
    const foamTop = Math.max(TOP, surf - 0) ;
    ctx.fillStyle = hiFoam > 0 ? lerpColor(FOAM, "#FFF6D8", hiFoam) : FOAM;
    ctx.beginPath(); ctx.moveTo(x0, yRest + 4); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, foamTop + wave(x) * 0.6); ctx.lineTo(x1, yRest + 4); ctx.closePath(); ctx.fill();
    // foam bubbles
    ctx.fillStyle = "rgba(200,154,106,.35)"; for (let i = 0; i < 14; i++) { const bx = x0 + 20 + ((i * 53) % (GW - 40)), by = lerp(foamTop + 14, yRest - 8, ((i * 37) % 10) / 10); ctx.beginPath(); ctx.arc(bx, by, 4 + (i % 3) * 2, 0, 7); ctx.fill(); }
    // the reveal: the foam turns gold when the number is said
    const g = tw(t, T.n47 - 0.05, T.n47 + 0.25);
    if (g > 0) { ctx.globalAlpha = g; ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(x0, yRest + 4); for (let x = x0; x <= x1; x += 10) ctx.lineTo(x, foamTop + wave(x) * 0.6); ctx.lineTo(x1, yRest + 4); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    // soft lines between the bands
    ctx.fillStyle = "rgba(3,16,11,.35)"; ctx.fillRect(x0, yProd - 2, GW, 4); ctx.fillRect(x0, yRest - 1, GW, 3);
    // glass shine
    ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(x0 + 26, TOP - 30, 26, GH + 10); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x0 + 64, TOP - 30, 12, GH + 10);
    ctx.restore();
    // band outlines when highlighted
    const outline = (y0, y1, a, col) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.shadowColor = col; ctx.shadowBlur = 26; rrect(ctx, x0 - 14, y0 - 6, GW + 28, y1 - y0 + 12, 18); ctx.stroke(); ctx.restore(); };
    outline(yProd, BOT, hiProd, C.green); outline(yRest, yProd, hiRest, C.green); outline(TOP - 14, yRest, hiFoam, C.gold);
    // the glass itself
    ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = "rgba(244,238,220,.9)"; ctx.beginPath(); ctx.moveTo(x0 - 6, TOP - 60); ctx.lineTo(x0 - 6, BOT - 40); ctx.arcTo(x0 - 6, BOT + 6, x0 + 40, BOT + 6, 46); ctx.lineTo(x1 - 40, BOT + 6); ctx.arcTo(x1 + 6, BOT + 6, x1 + 6, BOT - 40, 46); ctx.lineTo(x1 + 6, TOP - 60); ctx.stroke(); ctx.restore();
    // six tick marks: one per dollar, flashing in turn on "follow your six"
    for (let i = 1; i < 6; i++) {
      const y = BOT - GH * i / 6, f = bump(t, lerp(T.follow, T.six1 + 0.1, i / 6), 0.45);
      ctx.save(); ctx.strokeStyle = f > 0.05 ? C.gold : "rgba(244,238,220,.85)"; ctx.lineWidth = 7 + 4 * f; ctx.beginPath(); ctx.moveTo(x0 - 6, y); ctx.lineTo(x0 + 34 + 30 * f, y); ctx.stroke(); ctx.restore();
    }
    // the price tag on a string from the rim
    const tk = 1 + 0.18 * bump(t, T.six0, 0.45) + 0.14 * bump(t, T.six1, 0.4) + 0.14 * bump(t, T.six2, 0.4), sw = 0.08 * Math.sin(t * 2.2);
    ctx.save(); ctx.translate(x1 + 6, TOP - 40); ctx.rotate(sw); ctx.strokeStyle = C.paper; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(70, 60); ctx.stroke();
    ctx.translate(120, 90); ctx.rotate(-0.12); ctx.scale(tk, tk); rrect(ctx, -70, -44, 140, 88, 14); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(-50, -24, 7, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); text(ctx, "$6", 8, 4, { font: FONT, size: 64, fill: C.ink }); ctx.restore();
    // text inside the bands, centred in them
    const kTwo = pop(t, T.two - 0.08, 0.3) * (1 - tw(t, T.stores - 0.1, T.stores + 0.2));
    if (kTwo > 0) { ctx.save(); ctx.translate(GX, midProd); ctx.scale(kTwo * (1 + 0.1 * bump(t, T.two, 0.4)), kTwo); text(ctx, "UNDER $2", 0, 0, { font: FONT, size: 70, fill: C.white, stroke: C.ink, sw: 14 }); ctx.restore(); }
    // the hidden slice: "?" in the foam, then the number
    const qa = (1 - tw(t, T.left - 0.1, T.left + 0.2)) * tw(t, T.keeps0, T.keeps0 + 0.3), qk = (1 + 0.07 * Math.sin(t * 5)) * (1 + 0.3 * bump(t, T.leftW, 0.5) + 0.25 * bump(t, T.profit, 0.5));
    const yq = (Math.max(TOP, foamTop) + yRest) / 2 + 2;
    if (qa > 0) text(ctx, "?", GX, yq, { font: FONT, size: 62 * qk, fill: C.gold, alpha: qa, stroke: C.ink, sw: 12 });
    // the callout: a line from the foam to a big circle that holds the "?", then the number
    const ca = pop(t, T.left - 0.05, 0.35);
    if (ca > 0) {
      const solved = t >= T.n47 - 0.04, kq = 1 + 0.06 * Math.sin(t * 5) + 0.25 * bump(t, T.profit, 0.5), kn = pop(t, T.n47 - 0.04, 0.32);
      ctx.save(); ctx.globalAlpha = clamp(ca); ctx.strokeStyle = C.gold; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x1 + 10, yq); ctx.lineTo(QX - QR * 0.75, QY - QR * 0.7); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(QX, QY); ctx.scale(ca * (1 + 0.08 * bump(t, T.n47, 0.5)), ca);
      ctx.beginPath(); ctx.arc(0, 0, QR, 0, 7); ctx.fillStyle = solved ? C.gold : C.ink; ctx.shadowColor = C.gold; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 8; ctx.strokeStyle = solved ? C.ink : C.gold; ctx.stroke();
      if (!solved) text(ctx, "?", 0, 6, { font: FONT, size: 150 * kq, fill: C.gold, stroke: C.ink, sw: 12 });
      else { ctx.scale(kn, kn); text(ctx, "47¢", 0, 4, { font: FONT, size: 96, fill: C.ink }); }
      ctx.restore();
    }
  }
  function lerpColor(a, b, k) { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const A = p(a), Bc = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, Bc[i], k))).join(",")})`; }

  // ---------- who gets paid: pictures beside the glass, one group per beat ----------
  const GROUPS = [
    { names: [["bean", T.coffee], ["milk", T.milk], ["cup", T.cup], ["truck", T.trucks]], from: T.prod, to: T.stores - 0.1, band: midProd, col: C.green },
    { names: [["barista", T.baristas], ["rent", T.rent], ["bulb", T.lights]], from: T.stores, to: T.office - 0.1, band: midRest, col: C.green },
    { names: [["tower", T.head], ["gear", T.worn], ["closed", T.closed]], from: T.office, to: T.left - 0.1, band: midRest, col: C.green },
  ];
  function payees(ctx, t) {
    GROUPS.forEach((g) => {
      const out = 1 - tw(t, g.to - 0.05, g.to + 0.25); if (t < g.from - 0.2 || out <= 0) return;
      const n = g.names.length, gap = 168, y0 = 960 - (n - 1) * gap / 2;
      g.names.forEach(([name, tt], i) => {
        const y = y0 + i * gap, k = pop(t, tt - 0.12, 0.32) * out;
        if (k <= 0) return;
        ctx.save(); ctx.translate(IX, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = g.col; ctx.stroke(); ctx.restore();
        glyph(ctx, name, IX, y, k * (1 + 0.22 * bump(t, tt, 0.4)), 1.0);
        flyBill(ctx, t, tt - 0.25, [GX + GW / 2 - 40, g.band], [IX - 20, y], { d: 0.4, s: 0.75, h: 60 });
      });
    });
  }

  // ---------- Buck is your money: he climbs the glass beside the band being paid ----------
  function buck(ctx, t) {
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const bx = GX - GW / 2 - 85, onFoam = GX - 120;
    const PATH = [[0, [bx, BOT - 60]], [T.prod + 0.2, [bx, BOT - 60]], [T.prod + 0.7, [bx, midProd]], [T.stores + 0.1, [bx, midProd]], [T.stores + 0.7, [bx, midRest + 60]],
      [T.left - 0.1, [bx, midRest + 60]], [T.left + 0.25, [bx, TOP - 90]], [T.left + 0.6, [onFoam, TOP - 50]]];
    const pos = (u) => keys(u, PATH);
    let [x, y] = pos(t);
    if (t < 0.9) x = lerp(bx + 40, bx, tw(t, 0, 0.9, ease.easeCubicOut));
    y -= hop(T.six0, 34) + hop(T.every, 40) + hop(T.six1, 40) + hop(T.two, 30) + hop(T.biggest, 36) + hop(T.costly, 30) + hop(T.profit, 40) + hop(T.n47, 22);
    const [px, py] = pos(t - 0.05), moving = t < 0.9 || Math.hypot(x - px, pos(t)[1] - py) > 1;
    drawBuck(ctx, x, y, { s: 0.34, t, run: moving, look: t > T.left ? [0.9, 0.3] : [0.9, -0.2] });
  }

  function draw(ctx, t) {
    const [fx, fy, zc] = cam(t);
    const shake = bump(t, T.n47, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = zc * (1 + 0.012 * Math.sin(t * 0.7) + 0.03 * bump(t, T.little, 0.45) + 0.03 * bump(t, T.every, 0.4) + 0.03 * bump(t, T.biggest, 0.45) + 0.04 * bump(t, T.leftW, 0.5) + 0.04 * bump(t, T.n47, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(fx + sx, fy + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    // every dollar of Starbucks' sales pours into the glass
    if (t > T.every - 0.2 && t < T.follow + 0.5) for (let i = 0; i < 8; i++) flyBill(ctx, t, T.every - 0.15 + i * 0.17, [GX + 380 - (i % 3) * 60, 420 + (i % 2) * 40], [GX + ((i * 47) % 200) - 100, TOP + 40], { d: 0.55, s: 0.75, h: 70 });
    glass(ctx, t);
    payees(ctx, t);
    buck(ctx, t);
    ctx.restore();
    // headline stays put while the camera moves: the second line is answered only when the narrator says it
    const solved = t >= T.n47 - 0.02;
    if (!bare) headline(ctx, "STARBUCKS KEEPS", solved ? "47¢ OF YOUR $6" : "LITTLE OF YOUR $6", 1, { k2: 1 + 0.08 * bump(t, T.little) + 0.1 * bump(t, T.n47, 0.5) });
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.six0, type: "pop" }, { t: T.little, type: "pop" },
    { t: T.every - 0.15, type: "rise", dur: 1.2 }, { t: T.six1 - 0.05, type: "swish" },
    { t: T.prod - 0.2, type: "whoosh", dur: 0.6 }, { t: T.two, type: "pop" },
    ...GROUPS.flatMap((g) => g.names.map(([, tt]) => ({ t: tt - 0.12, type: "pop" }))),
    { t: T.stores - 0.2, type: "whoosh", dur: 0.6 }, { t: T.office - 0.05, type: "swish" }, { t: T.closed, type: "thud" },
    { t: T.left - 0.2, type: "whoosh", dur: 0.6 }, { t: T.leftW, type: "pop" },
    { t: T.rev - 0.1, type: "whoosh", dur: 0.6 }, { t: T.keepsR, type: "rise", dur: Math.max(0.5, T.n47 - T.keepsR - 0.05) }, { t: T.n47 - 0.03, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
