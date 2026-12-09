// Nike keeps surprisingly little of a $100 sneaker (Where Your Money Goes, idea nike-sneaker-100-split)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one generic running shoe (no logo) seen from the side, cut heel to toe into true-scale slices:
// the width of each slice along the shoe is its share of the $100. Each slice drops out and turns to money as its
// amount is spoken; the tip of the toe keeps a "?" until the last word, then flies out as Nike's share.
// Arithmetic (one industry model of a typical $100 Nike shoe, as on the idea card; see script.json shares_of_100):
//   the store          100 - 50 wholesale          = $50.00 -> 50.0% of the length (heel half)
//   the factory        about $25                   = $25.00 -> 25.0%
//   shipping and duty  28.50 landed cost - 25      =  $3.50 ->  3.5%
//   Nike's own costs   21.50 gross - 4.50 net      = $17.00 -> 17.0% (never spoken or shown as a number)
//   Nike keeps         about $4.50                 =  $4.50 ->  4.5% (the reveal: the toe tip)
//   50 + 25 + 3.5 + 17 + 4.5 = 100
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const SHARE = { store: 50, factory: 25, ship: 3.5, costs: 17, keep: 4.5 };
const ORDER = ["store", "factory", "ship", "costs", "keep"];
const LEN = 870, SX = 90, SY = 1000; // the shoe: LEN px long, heel at SX, sole on the line y = SY
const SLICE = {}; { let a = 0; ORDER.forEach((k) => { const w = LEN * SHARE[k] / 100; SLICE[k] = { k, x0: a, x1: a + w, mid: a + w / 2 }; a += w; }); }
const usd = (v) => (Number.isInteger(v) ? `$${v}` : `$${v.toFixed(2)}`);

