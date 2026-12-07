// AriZona iced tea has cost 99 cents for 30 years (The Real Business, idea arizona-tea-99-cents)
// Every time comes from timing.json; nothing is hard-coded in seconds.
//
// The picture: one big generic tall can (no logo, no brand artwork) with its printed price, "99¢", on a gold badge.
// The can stays on the left; the right-hand panel shows one thing at a time: what prices did (a bar that doubles),
// what the cans cost (an aluminum ingot, then a cost bar that grows 40%), the extra money (a pile of cash and coils
// of metal), the cash swallowed by the can, the thinner wall, then a frame with a "?" that becomes the ad only in the
// last line: the price on the can is the ad.
// Arithmetic (all true scale):
//   prices: CPI-U 1996 = 156.9, 2025 = about 322 -> x2.05; the bar grows from 230 px ($1.00) to 230 x 2.05 = 471.5 px ($2.05)
//   cans: +40% -> the cost bar grows from 300 px to 420 px, the extra 120 px in red
//   can size: 23 oz -> 22 oz -> the can is drawn 22/23 = 0.957 as tall (old height kept as a dashed ghost)
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

// props only (the can and the metal); the channel palette stays as it is
const TEAL = "#58C9B9", TEAL_D = "#2E9C8C", METAL = "#D3D9DC", METAL_D = "#8E989E", METAL_L = "#F2F5F6";
const PRICES = 2.05, CAN_UP = 0.4, OZ = 22 / 23;
const PX = 775, PY = 850, BASE = 1150; // the right-hand panel: centre and the floor the bars stand on
const LX = 590, LY = 1300; // the label zone under the stage (clear of Buck's lane on the left)

