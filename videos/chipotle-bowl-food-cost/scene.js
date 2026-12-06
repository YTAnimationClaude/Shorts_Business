// How much of a $12 Chipotle bowl is the food? (Where Your Money Goes, idea chipotle-bowl-food-cost)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one bowl seen from above, cut like a pie into true-scale wedges (angle = share of revenue).
// Each wedge is pulled out of the bowl and turns to money as its amount is spoken; the food wedge stays in the bowl
// with a "?" on it until the last word.
// Arithmetic (Chipotle Form 10-K for 2025, shares of total revenue; a $12 bowl cut the same way):
//   labor                                  25.1%  -> 12 x 0.251 = $3.012 -> $3.01
//   occupancy + other operating costs      100 - 29.6 - 25.1 - 25.4 = 19.9%  -> $2.388 -> $2.39
//   above the restaurants (G&A, D&A, ...)  25.4 - 16.2 = 9.2%  -> $1.104 -> $1.10
//   operating profit                       16.2%  -> $1.944 -> $1.94
//   food, beverage and packaging           29.6%  -> $3.552 -> $3.55 (the reveal)
//   25.1 + 19.9 + 9.2 + 16.2 + 29.6 = 100.0 -> 360 degrees
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PRICE = 12;
const SHARES = { crew: 25.1, rent: 19.9, office: 9.2, profit: 16.2, food: 29.6 };
const usd = (v) => `$${v.toFixed(2)}`;
const amt = (k) => Math.round(PRICE * SHARES[k]) / 100; // 3.01, 2.39, 1.10, 1.94, 3.55

const CX = 540, CY = 845, R = 315, RIM = 26, OFF = 58; // the bowl; OFF = how far a cut wedge is pulled out
const DEG = Math.PI / 180;
const BEANS = "#4A2A1C", CHICKEN = "#B9773C", CHAR = "#7A4520", GRAIN = "#D9D0B6", BOWL = "#E4DAC0"; // food colours for the props only

// wedges clockwise from 3 o'clock, in the order they are cut; the food is last and never leaves the bowl
const ORDER = ["crew", "rent", "office", "profit", "food"];
const WEDGE = {}; { let a = 0; ORDER.forEach((k) => { const s = SHARES[k] * 3.6 * DEG; WEDGE[k] = { k, a0: a, a1: a + s, mid: a + s / 2 }; a += s; }); }