// the top line of the shoe, heel to toe (local coordinates, sole at y = 0, up is negative)
const TOP = [[6, -80], [0, -150], [6, -228], [36, -300], [70, -314], [130, -300], [200, -266], [252, -266], [292, -332], [328, -342], [560, -232], [690, -188], [790, -160], [848, -118], [872, -84]];
const topY = (x) => { for (let i = 1; i < TOP.length; i++) if (x <= TOP[i][0] || i === TOP.length - 1) { const [a, b] = [TOP[i - 1], TOP[i]]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); } return -80; };

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const about = wt("reveal", /About/);
  const T = {
    keeps0: wt("hook", /keeps/), little: wt("hook", /little/), n100: wt("hook", /\$100/), sneaker: wt("hook", /sneaker/),
    store: B.store.start, estimate: wt("store", /estimate/), storeW: wt("store", /store/), buys: wt("store", /buys/), n50: wt("store", /\$50/), half: wt("store", /half/), leaves: wt("store", /leaves/),
    factory: B.factory.start, nikes: wt("factory", /Nike/), n25: wt("factory", /\$25/), factoryW: wt("factory", /^factory$/), materials: wt("factory", /materials/), workers: wt("factory", /workers/), fprofit: wt("factory", /profit/),
    ship: B.ship.start, n350: wt("ship", /\$3/), ships: wt("ship", /ships/), ocean: wt("ship", /ocean/), duty: wt("ship", /duty/),
    left: B.left.start, leavesN: wt("left", /leaves/), n2150: wt("left", /\$21/),
    costs: B.costs.start, ads: wt("costs", /ads/), star: wt("costs", /star/), designers: wt("costs", /designers/), offices: wt("costs", /offices/), taxes: wt("costs", /taxes/), share: wt("costs", /share/),
    reveal: B.reveal.start, keepsR: wt("reveal", /keeps/), n100r: wt("reveal", /\$100/),
    n450: Math.min(wt("reveal", /\$4/), about + 0.32), // the answer is the last thing said, and the video ends on it
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // when each slice drops out, when its amount is said, and when its beat is over
  const S = {
    store: { cut: T.storeW - 0.1, n: T.n50, end: T.factory, label: "THE STORE", icon: "store" },
    factory: { cut: T.factory, n: T.n25, end: T.ship, label: "THE FACTORY", icon: "factory" },
    ship: { cut: T.ship, n: T.n350, end: T.left, label: "SHIPPING AND DUTY", icon: "ship" },
    costs: { cut: T.costs, n: T.ads, end: T.reveal, label: "NIKE'S OWN BILLS" },
  };
  const COST_ICONS = [["horn", T.ads], ["star", T.star], ["pencil", T.designers], ["tower", T.offices], ["coins", T.taxes]];
  const drop = (k, t) => (k === "keep" ? 0 : tw(t, S[k].cut, S[k].cut + 0.5, ease.easeBackOut.overshoot(1.6)));
  const money = (k, t) => (k === "keep" ? 0 : tw(t, S[k].n - 0.15, S[k].n + 0.3));
  const DROP = 86;

  // ---------- the camera: goes to each slice as it is named, back out for the reveal ----------
  const FOCUS = [[0, SX + LEN / 2], [S.store.cut, SX + SLICE.store.mid], [S.factory.cut, SX + SLICE.factory.mid], [S.ship.cut, SX + SLICE.ship.mid],
    [T.left, SX + (SLICE.costs.x0 + LEN) / 2], [T.reveal, SX + LEN / 2]];
  function cam(t) {
    let i = 0; for (let j = 1; j < FOCUS.length; j++) if (t >= FOCUS[j][0]) i = j;
    const prev = i ? FOCUS[i - 1][1] : FOCUS[0][1], k = tw(t, FOCUS[i][0], FOCUS[i][0] + 0.7);
    const fx = lerp(prev, FOCUS[i][1], k);
    const focused = clamp((t - S.store.cut) / 0.6) * (1 - tw(t, T.reveal, T.reveal + 0.6));
    const cx = lerp(540, fx, 0.25 * focused);
    const z = 1 + 0.05 * focused + 0.015 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.3, ease.easeCubicOut));
    return { cx, z };
  }
  const CAMY = 900;

  // ---------- props ----------
  function upperPath(ctx) {
    ctx.beginPath(); ctx.moveTo(TOP[0][0], TOP[0][1]);
    for (let i = 1; i < TOP.length - 1; i++) { const [x, y] = TOP[i], [nx, ny] = TOP[i + 1]; ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); }
    ctx.lineTo(TOP[TOP.length - 1][0], TOP[TOP.length - 1][1]); ctx.lineTo(6, -80); ctx.closePath();
  }
  /** The whole shoe at local 0,0 (sole on y = 0). */
  function shoe(ctx, t) {
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    // upper
    upperPath(ctx); ctx.fillStyle = C.white; ctx.fill();
    ctx.save(); upperPath(ctx); ctx.clip();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-10, -330); ctx.lineTo(70, -330); ctx.quadraticCurveTo(150, -180, 120, -60); ctx.closePath(); ctx.fill(); // heel counter
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(690, -60); ctx.quadraticCurveTo(660, -170, 720, -240); ctx.lineTo(900, -240); ctx.lineTo(900, -60); ctx.closePath(); ctx.fill(); // toe cap
    ctx.fillStyle = "rgba(3,16,11,.08)"; ctx.beginPath(); ctx.moveTo(150, -80); ctx.lineTo(330, -250); ctx.lineTo(600, -150); ctx.lineTo(640, -80); ctx.closePath(); ctx.fill(); // side panel shade
    ctx.restore();
    // collar opening
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(66, -312); ctx.quadraticCurveTo(140, -300, 200, -266); ctx.lineTo(252, -266); ctx.lineTo(258, -248); ctx.quadraticCurveTo(150, -262, 70, -292); ctx.closePath(); ctx.fill();
    // tongue tab
    rrect(ctx, 292, -356, 46, 34, 10); ctx.fillStyle = C.red; ctx.fill();
    // eyestay and laces
    ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(276, -296); ctx.lineTo(548, -196); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const x = 296 + i * 46, y = topY(x) + 4, k = 1 + 0.2 * bump(t, T.sneaker + i * 0.04, 0.3);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.moveTo(x - 16, y - 6); ctx.lineTo(x + 18, y + 22); ctx.stroke();
      ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(x - 6, y + 36, 6, 0, 7); ctx.fill();
    }
    upperPath(ctx); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    // midsole and outsole
    rrect(ctx, -8, -86, 890, 66, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = "rgba(3,16,11,.18)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, -52); ctx.lineTo(820, -52); ctx.stroke();
    rrect(ctx, 6, -26, 852, 26, 12); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.18)"; for (let x = 30; x < 840; x += 34) ctx.fillRect(x, -16, 16, 8);
  }
  const outline = (ctx) => { ctx.beginPath(); ctx.rect(-12, -400, LEN + 40, 420); };

  const icon = {
    store(ctx) { ctx.beginPath(); ctx.moveTo(-50, -10); ctx.lineTo(-40, -42); ctx.lineTo(40, -42); ctx.lineTo(50, -10); ctx.closePath(); ctx.fill(); ctx.fillRect(-42, -10, 84, 54); ctx.fillStyle = C.green; ctx.fillRect(-12, 10, 24, 34); ctx.fillRect(-34, 2, 16, 16); ctx.fillRect(18, 2, 16, 16); },
    factory(ctx) { ctx.beginPath(); ctx.moveTo(-50, 44); ctx.lineTo(-50, -6); ctx.lineTo(-22, -24); ctx.lineTo(-22, -6); ctx.lineTo(6, -24); ctx.lineTo(6, -6); ctx.lineTo(34, -24); ctx.lineTo(34, 44); ctx.closePath(); ctx.fill(); ctx.fillRect(36, -50, 16, 94); ctx.fillStyle = C.green; for (let i = 0; i < 3; i++) ctx.fillRect(-42 + i * 26, 12, 14, 14); },
    ship(ctx) { ctx.beginPath(); ctx.moveTo(-58, 4); ctx.lineTo(58, 4); ctx.lineTo(42, 36); ctx.lineTo(-48, 36); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(-40, -22, 22, 24); ctx.fillStyle = C.red; ctx.fillRect(-16, -22, 22, 24); ctx.fillStyle = C.gold; ctx.fillRect(8, -22, 22, 24); ctx.fillStyle = C.paper; ctx.fillRect(34, -40, 14, 42); },
    horn(ctx) { ctx.beginPath(); ctx.moveTo(-30, -10); ctx.lineTo(24, -34); ctx.lineTo(24, 34); ctx.lineTo(-30, 10); ctx.closePath(); ctx.fill(); ctx.fillRect(-40, -12, 14, 24); ctx.fillRect(-20, 8, 12, 26); },
    star(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 40; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); },
    pencil(ctx) { ctx.rotate(-0.7); ctx.fillRect(-36, -10, 56, 20); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(20, -10); ctx.lineTo(40, 0); ctx.lineTo(20, 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.red; ctx.fillRect(-44, -10, 10, 20); },
    tower(ctx) { ctx.fillRect(-24, -40, 48, 80); ctx.fillStyle = C.green; for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) ctx.fillRect(-15 + c * 17, -31 + r * 17, 11, 10); },
    coins(ctx) { ctx.fillStyle = C.gold; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 26 - i * 15, 32, 12, 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); } },
  };
  function glyph(ctx, name, x, y, k, s = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.fillStyle = C.paper; ctx.strokeStyle = C.paper; icon[name](ctx); ctx.restore();
  }

  // the toe tip's flight at the reveal: from its place in the shoe to the middle of the frame
  const fly = (t) => tw(t, T.reveal + 0.05, T.keepsR + 0.35, ease.easeCubicInOut);
  const lift = (t) => tw(t, T.reveal, T.reveal + 0.6);
  const KEEP_TO = [540, 1250], KEEP_S = 2.7; // where (screen) and how big the toe tip ends up

  // ---------- Buck goes where the money goes ----------
  function buckAt(t) {
    // stops: the heel, then on top of each slice as it is cut, then beside the toe tip
    const stops = [{ t: -1, x: 150 }, { t: S.store.cut, k: "store" }, { t: S.factory.cut, k: "factory" }, { t: S.ship.cut, k: "ship" }, { t: T.left, x: (SLICE.costs.x0 + LEN) / 2 - 20 }];
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j].t) i = j;
    const lx = (st) => (st.k ? SLICE[st.k].mid : st.x);
    const ly = (st, tt) => { const x = lx(st); return topY(x) + (st.k ? DROP * drop(st.k, tt) : 0) - 74; };
    if (i === 0) { const k = tw(t, 0, 0.9, ease.easeCubicOut); return { x: lerp(-260, 150, k), y: ly(stops[0], t), run: k < 1, flip: false, hop: 0 }; }
    const a = stops[i - 1], b = stops[i], k = tw(t, b.t, b.t + 0.55);
    return { x: lerp(lx(a), lx(b), k), y: lerp(ly(a, t), ly(b, t), k) - 90 * Math.sin(Math.PI * k), run: k > 0 && k < 1, flip: lx(b) < lx(a), hop: 0 };
  }

  function draw(ctx, t) {
    const { cx, z } = cam(t);
    const shake = bump(t, T.n450, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    background(ctx, t);

    // ----- headline: the "?" is answered only when the narrator says it -----
    const solved = t >= T.n450;
    if (!bare) headline(ctx, "A $100 NIKE SNEAKER", solved ? "NIKE KEEPS $4.50" : "NIKE KEEPS ?", 1, { k2: 1 + 0.08 * bump(t, T.keeps0) + 0.07 * bump(t, T.n450, 0.5) });

    // ----- the shoe, in camera space -----
    ctx.save(); ctx.translate(540 + sx, CAMY + sy); ctx.scale(z, z); ctx.translate(-cx, -CAMY);
    const float = Math.sin(t * 1.5) * 6, intro = 1 - tw(t, 0, 0.9, ease.easeCubicOut);
    const oy = -150 * lift(t);
    ctx.save(); ctx.translate(SX, SY + float + oy); ctx.rotate(-0.035 * intro + 0.008 * Math.sin(t * 0.8));
    // ground shadow
    ctx.save(); ctx.globalAlpha = 0.5 * (1 - lift(t)); ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.beginPath(); ctx.ellipse(LEN / 2, 26 - float - oy, LEN / 2 + 20, 22, 0, 0, 7); ctx.fill(); ctx.restore();
    const cur = ["store", "factory", "ship", "costs"].filter((k) => t >= S[k].cut).pop();
    const leftOn = win(t, T.left, T.reveal, 0.2, 0.3);
    ORDER.forEach((k) => {
      const sl = SLICE[k], d = drop(k, t), m = money(k, t);
      if (k === "keep" && fly(t) > 0) return; // drawn on its own below
      let alpha = 1;
      if (k !== "keep" && t >= S[k].end && cur !== k) alpha = 0.5;
      alpha *= 1 - 0.6 * lift(t);
      const lifted = (k === "costs" || k === "keep") ? -22 * leftOn : 0;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(0, DROP * d + lifted);
      ctx.beginPath(); ctx.rect(sl.x0 - (k === "store" ? 30 : 0), -420, sl.x1 - sl.x0 + (k === "store" ? 30 : 0) + (k === "keep" ? 40 : 0), 460); ctx.clip();
      shoe(ctx, t);
      if (m > 0) { ctx.save(); ctx.globalAlpha = alpha * 0.78 * m; upperPath(ctx); ctx.rect(-8, -86, 890, 86); ctx.fillStyle = C.green; ctx.fill("nonzero"); ctx.restore(); }
      if (d > 0.02) [sl.x0, sl.x1].forEach((x) => { if (x <= 0 || x >= LEN) return; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, topY(x) + 2); ctx.lineTo(x, 0); ctx.stroke(); }); // the cut faces
      if ((k === "costs" || k === "keep") && leftOn > 0) { ctx.save(); ctx.globalAlpha = alpha * leftOn; ctx.strokeStyle = C.gold; ctx.lineWidth = 12; ctx.shadowColor = C.gold; ctx.shadowBlur = 24; upperPath(ctx); ctx.stroke(); rrect(ctx, -8, -86, 890, 86, 30); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    });
    // the cut lines, drawn heel to toe on "estimate"
    const cutA = clamp((t - T.estimate + 0.1) / 0.2) * (1 - clamp((t - S.store.cut - 0.3) / 0.3));
    if (cutA > 0) ORDER.slice(1).forEach((k, i) => {
      const x = SLICE[k].x0, dk = clamp((t - T.estimate + 0.1 - i * 0.08) / 0.3), y0 = topY(x) - 40;
      ctx.save(); ctx.globalAlpha = cutA; ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([20, 13]); ctx.shadowColor = C.gold; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, lerp(y0, 30, dk)); ctx.stroke(); ctx.restore();
    });
    // the hidden slice: a gold "?" over the toe tip from the cut until the last word
    const ks = SLICE.keep, qx = ks.mid + 4, qy = topY(ks.mid) - 92;
    const qA = clamp((t - T.estimate) / 0.25) * (1 - clamp(fly(t) * 5));
    if (qA > 0) { const qs = (0.7 + 0.3 * pop(t, T.estimate, 0.3)) * (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.3 * bump(t, T.leavesN, 0.5)); text(ctx, "?", qx, qy, { font: FONT, size: 120 * qs, fill: C.gold, alpha: qA, stroke: C.ink, sw: 14 }); }
    ctx.restore(); // shoe

    // the price tag, hanging from the laces until the store takes its cut
    const tagA = 1 - clamp((t - T.store) / 0.35);
    if (tagA > 0) {
      const hx = SX + 410, hy = SY + topY(410) + 10 + float, swing = 0.07 * Math.sin(t * 2.2) + 0.1 * bump(t, T.n100, 0.6);
      const tx = 735, ty = 560 + 6 * Math.sin(t * 2.2), k = (1 + 0.1 * bump(t, T.n100, 0.4)) * (1 - 0.3 * (1 - tagA));
      ctx.save(); ctx.globalAlpha = tagA;
      ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 40, ty + 60, tx - 120, ty); ctx.stroke();
      ctx.translate(tx, ty); ctx.rotate(-0.08 + swing); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
      ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-90, -62); ctx.lineTo(130, -62); ctx.lineTo(130, 62); ctx.lineTo(-90, 62); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-98, 0, 10, 0, 7); ctx.fill();
      text(ctx, "$100", 18, 4, { font: FONT, size: 92, fill: C.ink });
      ctx.restore();
    }

    // Buck rides the shoe (camera space)
    {
      const b = buckAt(t);
      let x = SX + b.x, y = SY + b.y + float + oy;
      const sayHop = ["store", "factory", "ship"].reduce((s, k) => s + 34 * Math.sin(Math.PI * clamp((t - S[k].n + 0.05) / 0.45)), 0) + 34 * Math.sin(Math.PI * clamp((t - T.n2150 + 0.05) / 0.45));
      y -= sayHop;
      // at the reveal he jumps off the shoe and lands beside the toe tip
      const jr = tw(t, T.reveal + 0.15, T.keepsR + 0.45);
      if (jr > 0) { const tx = cx + (760 - 540) / z, ty = CAMY + (1300 - CAMY) / z; x = lerp(x, tx, jr); y = lerp(y, ty, jr) - 150 * Math.sin(Math.PI * jr) - 30 * bump(t, T.n450, 0.5); }
      const look = jr > 0.5 ? [-0.8, 0.2] : b.flip ? [-0.7, 0.4] : [0.7, 0.4];
      drawBuck(ctx, x, y, { s: 0.27, t, run: b.run || (jr > 0 && jr < 1), flip: jr > 0.5 ? true : b.flip, look });
    }
    ctx.restore(); // camera

    // ----- below the shoe, one thing at a time: each slice's picture, amount and name -----
    const LY = 1250;
    ["store", "factory", "ship"].forEach((k) => {
      const s = S[k], a = win(t, s.cut + 0.1, s.end - 0.05, 0.2, 0.2);
      if (a <= 0) return;
      const v = SHARE[k] * tw(t, s.n - 0.15, s.n + 0.35, ease.easeCubicOut), kk = 0.75 + 0.25 * pop(t, s.n - 0.15, 0.3);
      ctx.save(); ctx.globalAlpha = a;
      glyph(ctx, s.icon, 540, LY - 140, pop(t, s.cut + 0.1, 0.3), 1.3);
      if (t > s.n - 0.15) { ctx.save(); ctx.translate(540, LY); ctx.scale(kk, kk); text(ctx, usd(k === "ship" ? SHARE.ship : Math.round(v)), 0, 0, { font: FONT, size: 124, fill: C.white, stroke: C.ink, sw: 18 }); ctx.restore(); }
      text(ctx, s.label, 540, LY + 96, { font: FONT, size: 46, fill: C.paper, stroke: C.ink, sw: 12, ls: 2 });
      ctx.restore();
    });
    { // what is left for Nike
      const a = win(t, T.n2150 - 0.15, T.costs - 0.05, 0.15, 0.2);
      if (a > 0) {
        const v = 21.5 * tw(t, T.n2150 - 0.15, T.n2150 + 0.35, ease.easeCubicOut), kk = 0.75 + 0.25 * pop(t, T.n2150 - 0.15, 0.3);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(540, LY - 30); ctx.scale(kk, kk);
        text(ctx, usd(21.5), 0, 0, { font: FONT, size: 132, fill: C.gold, stroke: C.ink, sw: 18 });
        text(ctx, "LEFT FOR NIKE", 0, 96, { font: FONT, size: 46, fill: C.paper, stroke: C.ink, sw: 12, ls: 2 });
        ctx.restore();
      }
    }
    { // Nike's own bills: a row of pictures, one per word, no amount
      const a = win(t, T.costs, T.reveal + 0.1, 0.2, 0.25);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = a;
        COST_ICONS.forEach(([n, tt], i) => glyph(ctx, n, 220 + i * 160, LY - 40, pop(t, tt - 0.05, 0.3) * (1 + 0.2 * bump(t, tt, 0.3)), 1.25));
        text(ctx, S.costs.label, 540, LY + 90, { font: FONT, size: 46, fill: C.paper, stroke: C.ink, sw: 12, ls: 2 });
        ctx.restore();
      }
    }

    // ----- the reveal: the toe tip flies out, glowing; its "?" turns into the answer -----
    const f = fly(t);
    if (f > 0) {
      const sl = SLICE.keep;
      // start: where the toe tip is on screen now (camera and shoe transforms), end: KEEP_TO
      const lx = SX + sl.mid, ly = SY + topY(sl.mid) / 2 + float - 150 * lift(t);
      const sx0 = 540 + (lx - cx) * z, sy0 = CAMY + (ly - CAMY) * z;
      const px = lerp(sx0, KEEP_TO[0], f), py = lerp(sy0, KEEP_TO[1], f) - 120 * Math.sin(Math.PI * f), s = lerp(z, KEEP_S, f) * (1 + 0.08 * bump(t, T.n450, 0.5));
      ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-sl.mid, -topY(sl.mid) / 2);
      ctx.save(); ctx.shadowColor = `rgba(255,197,61,${0.9 * f})`; ctx.shadowBlur = 50 + 20 * Math.sin(t * 6);
      ctx.beginPath(); ctx.rect(sl.x0, -420, sl.x1 - sl.x0 + 40, 460); ctx.clip(); shoe(ctx, t); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(sl.x0, -420, sl.x1 - sl.x0 + 40, 460); ctx.clip(); ctx.globalAlpha = Math.max(0.4 * f, 0.9 * clamp((t - T.n450 + 0.05) / 0.2)); upperPath(ctx); ctx.rect(-8, -86, 890, 86); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore();
      ctx.restore();
      const top = py - (s * (-topY(sl.mid) / 2)) - 70;
      const qa = 1 - clamp((t - T.n450 + 0.05) / 0.1);
      if (qa > 0) text(ctx, "?", px, top, { font: FONT, size: 130 * (1 + 0.06 * Math.sin(t * 5)), fill: C.gold, alpha: qa, stroke: C.ink, sw: 16 });
      if (t >= T.n450 - 0.05) { const k = 0.6 + 0.4 * pop(t, T.n450 - 0.05, 0.3); ctx.save(); ctx.translate(px, top - 10); ctx.scale(k, k); text(ctx, "$4.50", 0, 0, { font: FONT, size: 150, fill: C.gold, stroke: C.ink, sw: 20 }); ctx.restore(); }
    }

    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.little, type: "pop" }, { t: T.n100, type: "pop" },
    { t: T.estimate - 0.1, type: "swish" }, { t: T.estimate + 0.15, type: "whoosh", dur: 0.4 },
    ...["store", "factory", "ship"].flatMap((k) => [{ t: S[k].cut, type: "swish" }, { t: S[k].n - 0.1, type: "thud" }]),
    { t: T.n2150 - 0.1, type: "thud" }, { t: S.costs.cut, type: "swish" },
    ...COST_ICONS.map(([, tt]) => ({ t: tt - 0.05, type: "pop" })),
    { t: T.reveal, type: "rise", dur: Math.max(0.5, T.n450 - T.reveal - 0.1) }, { t: T.n450 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
