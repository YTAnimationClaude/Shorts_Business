// All the gold humans ever mined fits in one small cube (To Scale).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Story: one gold cube with a "?" on its edge -> a ring, a coin and a bar drop in and melt -> 247,000 tons, almost all still here ->
// the 44% that is jewelry slides out of the cube -> a price tag, over $25 trillion -> a stadium you'd think it would fill ->
// a 1-foot cube that weighs 1,200 pounds -> the big cube again: "74 FT" on its edge, then a baseball diamond drawn around it, to scale.
// Numbers (script.json "sources"):
//   224,200 t (World Gold Council, end-Q3 2026) / 19.32 t per m3 = 11,604.6 m3; cube root = 22.64 m = 74.3 ft  -> CUBE = 74 (feet).
//   224,200 t x 1.10231 = 247,138 US tons ("about 247,000 tons").
//   Jewelry 97,645 / 219,891 t (end-2025) = 44.4%  -> the jewelry slab is 0.444 x 74 = 32.9 ft thick (same height and depth as the cube).
//   1 cubic foot of gold: 28,316.8 cm3 x 19.32 g = 547.1 kg = 1,206 lb ("about 1,200 pounds").
//   Baseball infield: a 90-ft square between the bases. The 74-ft cube sits in its middle, 8 ft from each base path (plan 8..82 ft).
//   The scene draws cube and diamond in the same isometric projection with the same scale, so the picture is true to scale;
//   only the bases are drawn larger than their real 15 inches (4 ft) so they can be seen at all.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, keys, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const CUBE = 74, DIAMOND = 90, PAD = (DIAMOND - CUBE) / 2; // 8 ft each side
const C0 = PAD, C1 = PAD + CUBE;                          // cube footprint 8..82 ft
const JEWEL = 97645 / 219891;                             // 0.444
const XS = C0 + JEWEL * CUBE;                              // the split, 40.9 ft
const O = { x: 540, y: 1080, S: 4.6 };                    // plan centre (45,45,0) on screen; 4.6 px per foot
const GOLD_HI = "#FFE08A", GOLD_LO = "#C98A12";

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    gold: wt("hook", /gold/), small: wt("hook", /small/), cube: wt("hook", /cube/),
    every: B.every.start, ring: wt("every", /ring/), coin: wt("every", /coin/), bar: wt("every", /bar/), vault: wt("every", /vault/), melted: wt("every", /melted/), together: wt("every", /together/),
    tons: B.tons.start, n247: wt("tons", /247/), tonsW: wt("tons", /^tons/), still: wt("tons", /still/), exists: wt("tons", /exists/),
    jewelry: B.jewelry.start, half: wt("jewelry", /half/), jewelW: wt("jewelry", /jewelry/),
    worth: B.worth.start, price: wt("worth", /price/), more: wt("worth", /more/), n25: wt("worth", /25/), trillion: wt("worth", /trillion/),
    stadium: B.stadium.start, think: wt("stadium", /think/), fill: wt("stadium", /fill/), stadiumW: wt("stadium", /stadium/),
    dense: B.dense.start, heavy: wt("dense", /heavy/), cubic: wt("dense", /cubic/), foot: wt("dense", /foot/), weighs: wt("dense", /weighs/), n1200: wt("dense", /1,200/), pounds: wt("dense", /pounds/),
    reveal: B.reveal.start, cubeR: wt("reveal", /cube/), n74: wt("reveal", /74/), feet: wt("reveal", /feet/), side: wt("reveal", /side/), smallR: wt("reveal", /small/), inside: wt("reveal", /inside/), baseball: wt("reveal", /baseball/), diamond: wt("reveal", /diamond/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- isometric helpers (plan x, y and height z in feet) ----------
  const P = (o, x, y, z = 0) => [o.x + ((x - 45) - (y - 45)) * 0.866 * o.S, o.y + ((x - 45) + (y - 45)) * 0.5 * o.S - z * o.S];
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  /** A gold block from plan (x0..x1, y0..y1) and height z0..z1, its three visible faces lit. */
  function cuboid(ctx, o, x0, x1, y0, y1, z0, z1, { molten = 0, glint = -1, t = 0, lw = 6 } = {}) {
    const top = [P(o, x0, y0, z1), P(o, x1, y0, z1), P(o, x1, y1, z1), P(o, x0, y1, z1)];
    const left = [P(o, x0, y1, z0), P(o, x1, y1, z0), P(o, x1, y1, z1), P(o, x0, y1, z1)];
    const right = [P(o, x1, y0, z0), P(o, x1, y1, z0), P(o, x1, y1, z1), P(o, x1, y0, z1)];
    const faces = [[left, C.gold, "#E9A825"], [right, GOLD_LO, "#A86F0C"], [top, GOLD_HI, C.gold]];
    faces.forEach(([pts, a, b]) => {
      poly(ctx, pts);
      const ys = pts.map((p) => p[1]), g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fill();
    });
    if (molten > 0) { // the top face turns liquid: white-hot centre, a slow ripple
      ctx.save(); poly(ctx, top); ctx.clip();
      const [cx, cy] = P(o, (x0 + x1) / 2, (y0 + y1) / 2, z1), r = (x1 - x0) * o.S;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,255,235,${0.95 * molten})`); g.addColorStop(0.5, `rgba(255,150,40,${0.75 * molten})`); g.addColorStop(1, `rgba(255,197,61,0)`);
      ctx.fillStyle = g; ctx.fillRect(cx - r * 2, cy - r, r * 4, r * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.5 * molten})`; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { const k = ((t * 0.9 + i / 3) % 1); ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.1 * k, r * 0.55 * k, 0, 0, 7); ctx.stroke(); }
      ctx.restore();
    }
    if (glint >= 0 && glint <= 1) { // a bright band sweeping across the two side faces
      ctx.save(); poly(ctx, left); poly(ctx, right); ctx.clip();
      const [lx] = P(o, x0, y1, 0), [rx] = P(o, x1, y0, 0), gx = lerp(lx - 200, rx + 200, glint);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(gx - 40, 0); ctx.lineTo(gx + 40, 0); ctx.lineTo(gx - 160, 2000); ctx.lineTo(gx - 240, 2000); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.lineJoin = "round"; ctx.lineWidth = lw; ctx.strokeStyle = C.ink;
    [left, right, top].forEach((pts) => { poly(ctx, pts); ctx.stroke(); });
  }

  // ---------- art ----------
  function goldBar(ctx, x, y, w, h) {
    const inset = h * 0.38;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 2 - inset, y - h / 2); ctx.lineTo(x - w / 2 + inset, y - h / 2); ctx.closePath();
    const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, GOLD_HI); g.addColorStop(0.45, C.gold); g.addColorStop(1, GOLD_LO);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + inset + 10, y - h * 0.2); ctx.lineTo(x + w / 2 - inset - 10, y - h * 0.2); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
  }
  function ring(ctx, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    ctx.lineWidth = r * 0.34; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = C.gold; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.8, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = r * 0.06; ctx.strokeStyle = GOLD_HI; ctx.beginPath(); ctx.ellipse(0, -2, r * 0.96, r * 0.76, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    // the stone
    ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.lineTo(r * 0.36, -r * 0.92); ctx.lineTo(0, -r * 0.62); ctx.lineTo(-r * 0.36, -r * 0.92); ctx.closePath();
    ctx.fillStyle = "#E8FBFF"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  function coin(ctx, x, y, r, t) {
    const sq = Math.abs(Math.cos(t * 3)) * 0.75 + 0.25; // spinning
    ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = GOLD_LO; ctx.fill(); ctx.lineWidth = 7 / sq; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 4 / sq; ctx.strokeStyle = "rgba(3,16,11,.5)"; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.22 : r * 0.5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
    ctx.fillStyle = GOLD_HI; ctx.fill(); ctx.lineWidth = 4 / sq; ctx.strokeStyle = "rgba(3,16,11,.55)"; ctx.stroke();
    ctx.restore();
  }

  // ---------- camera: world point (fx, fy) at the screen centre, zoom z ----------
  const camKeys = [
    [0, [540, 960, 0.96]], [T.every, [540, 950, 1.0]],
    [T.tons, [540, 950, 1.0]], [T.n247, [540, 1080, 0.82]],
    [T.jewelry - 0.1, [540, 1080, 0.82]], [T.half + 0.2, [520, 1000, 0.92]],
    [T.worth, [520, 1000, 0.92]], [T.price + 0.2, [540, 960, 0.96]],
    [T.reveal - 0.01, [540, 960, 0.96]], [T.reveal, [540, 980, 1.06]], [T.n74 + 0.1, [540, 960, 1.0]],
    [T.baseball - 0.1, [540, 960, 1.0]], [T.diamond + 0.25, [540, 1010, 0.86]], [D + 0.5, [540, 1010, 0.85]],
  ];
  const cam = (t) => keys(t, camKeys);

  // ---------- the ground: a dark plane, then the ballpark ----------
  function ground(ctx, t) {
    const corners = [P(O, -70, -70), P(O, 160, -70), P(O, 160, 160), P(O, -70, 160)];
    ctx.save(); poly(ctx, corners); ctx.fillStyle = "rgba(3,16,11,.45)"; ctx.fill();
    ctx.strokeStyle = "rgba(244,238,220,.07)"; ctx.lineWidth = 3;
    for (let v = -60; v <= 150; v += 15) { let a = P(O, v, -70), b = P(O, v, 160); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); a = P(O, -70, v); b = P(O, 160, v); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    ctx.restore();
    // the ballpark, from "baseball": grass and dirt spread out from home plate, chalk lines run out, bases pop on "diamond"
    const fk = tw(t, T.baseball - 0.12, T.baseball + 0.4, ease.easeCubicOut);
    if (fk <= 0) return;
    const [hx, hy] = P(O, 90, 90);
    ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, 1700 * fk, 0, 7); ctx.clip();
    // outfield grass with mowing stripes
    poly(ctx, [P(O, -70, -70), P(O, 120, -70), P(O, 120, 120), P(O, -70, 120)]); ctx.fillStyle = "#1C6B43"; ctx.fill();
    ctx.save(); poly(ctx, [P(O, -70, -70), P(O, 120, -70), P(O, 120, 120), P(O, -70, 120)]); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,.05)"; for (let v = -70; v < 120; v += 20) poly(ctx, [P(O, v, -70), P(O, v + 10, -70), P(O, v + 10, 120), P(O, v, 120)]) || ctx.fill();
    ctx.restore();
    // infield dirt: the 90-ft square with a 6-ft border, and the circle round home plate
    poly(ctx, [P(O, -6, -6), P(O, 96, -6), P(O, 96, 96), P(O, -6, 96)]); ctx.fillStyle = "#A8743F"; ctx.fill();
    ctx.save(); ctx.translate(hx, hy); ctx.scale(1, 0.577); ctx.beginPath(); ctx.arc(0, 0, 13 * O.S * 1.22, 0, 7); ctx.restore(); ctx.fill();
    // infield grass inside the base paths (the cube will stand on it)
    poly(ctx, [P(O, 6, 6), P(O, 84, 6), P(O, 84, 84), P(O, 6, 84)]); ctx.fillStyle = "#23804F"; ctx.fill();
    ctx.restore();
    // chalk: the base paths, and the foul lines past first and third
    const lk = tw(t, T.baseball, T.diamond + 0.1, ease.easeCubicOut);
    ctx.save(); ctx.strokeStyle = "#F4EEDC"; ctx.lineWidth = 6; ctx.lineCap = "round";
    const line = (a, b) => { const p = P(O, ...a), q = P(O, lerp(a[0], b[0], lk), lerp(a[1], b[1], lk)); ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); };
    line([90, 90], [90, -60]); line([90, 90], [-60, 90]); line([90, 0], [0, 0]); line([0, 90], [0, 0]);
    ctx.restore();
  }
  // bases: 15 inches in real life, drawn 4 ft so they can be seen; home plate as a pentagon
  function bases(ctx, t) {
    const bk = (i) => pop(t, T.diamond - 0.1 + i * 0.06, 0.3);
    [[90, 0], [0, 0], [0, 90]].forEach(([x, y], i) => {
      const k = bk(i + 1); if (k <= 0) return;
      const [cx, cy] = P(O, x, y, 0), s = 2 * k;
      ctx.save(); poly(ctx, [P(O, x - s, y - s, 0.6 * k), P(O, x + s, y - s, 0.6 * k), P(O, x + s, y + s, 0.6 * k), P(O, x - s, y + s, 0.6 * k)]);
      ctx.fillStyle = C.white; ctx.shadowColor = C.white; ctx.shadowBlur = 30 * bump(t, T.diamond, 0.6); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    });
    const k = bk(0); if (k <= 0) return;
    const s = 2.2 * k;
    ctx.save(); poly(ctx, [P(O, 90 - s, 90 - s, 0.6), P(O, 90 + s * 0.2, 90 - s, 0.6), P(O, 90 + s, 90 + s * 0.2, 0.6), P(O, 90 + s * 0.2, 90 + s, 0.6), P(O, 90 - s, 90 + s * 0.2, 0.6)]);
    ctx.fillStyle = C.white; ctx.shadowColor = C.white; ctx.shadowBlur = 30 * bump(t, T.diamond, 0.6); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }

  // ---------- the big cube ----------
  const cubeAlpha = (t) => (t < T.reveal ? 1 - tw(t, T.stadium - 0.05, T.think) : tw(t, T.reveal - 0.05, T.reveal + 0.15));
  function bigCube(ctx, t) {
    const a = cubeAlpha(t) * (1 - 0.7 * win(t, T.price - 0.1, T.stadium + 0.2, 0.25, 0.2));
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    // drop-in at the reveal; a bounce on "small" and on "74"
    const drop = t >= T.reveal ? (1 - tw(t, T.reveal - 0.02, T.cubeR + 0.12, ease.easeCubicIn)) * 500 : 0;
    const sq = 1 + 0.05 * (bump(t, T.small, 0.4) + bump(t, T.cubeR + 0.12, 0.4) + bump(t, T.n74, 0.4));
    const [bx, by] = P(O, 45, 45, 0);
    ctx.translate(bx, by - drop); ctx.scale(1 / Math.sqrt(sq), sq); ctx.translate(-bx, -by);
    const molten = win(t, T.melted - 0.1, T.tons + 0.4, 0.3, 0.5);
    const glint = t < T.reveal ? tw(t, T.still - 0.1, T.exists + 0.5, ease.easeSinInOut) : tw(t, T.diamond - 0.05, T.diamond + 0.55, ease.easeSinInOut);
    // the jewelry slab slides out to the back left on "half" and slides back for the price
    const out = tw(t, T.half - 0.08, T.half + 0.35, ease.easeCubicOut) * (1 - tw(t, T.worth - 0.05, T.worth + 0.35));
    if (out > 0.001) {
      const dx = -26 * out;
      cuboid(ctx, O, C0 + dx, XS + dx, C0, C1, 0, CUBE, { molten, t });
      cuboid(ctx, O, XS, C1, C0, C1, 0, CUBE, { molten, t, glint: -1 });
      // a ring on the jewelry slab
      const rk = pop(t, T.jewelW - 0.08, 0.32);
      if (rk > 0) {
        const [rx, ry] = P(O, (C0 + XS) / 2 + dx, (C0 + C1) / 2, CUBE);
        ctx.save(); ctx.translate(rx, ry - 30); ctx.scale(rk, rk); ring(ctx, 0, 0, 62); ctx.restore();
      }
    } else cuboid(ctx, O, C0, C1, C0, C1, 0, CUBE, { molten, glint, t });
    ctx.restore();
  }
  /** The dimension on the cube's top front-right edge: "? FT" until "74", then "74 FT". Shown in the hook and the reveal only. */
  function dimension(ctx, t) {
    const a = t < T.reveal ? 1 - tw(t, T.every - 0.1, T.every + 0.25) : tw(t, T.cubeR + 0.1, T.cubeR + 0.35);
    if (a <= 0) return;
    const sq = 1 + 0.05 * bump(t, T.small, 0.4);
    const p = P(O, C1, C1, CUBE * sq), q = P(O, C1, C0, CUBE * sq), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    ctx.save(); ctx.globalAlpha *= a;
    const hot = t >= T.n74 - 0.05;
    ctx.strokeStyle = hot ? C.white : "rgba(244,238,220,.85)"; ctx.lineWidth = 10; ctx.lineCap = "round";
    ctx.shadowColor = C.white; ctx.shadowBlur = hot ? 24 : 0;
    ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke();
    ctx.restore();
    const k = (t < T.reveal ? 1 : 1) * a * (1 + 0.18 * bump(t, T.n74, 0.45) + 0.1 * bump(t, T.feet, 0.4));
    if (!hot) chip(ctx, "? FT", m[0], m[1], k, { size: 64, fg: C.white });
    else chip(ctx, "74 FT", m[0], m[1], k, { size: 70, bg: C.ink, fg: C.gold, edge: C.gold });
  }

  // ---------- "every ring, every coin, every bar": they fall in and melt ----------
  function items(ctx, t) {
    const [tx, ty] = P(O, 45, 45, CUBE);
    const list = [[T.ring, 250, (c, x, y) => ring(c, x, y, 70)], [T.coin, 540, (c, x, y) => coin(c, x, y, 78, t)], [T.bar, 830, (c, x, y) => goldBar(c, x, y, 210, 92)]];
    list.forEach(([t0, x, drawIt], i) => {
      const k = pop(t, t0 - 0.06, 0.3);
      if (k <= 0) return;
      const fall = tw(t, T.melted - 0.05 + i * 0.07, T.melted + 0.3 + i * 0.07, ease.easeCubicIn);
      if (fall >= 1) return;
      const px = lerp(x, tx + (i - 1) * 90, fall), py = lerp(565, ty, fall) + 8 * Math.sin(t * 3 + i);
      ctx.save(); ctx.translate(px, py); const s = k * (1 - 0.6 * fall); ctx.scale(s, s); ctx.rotate(0.08 * Math.sin(t * 2 + i) + fall * (i - 1) * 0.8);
      drawIt(ctx, 0, 0); ctx.restore();
    });
    // "bank vault": two more bars stack onto the first
    const vk = pop(t, T.vault - 0.06, 0.3), fall = tw(t, T.melted + 0.14, T.melted + 0.5, ease.easeCubicIn);
    if (vk > 0 && fall < 1) {
      [[-60, -70], [60, -70], [0, -140]].forEach(([dx, dy], j) => {
        const k = pop(t, T.vault - 0.06 + j * 0.07, 0.3); if (k <= 0) return;
        const px = lerp(830 + dx * 0.9, tx + 90, fall), py = lerp(565 + dy * 0.75 + 8 * Math.sin(t * 3 + 2), ty, fall);
        ctx.save(); ctx.translate(px, py); ctx.scale(k * 0.62 * (1 - 0.6 * fall), k * 0.62 * (1 - 0.6 * fall)); goldBar(ctx, 0, 0, 210, 92); ctx.restore();
      });
    }
  }
  /** "247,000 TONS", one card under the cube. */
  function tonsCard(ctx, t) {
    const a = win(t, T.n247 - 0.1, T.jewelry - 0.05, 0.2, 0.25);
    if (a <= 0) return;
    const k = pop(t, T.n247 - 0.08, 0.32) * (1 + 0.06 * bump(t, T.tonsW, 0.45));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, 1255); ctx.scale(k, k);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 36; rrect(ctx, -380, -105, 760, 210, 30); ctx.fillStyle = "rgba(3,16,11,.94)"; ctx.fill(); ctx.restore();
    rrect(ctx, -380, -105, 760, 210, 30); ctx.lineWidth = 5; ctx.strokeStyle = C.gold; ctx.stroke();
    const s = Math.min(130, 130 * 700 / measure(ctx, "247,000 TONS", FONT, 130));
    const wN = measure(ctx, "247,000 ", FONT, s), wT = measure(ctx, "TONS", FONT, s), x0 = -(wN + wT) / 2;
    text(ctx, "247,000", x0, 4, { font: FONT, size: s, fill: C.gold, align: "left" });
    text(ctx, "TONS", x0 + wN, 4, { font: FONT, size: s, fill: C.white, align: "left" });
    ctx.restore();
  }
  /** "44%" over the jewelry slab. */
  function jewelChip(ctx, t) {
    const a = win(t, T.jewelW - 0.1, T.worth + 0.05, 0.15, 0.2);
    if (a <= 0) return;
    const out = tw(t, T.half - 0.08, T.half + 0.35, ease.easeCubicOut);
    const [x, y] = P(O, (C0 + XS) / 2 - 26 * out, (C0 + C1) / 2, CUBE);
    chip(ctx, "44%", x, y - 125, a * pop(t, T.jewelW, 0.3), { size: 76, bg: C.ink, fg: C.gold, edge: C.gold });
  }

  // ---------- the price tag ----------
  function priceTag(ctx, t) {
    const inK = tw(t, T.price - 0.1, T.price + 0.35, ease.easeBackOut.overshoot(1.4)), outK = tw(t, T.stadium - 0.1, T.stadium + 0.25, ease.easeCubicIn);
    if (inK <= 0 || outK >= 1) return;
    const w = 760, h = 470, cx = 540, cy = lerp(-400, 960, clamp(inK)) - 1500 * outK;
    const swing = 0.05 * Math.sin(t * 2.4) * (1 - clamp(inK - 0.9)) + (1 - clamp(inK)) * 0.3;
    ctx.save(); ctx.translate(cx, cy - h / 2 - 140); ctx.rotate(swing);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, 140 + 64); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -40, 14, 0, 7); ctx.fillStyle = "#B8C6C0"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.translate(0, 140 + h / 2);
    const x0 = -w / 2, y0 = -h / 2;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    ctx.beginPath(); ctx.moveTo(x0 + 110, y0); ctx.lineTo(x0 + w - 110, y0); ctx.lineTo(x0 + w, y0 + 110); ctx.lineTo(x0 + w, y0 + h - 26); ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - 26, y0 + h);
    ctx.lineTo(x0 + 26, y0 + h); ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - 26); ctx.lineTo(x0, y0 + 110); ctx.closePath();
    ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, y0 + 64, 22, 0, 7); ctx.fillStyle = "#06140F"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    const mk = pop(t, T.more - 0.05, 0.3);
    if (mk > 0) text(ctx, "MORE THAN", 0, y0 + 170, { font: FONT, size: 72 * (0.6 + 0.4 * mk), fill: C.ink, alpha: clamp(mk) });
    const nk = pop(t, T.n25 - 0.05, 0.3) * (1 + 0.08 * bump(t, T.trillion, 0.45));
    if (nk > 0) {
      const s0 = 120, s = Math.min(s0, s0 * (w - 80) / measure(ctx, "$25 TRILLION", FONT, s0)) * nk;
      const pW = measure(ctx, "$25 TRILLION", FONT, s) + 50;
      rrect(ctx, -pW / 2, y0 + 320 - s * 0.62, pW, s * 1.24, 18); ctx.fillStyle = C.ink; ctx.fill();
      text(ctx, "$25 TRILLION", 0, y0 + 322, { font: FONT, size: s, fill: C.gold });
    }
    ctx.restore();
  }

  // ---------- "you'd think it would fill a stadium" ----------
  function stadium(ctx, t) {
    const a = win(t, T.stadium - 0.1, T.heavy, 0.25, 0.3);
    if (a <= 0) return;
    const k = tw(t, T.stadium - 0.1, T.think + 0.15, ease.easeCubicOut);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(540, 1000); const s = lerp(0.6, 1, k); ctx.scale(s, s);
    const R = 470, r = 300, f = 0.42, depth = 120;
    // outer wall
    ctx.beginPath(); ctx.ellipse(0, depth, R, R * f, 0, 0, Math.PI); ctx.lineTo(-R, 0); ctx.ellipse(0, 0, R, R * f, 0, Math.PI, 0, true); ctx.closePath();
    ctx.fillStyle = "#33433E"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // stands: rings of seats from the rim down to the field
    for (let i = 0; i <= 6; i++) {
      const rr = lerp(R, r, i / 6);
      ctx.beginPath(); ctx.ellipse(0, i * 10, rr, rr * f, 0, 0, 7); ctx.fillStyle = i % 2 ? "#6F827B" : "#A9BAB3"; ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, R, R * f, 0, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    // four light towers on the rim
    [[-0.8, -1], [0.8, -1], [-0.95, 0.35], [0.95, 0.35]].forEach(([u, v]) => {
      const x = u * R, y = v * R * f * 0.95, hgt = 230;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hgt); ctx.stroke();
      ctx.strokeStyle = "#A9BAB3"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - hgt); ctx.stroke();
      rrect(ctx, x - 50, y - hgt - 40, 100, 50, 8); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    });
    // the field
    ctx.beginPath(); ctx.ellipse(0, 60, r, r * f, 0, 0, 7); ctx.fillStyle = "#1C6B43"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    // gold rising to the brim and over it, then gone on "But"
    const g = tw(t, T.fill - 0.1, T.stadiumW + 0.4, ease.easeCubicOut) * (1 - tw(t, T.dense - 0.05, T.heavy - 0.1, ease.easeCubicIn));
    if (g > 0) {
      const lvl = lerp(60, 30, g), rr = lerp(r * 0.6, r * 1.08, g), dome = 230 * g;
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, lvl, rr, rr * f, 0, 0, Math.PI); ctx.bezierCurveTo(-rr, lvl - dome * 1.2, rr, lvl - dome * 1.2, rr, lvl); ctx.closePath();
      const gg = ctx.createLinearGradient(0, lvl - dome, 0, lvl + rr * f); gg.addColorStop(0, GOLD_HI); gg.addColorStop(0.5, C.gold); gg.addColorStop(1, GOLD_LO);
      ctx.fillStyle = gg; ctx.shadowColor = C.gold; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- "a single cubic foot weighs about 1,200 pounds" ----------
  const SO = { x: 540, y: 1130, S: 230 }; // a 1-ft cube at 230 px per foot, its own plan (centred on 0.5, 0.5)
  const PS = (x, y, z) => [SO.x + ((x - 0.5) - (y - 0.5)) * 0.866 * SO.S, SO.y + ((x - 0.5) + (y - 0.5)) * 0.5 * SO.S - z * SO.S];
  function dense(ctx, t) {
    const a = win(t, T.dense - 0.1, T.reveal - 0.02, 0.2, 0.15);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const press = 14 * bump(t, T.heavy + 0.05, 0.5) + 6 * tw(t, T.heavy, T.heavy + 0.2);
    // the scale: a paper platform on a steel base
    ctx.save(); ctx.translate(540, 1215);
    rrect(ctx, -330, 0, 660, 90, 22); ctx.fillStyle = "#6F827B"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-360, -20 + press); ctx.lineTo(360, -20 + press); ctx.lineTo(320, 20 + press); ctx.lineTo(-320, 20 + press); ctx.closePath();
    ctx.fillStyle = "#B8C6C0"; ctx.fill(); ctx.stroke();
    ctx.restore();
    // the cube drops on "heavy"
    const drop = (1 - tw(t, T.dense + 0.05, T.heavy + 0.05, ease.easeCubicIn)) * 1200;
    ctx.save(); ctx.translate(0, -drop + press);
    const o = { x: SO.x, y: SO.y, S: SO.S }, P1 = (x, y, z) => [o.x + ((x - 0.5) - (y - 0.5)) * 0.866 * o.S, o.y + ((x - 0.5) + (y - 0.5)) * 0.5 * o.S - z * o.S];
    const top = [P1(0, 0, 1), P1(1, 0, 1), P1(1, 1, 1), P1(0, 1, 1)], left = [P1(0, 1, 0), P1(1, 1, 0), P1(1, 1, 1), P1(0, 1, 1)], right = [P1(1, 0, 0), P1(1, 1, 0), P1(1, 1, 1), P1(1, 0, 1)];
    [[left, C.gold], [right, GOLD_LO], [top, GOLD_HI]].forEach(([pts, c]) => { poly(ctx, pts); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = "round"; ctx.stroke(); });
    // "1 FT" on its top front-right edge
    const fk = pop(t, T.cubic - 0.05, 0.3) * (1 + 0.1 * bump(t, T.foot, 0.4));
    if (fk > 0) {
      const p = P1(1, 1, 1), q = P1(1, 0, 1);
      ctx.strokeStyle = C.white; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke();
      chip(ctx, "1 FT", (p[0] + q[0]) / 2 + 30, (p[1] + q[1]) / 2 - 10, fk, { size: 62, bg: C.ink, fg: C.white, edge: "rgba(255,255,255,.4)" });
    }
    ctx.restore();
    // the readout on the scale's base: "0 LB" until "1,200"
    const rk = tw(t, T.heavy, T.heavy + 0.25);
    if (rk > 0) {
      const on = t >= T.n1200 - 0.05, str = on ? "1,200 LB" : "0 LB", s = 92 * (1 + 0.1 * bump(t, T.n1200, 0.45));
      ctx.save(); ctx.globalAlpha *= rk; ctx.translate(540, 1345);
      rrect(ctx, -260, -70, 520, 140, 22); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = on ? C.gold : "rgba(244,238,220,.4)"; ctx.stroke();
      text(ctx, str, 0, 4, { font: FONT, size: Math.min(s, s * 460 / measure(ctx, str, FONT, s)), fill: on ? C.gold : "rgba(244,238,220,.5)" });
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- Buck: he goes where the gold goes ----------
  // screen positions of his centre; at s = 0.3 his feet are 88 px below it
  const buckKeys = [
    [0, [-160, 1240]], [T.gold + 0.2, [-160, 1240]], [T.cube, [170, 1240]],
    [T.every, [170, 1240]], [T.n247 + 0.1, [150, 1120]],
    [T.worth, [150, 1120]], [T.price + 0.2, [140, 1310]],
    [T.stadium, [140, 1310]], [T.think + 0.2, [130, 1290]],
    [T.dense, [150, 1240]], [T.weighs - 0.1, [195, 1102]],
    [T.reveal, [195, 1102]], [T.reveal + 0.01, [-160, 1290]], [T.baseball - 0.3, [-160, 1290]], [T.inside + 0.1, [-160, 1290]], [T.diamond + 0.1, [370, 1268]], [D + 1, [370, 1268]],
  ];
  function buck(ctx, t) {
    const [x, y] = keys(t, buckKeys, ease.easeCubicInOut), [xa, ya] = keys(t - 0.05, buckKeys, ease.easeCubicInOut);
    const moving = Math.hypot(x - xa, y - ya) > 0.8, pushing = t > T.weighs - 0.1 && t < T.reveal;
    let look = [0.7, -0.4];
    if (t > T.every && t < T.tons) look = [0.4, -1];
    else if (t >= T.worth && t < T.stadium) look = [0.8, -0.6];
    const hop = 50 * (bump(t, T.small, 0.45) + bump(t, T.n247, 0.45) + bump(t, T.trillion, 0.5) + bump(t, T.n74, 0.45)) + 80 * bump(t, T.diamond + 0.1, 0.55);
    drawBuck(ctx, x, y - hop, { s: 0.3, t, run: moving || pushing, look, flip: moving && x < xa, tilt: pushing ? -0.35 : -0.1, streaks: moving && Math.abs(x - xa) > 12 });
  }

  // ---------- frame ----------
  function draw(ctx, t, opt = {}) {
    const shake = 0.6 * bump(t, T.n247, 0.35) + 0.7 * bump(t, T.trillion, 0.35) + 1.0 * bump(t, T.heavy + 0.05, 0.4) + 0.7 * bump(t, T.cubeR + 0.12, 0.35) + 0.6 * bump(t, T.diamond, 0.4);
    const sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const [fx, fy, z0] = cam(t), z = z0 * (1 + 0.012 * Math.sin(t * 0.8) + 0.035 * (bump(t, T.small) + bump(t, T.n247) + bump(t, T.n74, 0.5)));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    const ga = t < T.reveal ? 1 - tw(t, T.stadium - 0.1, T.stadium + 0.2) : 1;
    if (ga > 0) { ctx.save(); ctx.globalAlpha *= ga * (t < T.reveal ? 1 : tw(t, T.reveal - 0.05, T.reveal + 0.2)); ground(ctx, t); bases(ctx, t); ctx.restore(); }
    bigCube(ctx, t);
    dimension(ctx, t);
    jewelChip(ctx, t);
    ctx.restore();
    ctx.save(); ctx.translate(sx, sy);
    items(ctx, t);
    tonsCard(ctx, t);
    priceTag(ctx, t);
    stadium(ctx, t);
    dense(ctx, t);
    if (opt.buck !== false) buck(ctx, t);
    ctx.restore();
    if (opt.headline !== false) headline(ctx, "ALL THE GOLD EVER MINED", "FITS IN ONE CUBE", 1, { k2: 1 + 0.08 * (bump(t, T.cube) + bump(t, T.cubeR)) });
    vignette(ctx);
    if (opt.captions !== false) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.small - 0.05, type: "pop" },
    { t: T.ring - 0.06, type: "pop" }, { t: T.coin - 0.06, type: "pop" }, { t: T.bar - 0.06, type: "pop" }, { t: T.vault - 0.06, type: "pop" },
    { t: T.melted - 0.1, type: "rise", dur: Math.max(0.6, T.together - T.melted + 0.3) },
    { t: T.n247 - 0.08, type: "thud" }, { t: T.still - 0.1, type: "swish" },
    { t: T.half - 0.08, type: "whoosh", dur: 0.5 }, { t: T.jewelW - 0.05, type: "pop" },
    { t: T.worth - 0.05, type: "swish" }, { t: T.price - 0.1, type: "whoosh", dur: 0.5 }, { t: T.n25 - 0.05, type: "pop" }, { t: T.trillion - 0.05, type: "thud" },
    { t: T.stadium - 0.1, type: "whoosh", dur: 0.6 }, { t: T.fill - 0.1, type: "rise", dur: Math.max(0.5, T.stadiumW - T.fill + 0.3) },
    { t: T.dense - 0.05, type: "swish" }, { t: T.heavy, type: "thud" }, { t: T.cubic - 0.05, type: "pop" }, { t: T.n1200 - 0.05, type: "thud" },
    { t: T.reveal - 0.05, type: "whoosh", dur: 0.5 }, { t: T.cubeR + 0.1, type: "thud" }, { t: T.n74 - 0.05, type: "pop" },
    { t: T.baseball - 0.12, type: "rise", dur: Math.max(0.5, T.diamond - T.baseball + 0.1) }, { t: T.diamond - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx, T };
};