// seeded random, so every frame draws the same food
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function scatter(seed, n, cx, cy, rad) { const r = rng(seed), out = []; while (out.length < n) { const a = r() * 7, d = Math.sqrt(r()) * rad; out.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.9, r: r(), q: r() }); } return out; }
const RICE = scatter(11, 300, 0, 0, R - RIM - 8);
const FOOD = {
  beans: scatter(21, 56, -135, 105, 118),
  chicken: scatter(31, 21, 105, -95, 132),
  salsa: scatter(41, 24, 135, 135, 95),
  cheese: scatter(51, 75, -80, -118, 150),
};

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const about = wt("reveal", /About/);
  const T = {
    n12: wt("hook", /\$12/), bowl0: wt("hook", /bowl/), food0: wt("hook", /food/),
    rice: wt("fill", /Rice/), beans: wt("fill", /beans/), chicken: wt("fill", /chicken/), salsa: wt("fill", /salsa/), cheese: wt("fill", /cheese/), think: wt("fill", /think/),
    report: B.report.start, annual: wt("report", /annual/), splits: wt("report", /splits/), every: wt("report", /every/), cut: wt("report", /cut/), way: wt("report", /way/),
    crew: B.crew.start, n3: wt("crew", /\$3/), cook: wt("crew", /cook/), scoop: wt("crew", /scoop/), ring: wt("crew", /ring/),
    rent: B.rent.start, n239: wt("rent", /\$2/), rentW: wt("rent", /^rent/), delivery: wt("rent", /delivery/), marketing: wt("rent", /marketing/), lights: wt("rent", /lights/),
    office: B.office.start, n110: wt("office", /\$1/), head: wt("office", /head/), building: wt("office", /building/),
    profit: B.profit.start, keeps: wt("profit", /keeps/), n194: wt("profit", /\$1/), profitW: wt("profit", /profit/),
    reveal: B.reveal.start, foodR: wt("reveal", /food/), lid: wt("reveal", /lid/),
    n355: Math.min(wt("reveal", /\$3/), about + 0.32), // the answer is the last thing said, and the video ends on it
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // when each wedge is cut, when its amount is said, and the pictures that pop on it
  const S = {
    crew: { cut: T.crew - 0.05, n: T.n3, end: T.rent, label: "THE CREW", icons: [["chef", T.cook], ["scoop", T.scoop], ["till", T.ring]] },
    rent: { cut: T.rent - 0.05, n: T.n239, end: T.office, label: "RENT AND BILLS", icons: [["store", T.rentW], ["phone", T.delivery], ["horn", T.marketing], ["bulb", T.lights]] },
    office: { cut: T.office - 0.05, n: T.n110, end: T.profit, label: "HEAD OFFICE", icons: [["tower", T.head], ["crane", T.building]] },
    profit: { cut: T.keeps - 0.15, n: T.n194, end: T.reveal, label: "PROFIT", icons: [["coins", T.profitW]] },
  };
  const outK = (k, t) => (k === "food" ? 0 : tw(t, S[k].cut, S[k].cut + 0.55, ease.easeBackOut.overshoot(1.4)));
  const moneyK = (k, t) => (k === "food" ? 0 : tw(t, S[k].n - 0.1, S[k].n + 0.35));
  const current = (t) => ORDER.slice(0, 4).filter((k) => t >= S[k].cut).pop();

  // ---------- props ----------
  function sector(ctx, w, r = R) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, w.a0, w.a1); ctx.closePath(); }
  /** The whole bowl from above, drawn at 0,0: rim, rice, then each topping as it is named. */
  function bowlFace(ctx, t) {
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = BOWL; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, R - RIM, 0, 7); ctx.fillStyle = C.paper; ctx.fill();
    const riceK = 1 + 0.06 * bump(t, T.rice, 0.4);
    RICE.forEach((g) => { ctx.save(); ctx.translate(g.x * riceK, g.y * riceK); ctx.rotate(g.r * 7); ctx.fillStyle = g.q > 0.5 ? GRAIN : "#FFFFFF"; ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, 7); ctx.fill(); ctx.restore(); });
    const grow = (t0, i, n) => pop(t, t0 - 0.12 + 0.25 * i / n, 0.3);
    FOOD.beans.forEach((b, i) => { const k = grow(T.beans, i, FOOD.beans.length); if (k <= 0) return; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r * 7); ctx.scale(k, k); ctx.fillStyle = BEANS; ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.ellipse(-4, -3, 5, 2.5, 0, 0, 7); ctx.fill(); ctx.restore(); });
    FOOD.chicken.forEach((c, i) => { const k = grow(T.chicken, i, FOOD.chicken.length); if (k <= 0) return; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r * 7); ctx.scale(k, k); rrect(ctx, -26, -19, 52, 38, 12); ctx.fillStyle = CHICKEN; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = CHAR; ctx.stroke(); ctx.strokeStyle = CHAR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(10, 10); ctx.moveTo(-2, -14); ctx.lineTo(18, 2); ctx.stroke(); ctx.restore(); });
    FOOD.salsa.forEach((s, i) => { const k = grow(T.salsa, i, FOOD.salsa.length); if (k <= 0) return; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(k, k); ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, 13 + 8 * s.q, 0, 7); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.globalAlpha = 0.7; ctx.fillRect(-3 + 6 * s.r, -4, 5, 5); ctx.restore(); });
    FOOD.cheese.forEach((c, i) => { const k = grow(T.cheese, i, FOOD.cheese.length); if (k <= 0) return; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r * 7); ctx.scale(k, k); rrect(ctx, -14, -3, 28, 6, 3); ctx.fillStyle = C.gold; ctx.fill(); ctx.restore(); });
  }
  const icon = {
    chef(ctx) { ctx.beginPath(); ctx.arc(0, 6, 13, 0, 7); ctx.fill(); [-11, 0, 11].forEach((x) => { ctx.beginPath(); ctx.arc(x, -22, 10, 0, 7); ctx.fill(); }); ctx.fillRect(-13, -20, 26, 12); rrect(ctx, -20, 20, 40, 22, 10); ctx.fill(); },
    scoop(ctx) { ctx.beginPath(); ctx.arc(-8, 8, 17, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(26, -26); ctx.stroke(); },
    till(ctx) { rrect(ctx, -26, -6, 52, 32, 5); ctx.fill(); rrect(ctx, -16, -30, 32, 20, 4); ctx.fill(); ctx.fillStyle = C.green; for (let i = 0; i < 3; i++) ctx.fillRect(-18 + i * 13, 2, 9, 7); ctx.fillRect(-11, -25, 22, 10); },
    store(ctx) { ctx.beginPath(); ctx.moveTo(-28, -4); ctx.lineTo(0, -28); ctx.lineTo(28, -4); ctx.closePath(); ctx.fill(); ctx.fillRect(-22, -4, 44, 32); ctx.fillStyle = C.green; ctx.fillRect(-7, 8, 14, 20); },
    phone(ctx) { rrect(ctx, -16, -28, 32, 56, 7); ctx.fill(); ctx.fillStyle = C.green; rrect(ctx, -11, -21, 22, 36, 3); ctx.fill(); },
    horn(ctx) { ctx.beginPath(); ctx.moveTo(-24, -8); ctx.lineTo(18, -26); ctx.lineTo(18, 26); ctx.lineTo(-24, 8); ctx.closePath(); ctx.fill(); ctx.fillRect(-30, -9, 10, 18); ctx.fillRect(-14, 6, 9, 20); },
    bulb(ctx) { ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, -8, 18, 0, 7); ctx.fill(); ctx.fillStyle = C.paper; rrect(ctx, -8, 9, 16, 15, 3); ctx.fill(); },
    tower(ctx) { ctx.fillRect(-20, -30, 40, 60); ctx.fillStyle = C.green; for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) ctx.fillRect(-12 + c * 14, -23 + r * 13, 9, 8); },
    crane(ctx) { ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.strokeStyle = ctx.fillStyle; ctx.beginPath(); ctx.moveTo(-14, 30); ctx.lineTo(-14, -26); ctx.lineTo(30, -26); ctx.moveTo(-30, -26); ctx.lineTo(-14, -26); ctx.moveTo(22, -26); ctx.lineTo(22, 0); ctx.moveTo(-26, 30); ctx.lineTo(0, 30); ctx.stroke(); ctx.fillRect(16, 0, 12, 10); },
    coins(ctx) { ctx.fillStyle = C.gold; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 22 - i * 13, 26, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); } },
  };
  function glyph(ctx, name, x, y, k, s = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * s, k * s); ctx.fillStyle = C.paper; ctx.strokeStyle = C.paper; icon[name](ctx); ctx.restore();
  }
  /** Where the n icons of a wedge sit: along an arc where it is wide, along its middle line where it is narrow. */
  function iconSpots(w, n) {
    const span = w.a1 - w.a0, r = 0.62 * R;
    if (span * r > n * 100 + 30) return Array.from({ length: n }, (_, i) => { const a = w.a0 + span * (i + 0.5) / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
    return Array.from({ length: n }, (_, i) => { const d = lerp(0.42, 0.8, n === 1 ? 0.5 : i / (n - 1)) * R; return [Math.cos(w.mid) * d, Math.sin(w.mid) * d]; });
  }
  const offset = (k, t) => { const w = WEDGE[k], o = OFF * outK(k, t); return [Math.cos(w.mid) * o, Math.sin(w.mid) * o]; };
  const tip = (k, t, extra = 40) => { const w = WEDGE[k], d = R + OFF * outK(k, t) + extra; return [CX + Math.cos(w.mid) * d, CY + Math.sin(w.mid) * d]; };

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const home = [170, 1190];
    const stops = [{ t: -1, p: home }];
    ORDER.slice(0, 4).forEach((k) => stops.push({ t: S[k].cut, k }));
    stops.push({ t: T.reveal + 0.1, k: "food" });
    let i = 0; for (let j = 1; j < stops.length; j++) if (t >= stops[j].t) i = j;
    const FA = WEDGE.food.a1 - 0.25; // beside the food wedge, clear of its number
    const posOf = (st) => (st.p ? st.p : st.k === "food" ? [CX + Math.cos(FA) * (R + 50), CY + Math.sin(FA) * (R + 50)] : tip(st.k, t));
    let x, y, run = false, flip = false, s = 0.27, look = [0.7, -0.4];
    if (i === 0) { // runs in, then reacts to each topping
      const k = tw(t, 0, 0.9, ease.easeCubicOut); x = lerp(-120, home[0], k); y = home[1]; run = k < 1;
      y -= hop(T.beans, 30) + hop(T.chicken, 30) + hop(T.salsa, 30) + hop(T.cheese, 30) + hop(T.cut, 50);
      look = t > T.report && t < T.cut ? [0.8, 0.3] : [0.7, -0.5];
    } else {
      const a = posOf(stops[i - 1]), b = posOf(stops[i]), k = tw(t, stops[i].t, stops[i].t + 0.55);
      x = lerp(a[0], b[0], k); y = lerp(a[1], b[1], k) - 60 * Math.sin(Math.PI * k); run = k > 0 && k < 1; flip = b[0] < a[0];
      const c = stops[i].k; look = c ? [CX - x > 0 ? 0.8 : -0.8, CY - y > 0 ? 0.5 : -0.5] : look; if (flip) look = [-look[0], look[1]];
      if (c && c !== "food") y -= hop(S[c].n - 0.05, 34);
    }
    y -= 34 * bump(t, T.n355, 0.5);
    drawBuck(ctx, x, y, { s, t, run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.n355, 0.4), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const nb = ORDER.slice(0, 4).reduce((s, k) => s + bump(t, S[k].n - 0.05, 0.45), 0);
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.035 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.035 * nb + 0.05 * bump(t, T.n355, 0.5) + 0.04 * win(t, T.reveal, D + 1, 0.7, 0.3) + 0.03 * win(t, T.rice, T.report, 0.5, 0.5);
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    // ----- headline: the "?" is answered only when the narrator says it -----
    const solved = t >= T.n355;
    if (!bare) headline(ctx, "A $12 CHIPOTLE BOWL", solved ? `THE FOOD IS ${usd(amt("food"))}` : "THE FOOD IS ?", 1, { k2: 1 + 0.08 * bump(t, T.food0) + 0.06 * bump(t, T.n355, 0.5) });

    // ----- the bowl, cut into wedges -----
    const intro = 1 - tw(t, 0, 0.9, ease.easeCubicOut), float = Math.sin(t * 1.4) * 5;
    const rot = 0.06 * intro + 0.01 * Math.sin(t * 0.9) * (1 - tw(t, T.cut - 0.2, T.cut + 0.2));
    const revealK = tw(t, T.reveal, T.foodR + 0.3), cur = current(t);
    ctx.save(); ctx.translate(CX, CY + float); ctx.rotate(rot); const bs = 1 + 0.1 * intro + 0.03 * bump(t, T.bowl0, 0.4); ctx.scale(bs, bs);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fillStyle = "rgba(0,0,0,.01)"; ctx.globalAlpha = 1 - clamp(outK("crew", t) * 3); ctx.fill(); ctx.restore();
    ORDER.slice().reverse().forEach((k) => {
      const w = WEDGE[k], [ox, oy] = offset(k, t), m = moneyK(k, t);
      let alpha = 1;
      if (k !== "food" && cur && cur !== k && t >= S[k].end) alpha = 0.5;
      if (k !== "food") alpha *= 1 - 0.55 * revealK;
      const zoom = k === "food" ? 1 + 0.08 * revealK : 1;
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(ox, oy); ctx.scale(zoom, zoom);
      if (outK(k, t) > 0.01 || k === "food") { ctx.save(); ctx.shadowColor = k === "food" && revealK > 0 ? `rgba(255,197,61,${0.85 * revealK})` : "rgba(0,0,0,.5)"; ctx.shadowBlur = k === "food" && revealK > 0 ? 50 + 20 * Math.sin(t * 6) : 26; ctx.shadowOffsetY = k === "food" && revealK > 0 ? 0 : 12; sector(ctx, w); ctx.fillStyle = BOWL; ctx.fill(); ctx.restore(); }
      ctx.save(); sector(ctx, w); ctx.clip(); bowlFace(ctx, t);
      if (m > 0) { ctx.globalAlpha = alpha * m; sector(ctx, w); ctx.fillStyle = C.green; ctx.fill(); ctx.strokeStyle = "rgba(3,16,11,.35)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - 16, w.a0, w.a1); ctx.stroke(); }
      ctx.restore();
      if (outK(k, t) > 0.01 || (k === "food" && t > S.crew.cut)) { sector(ctx, w); ctx.lineWidth = 6; ctx.strokeStyle = k === "food" && revealK > 0 ? C.gold : C.ink; ctx.lineJoin = "round"; ctx.stroke(); }
      if (k !== "food" && m > 0) iconSpots(w, S[k].icons.length).forEach(([ix, iy], j) => { const [n, tt] = S[k].icons[j]; glyph(ctx, n, ix, iy, pop(t, tt - 0.05, 0.3) * m * (1 + 0.2 * bump(t, tt, 0.3)), k === "office" ? 1.15 : 1.35); });
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.globalAlpha = 1 - clamp(outK("crew", t) * 3); ctx.stroke(); ctx.globalAlpha = 1;
    // the cut lines: drawn on the whole bowl when the report "cuts your bowl the same way"
    const cutA = clamp((t - T.cut + 0.1) / 0.2) * (1 - clamp((t - S.crew.cut) / 0.4));
    if (cutA > 0) ORDER.forEach((k, i) => {
      const a = WEDGE[k].a0, d = clamp((t - T.cut + 0.1 - i * 0.07) / 0.3);
      ctx.save(); ctx.globalAlpha = cutA; ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.setLineDash([22, 14]); ctx.lineCap = "round"; ctx.shadowColor = C.gold; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R + 14) * d, Math.sin(a) * (R + 14) * d); ctx.stroke(); ctx.restore();
    });
    // the hidden slice: a gold "?" waits on the food wedge from the cut until the last word, then the answer takes its place
    const fw = WEDGE.food, fr = 0.56 * R, fx = Math.cos(fw.mid) * fr, fy = Math.sin(fw.mid) * fr;
    const qA = clamp((t - T.cut) / 0.2) * (1 - clamp((t - T.n355 + 0.05) / 0.1));
    if (qA > 0) { const qs = (0.7 + 0.3 * pop(t, T.cut, 0.3)) * (1 + 0.06 * Math.sin(t * 5)) * (1 + 0.25 * bump(t, T.foodR, 0.5)); text(ctx, "?", fx, fy, { font: FONT, size: 150 * qs, fill: C.gold, alpha: qA, stroke: C.ink, sw: 16 }); }
    if (t >= T.n355 - 0.05) { const k = 0.6 + 0.4 * pop(t, T.n355 - 0.05, 0.3); ctx.save(); ctx.translate(fx * 0.92, fy * 0.92); ctx.rotate(-rot); ctx.scale(k, k); text(ctx, usd(amt("food")), 0, 0, { font: FONT, size: 118, fill: C.gold, stroke: C.ink, sw: 18 }); ctx.restore(); }
    ctx.restore();

    // ----- below the bowl, one thing at a time: the price, the report, then each slice's amount -----
    const LY = 1295;
    const tagA = win(t, -1, T.report + 0.1, 0.2, 0.3);
    if (tagA > 0) { // the price tag
      const k = (t < 0.05 ? 1 : 0.85 + 0.15 * pop(t, 0, 0.3)) * (1 + 0.08 * bump(t, T.n12, 0.4)), y = LY + 6 * Math.sin(t * 2);
      ctx.save(); ctx.globalAlpha = tagA; ctx.translate(CX, y); ctx.rotate(-0.04); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rrect(ctx, -150, -72, 300, 144, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, "$12", 0, 4, { font: FONT, size: 104, fill: C.ink });
      ctx.restore();
    }
    const docA = win(t, T.report, T.cut + 0.25, 0.2, 0.3);
    if (docA > 0) { // the annual report, its own little pie split the same way
      const k = 0.8 + 0.2 * pop(t, T.report, 0.3), y = LY + 10 + lerp(0, 260, ease.easeCubicIn(clamp((t - T.cut) / 0.35)));
      ctx.save(); ctx.globalAlpha = docA; ctx.translate(CX, y); ctx.rotate(0.03); ctx.scale(k, k);
      ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8; rrect(ctx, -230, -110, 460, 220, 18); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      text(ctx, "ANNUAL REPORT", 0, -62, { font: FONT, size: 44, fill: C.ink });
      ctx.fillStyle = "rgba(3,16,11,.25)"; for (let i = 0; i < 4; i++) rrect(ctx, -190, -20 + i * 30, 190 - i * 30, 14, 7), ctx.fill();
      const sp = tw(t, T.every - 0.15, T.every + 0.6); let a = -Math.PI / 2;
      ORDER.forEach((kk, i) => { const s = SHARES[kk] * 3.6 * DEG, e = a + s * sp; ctx.beginPath(); ctx.moveTo(120, 25); ctx.arc(120, 25, 66, a, Math.max(a, e)); ctx.closePath(); ctx.fillStyle = kk === "food" ? C.gold : i % 2 ? C.green : "#1E9E62"; ctx.fill(); a += s; });
      ctx.beginPath(); ctx.arc(120, 25, 66, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
    }
    ORDER.slice(0, 4).forEach((k) => { // the amount of the slice being cut, counting up as it is said
      const s = S[k], a = win(t, s.n - 0.15, s.end - 0.05, 0.15, 0.2);
      if (a <= 0) return;
      const v = amt(k) * tw(t, s.n - 0.15, s.n + 0.35, ease.easeCubicOut), kk = 0.75 + 0.25 * pop(t, s.n - 0.15, 0.3);
      ctx.save(); ctx.translate(CX, LY - 20); ctx.scale(kk, kk);
      text(ctx, usd(v), 0, 0, { font: FONT, size: 124, fill: k === "profit" ? C.green : C.white, alpha: a, stroke: C.ink, sw: 18 });
      text(ctx, s.label, 0, 88, { font: FONT, size: 46, fill: C.paper, alpha: a, stroke: C.ink, sw: 12, ls: 2 });
      ctx.restore();
    });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n12, type: "pop" }, { t: T.food0, type: "pop" },
    { t: T.rice, type: "pop" }, { t: T.beans, type: "pop" }, { t: T.chicken, type: "pop" }, { t: T.salsa, type: "pop" }, { t: T.cheese, type: "pop" },
    { t: T.report, type: "swish" }, { t: T.every - 0.15, type: "rise", dur: 0.6 }, { t: T.cut - 0.1, type: "swish" }, { t: T.cut + 0.2, type: "whoosh", dur: 0.4 },
    ...ORDER.slice(0, 4).flatMap((k) => [{ t: S[k].cut, type: "swish" }, { t: S[k].n - 0.1, type: "thud" }, ...S[k].icons.map(([, tt]) => ({ t: tt - 0.05, type: "pop" }))]),
    { t: T.reveal, type: "rise", dur: Math.max(0.5, T.n355 - T.reveal - 0.1) }, { t: T.n355 - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