module.exports = ({ timing, bare = false }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    tea: wt("hook", /tea/), n99: wt("hook", /99/), n30: wt("hook", /30/),
    printed: B.printed.start, y1996: wt("printed", /1996/), printW: wt("printed", /printed/), big: wt("printed", /big/),
    doubled: B.doubled.start, prices: wt("doubled", /prices/), america: wt("doubled", /America/), dbl: wt("doubled", /doubled/),
    tariff: B.tariff.start, tariffs: wt("tariff", /tariffs/), hit: wt("tariff", /hit/), alu: wt("tariff", /aluminum/), founder: wt("tariff", /founder/), cans: wt("tariff", /cans/), n40: wt("tariff", /40/), more: wt("tariff", /more/),
    million: B.million.start, m40: wt("million", /\$40/), year: wt("million", /year/), m100: wt("million", /100/), pounds: wt("million", /pounds/), metal: wt("million", /metal/),
    absorb: B.absorb.start, swallowed: wt("absorb", /swallowed/), shrank: wt("absorb", /shrank/), oz23: wt("absorb", /23/), oz22: wt("absorb", /22/), made: wt("absorb", /made/), thinner: wt("absorb", /thinner/), kept: wt("absorb", /kept/),
    how: B.how.start, howW: wt("how", /how/), keep: wt("how", /keep/),
    reveal: B.reveal.start, ads: wt("reveal", /ads/), printed2: wt("reveal", /printed/), canR: wt("reveal", /can/), isW: wt("reveal", /^is$/), ad: wt("reveal", /^ad\.?$/i),
  };
  T.adEnd = Math.min(T.ad, D - 0.25); // the answer lands as the last word is said; the video ends on it
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);

  // ---------- where the can is ----------
  function canState(t) {
    const side = tw(t, T.doubled - 0.15, T.doubled + 0.45, ease.easeCubicInOut);
    const x = lerp(540, 320, side), y = lerp(860, 875, side);
    const intro = 1 - tw(t, 0, 0.8, ease.easeCubicOut);
    const s = lerp(1.0, 0.8, side) * (1 + 0.12 * intro + 0.05 * bump(t, T.tea, 0.4) + 0.06 * bump(t, T.big, 0.5) + 0.05 * bump(t, T.kept, 0.5));
    const hk = lerp(1, OZ, tw(t, T.oz22 - 0.1, T.oz22 + 0.35)); // 23 oz -> 22 oz, true scale
    const gulp = bump(t, T.swallowed + 0.55, 0.5); // bulges when it swallows the cash
    return { x, y: y + Math.sin(t * 1.4) * 5, s, hk, gulp, rot: 0.05 * intro - 0.02 * Math.sin(t * 0.8) };
  }
  const CW = 300, CH = 620, RY = 26;
  function drawCan(ctx, t, st, { ghost = 0 } = {}) {
    const { x, y, s, hk, gulp, rot } = st;
    const h = CH * hk, top = -CH / 2 + (CH - h), bot = CH / 2; // the bottom stays on the floor when it shrinks
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + 0.08 * gulp), s * (1 - 0.03 * gulp));
    // shadow
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.filter = "blur(14px)"; ctx.beginPath(); ctx.ellipse(10, bot + 20, CW * 0.62, 30, 0, 0, 7); ctx.fill(); ctx.restore();
    // ghost of the 23-ounce height
    if (ghost > 0) { ctx.save(); ctx.globalAlpha = ghost; ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.ellipse(0, -CH / 2, CW / 2, RY, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-CW / 2, -CH / 2); ctx.lineTo(-CW / 2, top); ctx.moveTo(CW / 2, -CH / 2); ctx.lineTo(CW / 2, top); ctx.stroke(); ctx.restore(); }
    // body
    const body = () => { ctx.beginPath(); ctx.moveTo(-CW / 2, top); ctx.lineTo(-CW / 2, bot); ctx.ellipse(0, bot, CW / 2, RY, 0, Math.PI, 0, true); ctx.lineTo(CW / 2, top); ctx.closePath(); };
    const g = ctx.createLinearGradient(-CW / 2, 0, CW / 2, 0);
    g.addColorStop(0, "#C9C1A9"); g.addColorStop(0.25, C.paper); g.addColorStop(0.42, "#FFFFFF"); g.addColorStop(0.75, C.paper); g.addColorStop(1, "#B3AC95");
    body(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); body(); ctx.clip();
    // the wide coloured band with leaves (generic artwork)
    const b0 = top + h * 0.2, b1 = top + h * 0.8;
    const tg = ctx.createLinearGradient(-CW / 2, 0, CW / 2, 0); tg.addColorStop(0, TEAL_D); tg.addColorStop(0.35, TEAL); tg.addColorStop(0.5, "#8FE0D3"); tg.addColorStop(1, TEAL_D);
    ctx.fillStyle = tg; ctx.fillRect(-CW / 2, b0, CW, b1 - b0);
    ctx.fillStyle = TEAL_D; ctx.globalAlpha = 0.85;
    [[-110, b0 + 40, 0.6], [-70, b1 - 50, -0.5], [105, b0 + 70, 2.4], [90, b1 - 30, 3.6], [-125, (b0 + b1) / 2 + 20, 1.2], [120, (b0 + b1) / 2 - 10, -2.2]].forEach(([lx, ly, a]) => {
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 34, 13, 0, 0, 7); ctx.fill(); ctx.restore();
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.gold; ctx.fillRect(-CW / 2, b0 - 10, CW, 10); ctx.fillRect(-CW / 2, b1, CW, 10);
    // gloss
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.fillRect(-CW / 2 + 52, top, 26, h + RY);
    ctx.restore();
    body(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    // top: metal lid with the tab
    ctx.beginPath(); ctx.ellipse(0, top, CW / 2, RY, 0, 0, 7); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, top + 3, CW / 2 - 18, RY - 9, 0, 0, 7); ctx.fillStyle = METAL_L; ctx.fill();
    ctx.fillStyle = METAL_D; rrect(ctx, -22, top - 8, 44, 16, 8); ctx.fill();
    // the printed price on a gold badge
    const by = top + h * 0.5, kb = 1 + 0.18 * bump(t, T.n99, 0.45) + 0.22 * bump(t, T.printW, 0.4) + 0.2 * bump(t, T.kept, 0.45) + 0.2 * bump(t, T.printed2, 0.5) + 0.25 * bump(t, T.isW, 0.5);
    const glow = Math.max(win(t, T.kept - 0.05, T.how, 0.15, 0.4), win(t, T.printed2 - 0.1, D + 1, 0.2, 0.1));
    ctx.save(); ctx.translate(0, by); ctx.scale(kb, kb);
    if (glow > 0) { ctx.shadowColor = `rgba(255,197,61,${0.9 * glow})`; ctx.shadowBlur = 40 + 15 * Math.sin(t * 6); }
    ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, "99¢", 0, 6, { font: FONT, size: 86, fill: C.ink });
    ctx.restore();
    ctx.restore();
    return { mouth: [x, y + (top - 0) * s], badge: [x, y + by * s], scale: s };
  }

  // ---------- the rubber stamp that prints the price (1996) ----------
  function stamp(ctx, t, at) {
    const a = win(t, T.y1996 - 0.1, T.printW + 0.7, 0.15, 0.3);
    if (a <= 0) return;
    // pressed (0) on "printed", raised (1) before and after; it comes in from the right
    const press = 1 - Math.sin(Math.PI * clamp((t - (T.printW - 0.3)) / 0.6));
    const enter = 1 - tw(t, T.y1996 - 0.1, T.y1996 + 0.35, ease.easeCubicOut);
    const x = at[0] + 120 * press + 400 * enter, y = at[1] + 12 - 240 * press;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(0.12 * press); ctx.scale(0.95, 0.95);
    rrect(ctx, -26, -150, 52, 100, 18); ctx.fillStyle = "#8B5A2B"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -160, 40, 0, 7); ctx.fillStyle = "#A86F38"; ctx.fill(); ctx.stroke();
    rrect(ctx, -120, -56, 240, 62, 12); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#8B5A2B"; ctx.stroke();
    ctx.restore();
  }

  // ---------- calendar pages flying off behind the can on "30 years" ----------
  function pages(ctx, t, cx, cy) {
    for (let i = 0; i < 7; i++) {
      const t0 = T.n30 - 0.15 + i * 0.08, k = clamp((t - t0) / 0.9);
      if (k <= 0 || k >= 1) continue;
      const side = i % 2 ? 1 : -1, x = cx + side * (120 + 260 * k + i * 8), y = cy - 120 - 340 * k + 120 * k * k;
      ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(x, y); ctx.rotate(side * (0.3 + 2.2 * k));
      rrect(ctx, -60, -70, 120, 140, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.fillStyle = C.red; ctx.fillRect(-60, -70, 120, 30);
      ctx.fillStyle = "rgba(3,16,11,.25)"; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) ctx.fillRect(-46 + c * 25, -24 + r * 28, 16, 16);
      ctx.restore();
    }
  }

  // ---------- the right-hand panel ----------
  function basket(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-46, -24); ctx.lineTo(46, -24); ctx.lineTo(34, 26); ctx.lineTo(-34, 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -24, 34, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = C.paper; for (let i = 0; i < 3; i++) ctx.fillRect(-24 + i * 18, -14, 8, 30);
    ctx.restore();
  }
  function miniCan(ctx, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    rrect(ctx, -22, -40, 44, 80, 10); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = TEAL; ctx.fillRect(-22, -22, 44, 40);
    ctx.restore();
  }
  function priceBar(ctx, t) { // "prices across America have roughly doubled": $1.00 of 1996 shopping -> $2.05
    const a = win(t, T.doubled + 0.1, T.tariff + 0.05, 0.25, 0.3);
    if (a <= 0) return;
    const grow = tw(t, T.dbl - 0.25, T.dbl + 0.45, ease.easeBackOut.overshoot(1.2));
    const h1 = 230, h = h1 * lerp(1, PRICES, grow) * pop(t, T.doubled + 0.1, 0.4), w = 170;
    ctx.save(); ctx.globalAlpha = a;
    // the 1996 height stays as a dashed line
    if (grow > 0) { ctx.save(); ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.globalAlpha = a * 0.7; ctx.beginPath(); ctx.moveTo(PX - w / 2 - 30, BASE - h1); ctx.lineTo(PX + w / 2 + 30, BASE - h1); ctx.stroke(); ctx.restore(); }
    rrect(ctx, PX - w / 2, BASE - h, w, h, 14); ctx.fillStyle = C.green; ctx.shadowColor = C.green; ctx.shadowBlur = 24; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    basket(ctx, PX, BASE - 60, pop(t, T.prices - 0.05, 0.3) * (1 + 0.15 * bump(t, T.america, 0.4)));
    // price tag on top, counting up as "doubled" is said
    const v = lerp(1, PRICES, grow), k = 0.85 + 0.15 * pop(t, T.doubled + 0.15, 0.3) + 0.12 * bump(t, T.dbl + 0.3, 0.4);
    ctx.save(); ctx.translate(PX, BASE - h - 70); ctx.scale(k, k);
    rrect(ctx, -125, -50, 250, 100, 22); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    text(ctx, `$${v.toFixed(2)}`, 0, 4, { font: FONT, size: 70, fill: C.ink });
    ctx.restore();
    ctx.restore();
  }
  function ingot(ctx, t) { // "tariffs hit aluminum"
    const a = win(t, T.tariff - 0.05, T.cans + 0.1, 0.15, 0.3);
    if (a <= 0) return;
    const drop = tw(t, T.tariff - 0.05, T.tariff + 0.35, ease.easeBounceOut), y = lerp(560, 860, drop);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, y + 6 * bump(t, T.hit, 0.3)); ctx.scale(1.15, 1.15);
    const g = ctx.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, METAL_L); g.addColorStop(1, METAL_D);
    ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(120, -60); ctx.lineTo(160, 60); ctx.lineTo(-160, 60); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(-100, -48, 140, 10);
    // the tariff stamp lands on "hit"
    const sk = pop(t, T.hit - 0.05, 0.3);
    if (sk > 0) { ctx.save(); ctx.translate(0, 6); ctx.rotate(-0.14); ctx.scale(sk, sk); rrect(ctx, -140, -40, 280, 80, 12); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.stroke(); text(ctx, "TARIFF", 0, 4, { font: FONT, size: 60, fill: C.red }); ctx.restore(); }
    ctx.restore();
  }
  function costBar(ctx, t) { // "his cans now cost about 40% more": 300 px -> 420 px
    const a = win(t, T.cans - 0.1, T.million + 0.1, 0.2, 0.3);
    if (a <= 0) return;
    const h1 = 300 * pop(t, T.cans - 0.1, 0.45), extra = 300 * CAN_UP * tw(t, T.n40 - 0.15, T.n40 + 0.4, ease.easeBackOut.overshoot(1.3)), w = 170;
    ctx.save(); ctx.globalAlpha = a;
    rrect(ctx, PX - w / 2, BASE - h1, w, h1, 14); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    miniCan(ctx, PX, BASE - 90, 1.5 * pop(t, T.cans, 0.3));
    if (extra > 1) {
      rrect(ctx, PX - w / 2, BASE - h1 - extra, w, extra + 14, 14); ctx.fillStyle = C.red; ctx.shadowColor = C.red; ctx.shadowBlur = 26; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
      const k = pop(t, T.n40, 0.3) * (1 + 0.12 * bump(t, T.more, 0.4));
      ctx.save(); ctx.translate(PX, BASE - h1 - extra - 70); ctx.scale(k, k); text(ctx, "+40%", 0, 0, { font: FONT, size: 100, fill: C.red, stroke: C.ink, sw: 16 }); ctx.restore();
    }
    ctx.restore();
  }
  // the extra money and the metal, then swallowed by the can
  const BUNDLES = []; { const rows = [5, 4, 3, 2]; rows.forEach((n, r) => { for (let i = 0; i < n; i++) BUNDLES.push({ x: (i - (n - 1) / 2) * 74, y: -r * 40, i: BUNDLES.length }); }); }
  const COILS = [[-110, 0], [0, 0], [110, 0], [-55, -92], [55, -92]];
  function flyTo(t, i, n, from, to) { // the k of item i of n flying into the can's mouth
    const t0 = T.swallowed - 0.05 + 0.4 * i / n, k = clamp((t - t0) / 0.5);
    return { k, x: lerp(from[0], to[0], k), y: lerp(from[1], to[1], k) - 220 * Math.sin(Math.PI * k), s: 1 - 0.75 * k };
  }
  function bundle(ctx, x, y, s, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
    rrect(ctx, -34, -18, 68, 36, 6); ctx.fillStyle = C.green; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.red; ctx.fillRect(-7, -18, 14, 36); ctx.beginPath(); ctx.arc(-20, 0, 7, 0, 7); ctx.fillStyle = "rgba(3,16,11,.35)"; ctx.fill();
    ctx.restore();
  }
  function coil(ctx, x, y, s, a, spin) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(spin);
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = METAL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = METAL_D; ctx.lineWidth = 4; [38, 28, 18].forEach((r) => { ctx.beginPath(); ctx.arc(0, 0, r, 0.3, 6.1); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
  }
  function pile(ctx, t, mouth) {
    if (t < T.m40 - 0.2 || t > T.swallowed + 1.2) return;
    const n = BUNDLES.length + COILS.length;
    BUNDLES.forEach((b, i) => {
      const k0 = pop(t, T.m40 - 0.15 + 0.035 * i, 0.3); if (k0 <= 0) return;
      const from = [PX + b.x, BASE - 260 + b.y], f = flyTo(t, i, n, from, mouth);
      if (f.k >= 1) return; bundle(ctx, f.x, f.y, k0 * f.s * 1.15, 1);
    });
    COILS.forEach(([cx, cy], i) => {
      const roll = tw(t, T.m100 - 0.1 + 0.07 * i, T.m100 + 0.4 + 0.07 * i, ease.easeCubicOut); if (roll <= 0) return;
      const from = [PX + cx + lerp(300, 0, roll), BASE - 50 + cy], f = flyTo(t, BUNDLES.length + i, n, from, mouth);
      if (f.k >= 1) return; coil(ctx, f.x, f.y, f.s * 0.95, 1, -(1 - roll) * 6);
    });
  }
  function wall(ctx, t) { // "made the metal thinner": the can's wall seen from above, getting thinner
    const a = win(t, T.made - 0.1, T.how - 0.05, 0.2, 0.3);
    if (a <= 0) return;
    const k = pop(t, T.made - 0.1, 0.35), th = lerp(46, 24, tw(t, T.thinner - 0.1, T.thinner + 0.4));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, PY + 40); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, 165, 0, 7); ctx.arc(0, 0, 165 - th, 0, 7, true); const g = ctx.createLinearGradient(-165, -165, 165, 165); g.addColorStop(0, METAL_L); g.addColorStop(1, METAL_D); ctx.fillStyle = g; ctx.fill("evenodd");
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 165, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 165 - th, 0, 7); ctx.stroke();
    // a magnifier on the wall
    ctx.lineWidth = 10; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.arc(118, -118, 62, 0, 7); ctx.stroke(); ctx.lineCap = "round"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(162, -74); ctx.lineTo(205, -31); ctx.stroke();
    ctx.restore();
  }
  // the hidden slice: a frame with a "?" that becomes the ad in the last line
  function frame(ctx, t, badgeAt) {
    const a = win(t, T.how - 0.05, D + 1, 0.2, 0.1);
    if (a <= 0) return;
    const k = pop(t, T.how - 0.05, 0.4) * (1 + 0.06 * bump(t, T.howW, 0.4) + 0.05 * bump(t, T.ads, 0.4) + 0.08 * bump(t, T.adEnd, 0.5));
    const tv = tw(t, T.ads - 0.15, T.ads + 0.2); // it becomes an ad screen on "ads"
    const fw = 400, fh = 300, fy = PY - 30;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(PX, fy); ctx.scale(k, k);
    // legs of the billboard
    if (tv > 0) { ctx.save(); ctx.globalAlpha = a * tv; ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; [-110, 110].forEach((lx) => { ctx.fillRect(lx - 12, fh / 2, 24, 150 * tv); ctx.strokeRect(lx - 12, fh / 2, 24, 150 * tv); }); ctx.restore(); }
    const lit = t >= T.adEnd - 0.05;
    ctx.save(); if (lit) { ctx.shadowColor = C.gold; ctx.shadowBlur = 60 + 20 * Math.sin(t * 8); }
    rrect(ctx, -fw / 2, -fh / 2, fw, fh, 26); ctx.fillStyle = "rgba(3,16,11,.92)"; ctx.fill(); ctx.restore();
    ctx.lineWidth = 10; ctx.strokeStyle = lit ? C.gold : C.paper; rrect(ctx, -fw / 2, -fh / 2, fw, fh, 26); ctx.stroke();
    if (!lit) {
      const qA = 1 - tv;
      if (qA > 0) text(ctx, "?", 0, 8, { font: FONT, size: 210 * (1 + 0.05 * Math.sin(t * 5)), fill: C.gold, alpha: a * qA, stroke: C.ink, sw: 14 });
      if (tv > 0) { // "ADS", crossed out: it barely pays for them
        text(ctx, "ADS", 0, 6, { font: FONT, size: 140, fill: C.white, alpha: a * tv, stroke: C.ink, sw: 12 });
        const x1 = tw(t, T.ads + 0.05, T.ads + 0.35);
        if (x1 > 0) { ctx.save(); ctx.lineCap = "round"; ctx.lineWidth = 22; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(-150, -95); ctx.lineTo(-150 + 300 * x1, -95 + 190 * x1); ctx.stroke(); const x2 = tw(t, T.ads + 0.2, T.ads + 0.5); if (x2 > 0) { ctx.beginPath(); ctx.moveTo(150, -95); ctx.lineTo(150 - 300 * x2, -95 + 190 * x2); ctx.stroke(); } ctx.restore(); }
      }
    } else { // the price on the can is the ad
      const kk = 0.7 + 0.3 * pop(t, T.adEnd - 0.05, 0.3);
      ctx.save(); ctx.scale(kk, kk); ctx.beginPath(); ctx.arc(0, 0, 125, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, "99¢", 0, 8, { font: FONT, size: 108, fill: C.ink }); ctx.restore();
    }
    ctx.restore();
    // the badge flies from the can to the screen on "is the ad"
    const f = clamp((t - (T.isW - 0.05)) / Math.max(0.2, T.adEnd - T.isW)); if (f > 0 && f < 1 && badgeAt) {
      const x = lerp(badgeAt[0], PX, ease.easeCubicInOut(f)), y = lerp(badgeAt[1], fy, ease.easeCubicInOut(f)) - 160 * Math.sin(Math.PI * f), s = lerp(0.8, 1.2, f);
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.25 * Math.sin(Math.PI * f)); ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowColor = "transparent"; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); text(ctx, "99¢", 0, 6, { font: FONT, size: 86, fill: C.ink }); ctx.restore();
    }
  }

  // ---------- labels under the stage: one at a time ----------
  function label(ctx, t, str, t0, t1, { color = C.white, size = 104, sub, subAt } = {}) {
    const a = win(t, t0, t1, 0.15, 0.2); if (a <= 0) return;
    const k = 0.75 + 0.25 * pop(t, t0, 0.3);
    ctx.save(); ctx.translate(LX, LY); ctx.scale(k, k);
    text(ctx, str, 0, sub ? -26 : 0, { font: FONT, size, fill: color, alpha: a, stroke: C.ink, sw: 16 });
    if (sub && t >= subAt) text(ctx, sub, 0, 62, { font: FONT, size: 50, fill: C.paper, alpha: a * clamp((t - subAt) / 0.15), stroke: C.ink, sw: 12, ls: 2 });
    ctx.restore();
  }

  // ---------- Buck goes where the money goes ----------
  function buck(ctx, t) {
    const home = [112, 1262], panel = [905, 1238];
    const hop = (t0, h = 40) => h * Math.sin(Math.PI * clamp((t - t0) / 0.45));
    const go = (a, b, t0) => { const k = tw(t, t0, t0 + 0.55); return { k, x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k) - 70 * Math.sin(Math.PI * k), run: k > 0 && k < 1, flip: b[0] < a[0] && k > 0 && k < 1 }; };
    let p;
    if (t < T.doubled) { const k = tw(t, 0, 0.9, ease.easeCubicOut); p = { x: lerp(-120, home[0], k), y: home[1], run: k < 1, flip: false }; }
    else if (t < T.million - 0.35) p = go(home, panel, T.doubled);
    else p = go(panel, home, T.million - 0.35);
    let y = p.y - hop(T.n99, 36) - hop(T.n30, 30) - hop(T.printW, 40) - hop(T.dbl, 40) - hop(T.n40, 40) - hop(T.m40, 40) - hop(T.kept, 44) - hop(T.adEnd - 0.05, 60);
    let look = [0.7, -0.4], flip = p.flip;
    if (t >= T.doubled && t < T.million - 0.35 && !p.run) { flip = true; look = [-0.7, -0.4]; look = [-look[0], look[1]]; }
    if (t >= T.how) look = [0.8, -0.3];
    drawBuck(ctx, p.x, y, { s: 0.27, t, run: p.run, look, flip });
  }

  function draw(ctx, t) {
    const shake = bump(t, T.adEnd, 0.4) + 0.6 * bump(t, T.hit, 0.3), sx = Math.sin(t * 90) * 10 * shake, sy = Math.cos(t * 70) * 8 * shake;
    const z = 1 + 0.016 * Math.sin(t * 0.7) + 0.04 * (1 - tw(t, 0, 1.4, ease.easeCubicOut)) + 0.03 * bump(t, T.n99, 0.5) + 0.035 * bump(t, T.dbl, 0.5) + 0.035 * bump(t, T.n40, 0.5) + 0.03 * bump(t, T.m40, 0.5) + 0.05 * bump(t, T.adEnd, 0.5)
      + 0.05 * win(t, T.printed, T.doubled, 0.6, 0.4) + 0.035 * win(t, T.reveal, D + 1, 0.6, 0.2);
    const zy = 960 - 70 * win(t, T.printed, T.doubled, 0.6, 0.4); // close in on the can while the price is printed
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, zy + sy); ctx.scale(z, z); ctx.translate(-540, -zy);
    if (!bare) headline(ctx, "ARIZONA ICED TEA", "99¢ FOR 30 YEARS", 1, { k2: 1 + 0.07 * bump(t, T.n99, 0.5) + 0.07 * bump(t, T.n30, 0.5) });

    const st = canState(t);
    pages(ctx, t, st.x, st.y);
    const can = drawCan(ctx, t, st, { ghost: win(t, T.oz22 - 0.1, T.made + 0.2, 0.2, 0.3) });
    stamp(ctx, t, can.badge);

    priceBar(ctx, t);
    ingot(ctx, t);
    costBar(ctx, t);
    pile(ctx, t, can.mouth);
    wall(ctx, t);
    frame(ctx, t, can.badge);

    label(ctx, t, "$40 MILLION", T.m40 - 0.1, T.m100 - 0.1, { color: C.red, sub: "A YEAR", subAt: T.year - 0.05 });
    label(ctx, t, "100 MILLION LB", T.m100 - 0.1, T.swallowed - 0.1, { size: 84, sub: "OF METAL", subAt: T.metal - 0.05 });
    label(ctx, t, "23 OZ", T.oz23 - 0.1, T.oz22 - 0.1);
    label(ctx, t, "22 OZ", T.oz22 - 0.1, T.made - 0.05, { color: C.gold });

    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    if (!bare) drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.6 }, { t: T.n99, type: "pop" }, { t: T.n30 - 0.1, type: "swish" },
    { t: T.y1996, type: "pop" }, { t: T.printW, type: "thud" }, { t: T.big, type: "pop" },
    { t: T.doubled - 0.1, type: "swish" }, { t: T.prices, type: "pop" }, { t: T.dbl - 0.25, type: "rise", dur: 0.7 },
    { t: T.tariff - 0.05, type: "whoosh", dur: 0.4 }, { t: T.hit, type: "thud" }, { t: T.cans, type: "pop" }, { t: T.n40 - 0.15, type: "rise", dur: 0.55 }, { t: T.n40 + 0.3, type: "thud" },
    { t: T.m40 - 0.15, type: "rise", dur: 0.6 }, { t: T.m40 + 0.4, type: "thud" }, { t: T.m100, type: "swish" },
    { t: T.swallowed, type: "whoosh", dur: 0.6 }, { t: T.swallowed + 0.55, type: "thud" }, { t: T.oz23, type: "pop" }, { t: T.oz22, type: "pop" }, { t: T.made, type: "pop" }, { t: T.kept, type: "thud" },
    { t: T.how - 0.05, type: "swish" }, { t: T.ads + 0.05, type: "thud" }, { t: T.isW - 0.05, type: "rise", dur: Math.max(0.3, T.adEnd - T.isW) }, { t: T.adEnd - 0.05, type: "thud" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
