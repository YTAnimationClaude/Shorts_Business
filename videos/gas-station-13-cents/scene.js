// A gas station keeps about 13 cents a gallon (The Real Business, idea 3).
// Every time comes from timing.json; nothing is hard-coded in seconds.
// Central picture: one gallon as a glass column, filled in layers to scale, then the station's markup as 35 one-cent coins.
// Scale:
//   The column is one gallon at the 2025 average price of regular, $3.10 (EIA). EIA's 2025 shares: crude oil 51.4%, refining 14.3%,
//   taxes 16.6%, distribution and marketing 17.8%  ->  $1.59, 44 cents, 51 cents, 55 cents. Crude + refining + taxes = 82.3%.
//   The station's 13 cents is 13 / 310 = 4.2% of the column's height (the gold sliver at the top).
//   Coins (NACS, "Who makes money selling gas?"): markup about 35 cents = 35 coins; card fees 8.4 cents -> 8 coins;
//   other selling costs bring expenses to about 22 cents -> 14 coins; 35 - 8 - 14 = 13 coins left.
//   Bars (NACS, 2025 data): fuel is 65.0% of sales dollars and 38.8% of gross profit dollars, so 61.2% of gross profit is made inside.
const path = require("path");
const L = path.resolve(__dirname, "../../engine/lib");
const { clamp, lerp, tw, pop, win, text, measure, rrect, ease } = require(L + "/core");
const { C, FONT, W, H, background, vignette, chip, CHIP, headline } = require(L + "/style");
const { drawBuck } = require(L + "/buck");
const { chunkWords, drawCaptions } = require(L + "/captions");

const PRICE = 310; // cents, EIA 2025 average
const SHARE = { crude: 0.514, refin: 0.143, tax: 0.166, rest: 0.178 };
const KEEP = 13, MARKUP = 35, CARD = 8, OTHER = MARKUP - CARD - KEEP; // 14
const SALES_FUEL = 0.65, PROFIT_FUEL = 0.388;
const money = (c) => (c >= 100 ? `$${(c / 100).toFixed(2)}` : `${Math.round(c)}¢`);

module.exports = ({ timing }) => {
  const B = Object.fromEntries(timing.beats.map((b) => [b.id, b]));
  const wt = (id, re, nth = 0) => { const ws = B[id].words.filter((w) => re.test(w.w)); return (ws[nth] || ws[ws.length - 1] || { t: B[id].start }).t; };
  const chunks = chunkWords(timing), D = timing.duration;
  const T = {
    and: wt("hook", /And/), gallon: wt("hook", /gallon/), keeps: wt("hook", /keeps/), n13: wt("hook", /13/),
    share: B.share.start, n65: wt("share", /65/), sells: wt("share", /sells/),
    chain: B.chain.start, crude: wt("chain", /crude/), refin: wt("chain", /refineries/), taxes: wt("chain", /taxes/), long: wt("chain", /long/), reach: wt("chain", /station\./),
    fees: B.fees.start, markup: wt("fees", /markup/), rent: wt("fees", /rent/), staff: wt("fees", /staff/), n8: wt("fees", /8/), card: wt("fees", /card/),
    left: B.left.start, n13b: wt("left", /13/),
    job: B.job.start, diff: wt("job", /different/), stop: wt("job", /stop/), car: wt("job", /car/),
    reveal: B.reveal.start, n61: wt("reveal", /61/), profit: wt("reveal", /profit/), inside: wt("reveal", /inside/), coffee: wt("reveal", /coffee/), snacks: wt("reveal", /snacks/), drinks: wt("reveal", /drinks/),
  };
  const bump = (t, t0, d = 0.4) => (t < t0 ? 0 : (1 - clamp((t - t0) / d)) ** 2);
  const back = ease.easeBackOut, out = ease.easeCubicOut;
  const GROUND = 1140;

  // ---------- art ----------
  /** Generic fuel pump, 300 x 550, centred on (0, 0). No brand. */
  function pump(ctx, x, y, s, a = 1, price = true) {
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(150, -60); ctx.bezierCurveTo(250, -40, 240, 190, 168, 150); ctx.stroke(); // hose
    ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.lineWidth = 8; ctx.stroke();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16; rrect(ctx, -150, -275, 300, 550, 34); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, -150, -275, 300, 550, 34); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-150, -275, 300, 96); ctx.fillStyle = "rgba(3,16,11,.14)"; ctx.fillRect(-150, 210, 300, 65); ctx.restore();
    text(ctx, "GAS", 0, -224, { font: FONT, size: 64, fill: C.white, ls: 6 });
    rrect(ctx, -116, -150, 232, 150, 16); ctx.fillStyle = C.ink; ctx.fill();
    if (price) { text(ctx, money(PRICE), 0, -92, { font: FONT, size: 74, fill: C.gold }); text(ctx, "A GALLON", 0, -32, { font: FONT, size: 28, fill: C.paper, ls: 2 }); }
    [-76, 0, 76].forEach((bx, i) => { rrect(ctx, bx - 30, 36, 60, 76, 12); ctx.fillStyle = i === 0 ? C.green : "rgba(3,16,11,.22)"; ctx.fill(); });
    rrect(ctx, 138, -110, 44, 130, 14); ctx.fillStyle = C.ink; ctx.fill(); // nozzle holster
    rrect(ctx, -176, 262, 352, 30, 10); ctx.fillStyle = "rgba(244,238,220,.5)"; ctx.fill();
    ctx.restore();
  }
  /** One gallon as a glass column. fill 0..1 raises the liquid; layers 0..1 separates it into its true shares. */
  const COL = { top: 600, bot: 1150, w: 170 };
  function column(ctx, cx, t, { fill = 1, lit = {}, sliver = 0, band = 0, a = 1 } = {}) {
    if (a <= 0) return;
    const h = COL.bot - COL.top, x0 = cx - COL.w / 2, px = h / PRICE; // pixels per cent
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rrect(ctx, x0 - 10, COL.top - 10, COL.w + 20, h + 20, 30); ctx.fillStyle = "rgba(3,16,11,.75)"; ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, x0, COL.top, COL.w, h, 22); ctx.clip();
    const lvl = COL.bot - h * fill, wave = fill < 1 ? Math.sin(t * 9) * 5 : 0;
    ctx.fillStyle = "rgba(244,238,220,.34)"; ctx.fillRect(x0, lvl + wave, COL.w, COL.bot - lvl);
    let y = COL.bot;
    [["crude", "rgba(244,238,220,.20)"], ["refin", "rgba(244,238,220,.46)"], ["tax", C.red], ["rest", C.paper]].forEach(([k, col]) => {
      const hh = h * SHARE[k] / (SHARE.crude + SHARE.refin + SHARE.tax + SHARE.rest); y -= hh;
      if ((lit[k] || 0) > 0) { ctx.globalAlpha = lit[k]; ctx.fillStyle = col; ctx.fillRect(x0, y, COL.w, hh - 3); ctx.globalAlpha = 1; }
    });
    if (band > 0) { ctx.globalAlpha = band; ctx.fillStyle = C.paper; ctx.fillRect(x0, COL.top, COL.w, MARKUP * px); ctx.globalAlpha = 1; }
    if (sliver > 0) { ctx.fillStyle = C.gold; ctx.shadowColor = C.gold; ctx.shadowBlur = 24; ctx.globalAlpha = sliver; ctx.fillRect(x0, COL.top, COL.w, KEEP * px); }
    ctx.restore();
    rrect(ctx, x0 - 10, COL.top - 10, COL.w + 20, h + 20, 30); ctx.lineWidth = 7; ctx.strokeStyle = "rgba(244,238,220,.8)"; ctx.stroke();
    ctx.restore();
  }
  function coin(ctx, x, y, r, kind, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const fillC = kind === "keep" ? C.gold : kind === "card" ? C.red : kind === "other" ? "rgba(244,238,220,.22)" : C.paper;
    if (kind === "keep") { ctx.shadowColor = "rgba(255,197,61,.7)"; ctx.shadowBlur = 18; }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = fillC; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 4; ctx.strokeStyle = kind === "other" ? "rgba(244,238,220,.35)" : "rgba(3,16,11,.55)"; ctx.stroke();
    text(ctx, "1¢", 0, 2, { font: FONT, size: r * 0.72, fill: kind === "other" ? "rgba(244,238,220,.5)" : kind === "card" ? C.white : C.ink });
    ctx.restore();
  }
  /** A bar split in two true shares, with its labels inside. */
  function split(ctx, y, f, lA, lB, colB, k, a, fgB = C.ink) {
    if (a <= 0) return;
    const x0 = 80, w = 850, h = 68, wa = w * f * clamp(k * 1.6), wb = w * (1 - f) * clamp(k * 1.6 - 0.6);
    ctx.save(); ctx.globalAlpha *= a;
    rrect(ctx, x0, y, w, h, 18); ctx.fillStyle = "rgba(255,255,255,.1)"; ctx.fill();
    if (wa > 4) { rrect(ctx, x0, y, wa, h, [18, 0, 0, 18]); ctx.fillStyle = C.white; ctx.fill(); }
    if (wb > 4) { rrect(ctx, x0 + w * f + 5, y, Math.max(1, wb - 5), h, [0, 18, 18, 0]); ctx.fillStyle = colB; ctx.fill(); }
    const fit = (s, room, size) => Math.min(size, size * room / measure(ctx, s, FONT, size));
    if (lA) text(ctx, lA, x0 + w * f / 2, y + h / 2 + 2, { font: FONT, size: fit(lA, w * f - 30, 40), fill: C.ink, alpha: clamp(k * 3 - 1) });
    if (lB) text(ctx, lB, x0 + w * f + w * (1 - f) / 2, y + h / 2 + 2, { font: FONT, size: fit(lB, w * (1 - f) - 30, 40), fill: fgB, alpha: clamp(k * 3 - 2) });
    ctx.restore();
  }
  /** Small car seen from the side, facing left. (x, GROUND) is the middle of its wheelbase. */
  function car(ctx, x, t, dip = 0) {
    ctx.save(); ctx.translate(x, GROUND); ctx.rotate(-0.03 * dip);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    ctx.beginPath(); ctx.moveTo(-70, -112); ctx.lineTo(66, -112); ctx.lineTo(112, -66); ctx.lineTo(-112, -66); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    rrect(ctx, -158, -74, 316, 54, 22); ctx.fill(); ctx.shadowColor = "transparent";
    ctx.beginPath(); ctx.moveTo(-58, -102); ctx.lineTo(-4, -102); ctx.lineTo(-4, -70); ctx.lineTo(-92, -70); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -102); ctx.lineTo(60, -102); ctx.lineTo(92, -70); ctx.lineTo(8, -70); ctx.closePath(); ctx.fill();
    rrect(ctx, -160, -56, 22, 14, 6); ctx.fillStyle = C.gold; ctx.fill();
    [-96, 96].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, -30, 30, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.stroke(); ctx.beginPath(); ctx.arc(wx, -30, 11, 0, 7); ctx.fillStyle = C.paper; ctx.fill(); });
    ctx.restore();
  }
  function icon(ctx, kind, x, y, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    if (kind === "coffee") {
      ctx.beginPath(); ctx.moveTo(-38, -34); ctx.lineTo(38, -34); ctx.lineTo(28, 56); ctx.lineTo(-28, 56); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = "transparent";
      rrect(ctx, -46, -50, 92, 20, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.moveTo(-36, -6); ctx.lineTo(36, -6); ctx.lineTo(32, 26); ctx.lineTo(-32, 26); ctx.closePath(); ctx.fillStyle = "#8A5A2B"; ctx.fill();
    } else if (kind === "snacks") {
      ctx.beginPath(); ctx.moveTo(-40, -52); for (let i = 0; i <= 8; i++) ctx.lineTo(-40 + i * 10, -52 + (i % 2 ? -10 : 0)); ctx.lineTo(46, 0); ctx.lineTo(40, 56); ctx.lineTo(-40, 56); ctx.lineTo(-46, 0); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.shadowColor = "transparent";
      ctx.beginPath(); ctx.ellipse(0, 4, 26, 18, 0, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    } else {
      rrect(ctx, -24, -20, 48, 78, 12); ctx.fillStyle = C.green; ctx.fill(); ctx.shadowColor = "transparent"; rrect(ctx, -11, -50, 22, 34, 6); ctx.fill();
      rrect(ctx, -13, -60, 26, 14, 5); ctx.fillStyle = C.white; ctx.fill(); rrect(ctx, -24, 2, 48, 26, 0); ctx.fillStyle = C.paper; ctx.fill();
    }
    ctx.restore();
  }
  /** The station seen from across the street: canopy, pump, store. lit 0..1 switches the store on. */
  function wide(ctx, t, lit) {
    ctx.strokeStyle = "rgba(244,238,220,.22)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(30, GROUND + 3); ctx.lineTo(1050, GROUND + 3); ctx.stroke();
    // store
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rrect(ctx, 540, 830, 470, GROUND - 830, 8); ctx.fillStyle = "#D9D2BC"; ctx.fill(); ctx.restore();
    rrect(ctx, 524, 786, 502, 52, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.gold; ctx.fillRect(524, 826, 502, 8);
    const glass = (x, y, w, h) => {
      rrect(ctx, x, y, w, h, 8); ctx.fillStyle = C.ink; ctx.fill();
      if (lit > 0) { ctx.save(); ctx.globalAlpha = lit; ctx.shadowColor = C.gold; ctx.shadowBlur = 50; rrect(ctx, x, y, w, h, 8); ctx.fillStyle = "#FFDF8A"; ctx.fill(); ctx.restore(); }
    };
    glass(566, 884, 236, 180); glass(832, 904, 104, GROUND - 904); glass(958, 884, 36, 180);
    if (lit > 0) { ctx.save(); ctx.globalAlpha = lit; ctx.fillStyle = "rgba(3,16,11,.5)"; for (let i = 0; i < 2; i++) ctx.fillRect(578, 940 + i * 60, 212, 8); ctx.restore(); }
    // canopy and pump
    [70, 470].forEach((px) => { ctx.fillStyle = "rgba(244,238,220,.55)"; ctx.fillRect(px - 9, 778, 18, GROUND - 778); });
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; rrect(ctx, 36, 742, 468, 40, 10); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
    ctx.fillStyle = C.red; ctx.fillRect(36, 770, 468, 8);
    pump(ctx, 400, GROUND - 87, 0.31, 1, false);
  }

  // ---------- timeline ----------
  const zin = (t) => tw(t, T.and - 0.12, T.and + 0.5); // close in on the pump
  const zout = (t) => tw(t, T.job - 0.05, T.job + 0.65); // back across the street
  const toCol = (t) => tw(t, T.chain - 0.05, T.chain + 0.5); // the column takes the stage
  const carIn = (t) => tw(t, T.job + 0.25, T.stop + 0.12, out);
  const litK = (t) => tw(t, T.inside - 0.05, T.inside + 0.3);

  function buck(ctx, t) {
    let x, y, s = 0.3, run = false, look = [0.5, -0.3], flip = false, a = 1;
    if (t < T.and - 0.12) { const k = tw(t, 0, T.and - 0.2, ease.easeLinear); x = lerp(880, 600, k); y = GROUND - 90; run = true; flip = true; // leaves the store, heads for the pump
    } else if (t < T.chain) { const k = zin(t); x = lerp(600, 815, k); y = lerp(GROUND - 90, 1026, k) - 60 * bump(t, T.n13, 0.45) - 30 * bump(t, T.n65, 0.4); s = lerp(0.3, 0.42, k); run = k < 0.98; flip = false; look = [-0.6, -0.8];
    } else if (t < T.fees) { // watches the gallon come apart, layer by layer
      const k = toCol(t); x = lerp(815, 726, k); y = lerp(1026, 1236, k) - 34 * (bump(t, T.crude, 0.3) + bump(t, T.refin, 0.3) + bump(t, T.taxes, 0.3) + bump(t, T.long, 0.3)); s = lerp(0.42, 0.34, k); run = k > 0.02 && k < 0.98; flip = run; look = [-0.8, -0.7];
    } else if (t < T.job) { const k = tw(t, T.fees, T.fees + 0.6); x = lerp(726, 215, k); y = lerp(1236, 1244, k) - 34 * bump(t, T.n13b, 0.5); s = lerp(0.34, 0.33, k); run = k < 0.98; flip = k < 0.98; look = [0.8, -0.7];
    } else if (t < T.inside - 0.05) { const k = carIn(t); x = lerp(1330, 215, k) + 6; y = GROUND - 112 - 0.26 * 280 + 6 * bump(t, T.stop + 0.1, 0.3); s = 0.26; a = clamp((t - T.job - 0.2) / 0.2); look = [-0.7, 0.3]; flip = true; // rides in on the car roof
    } else { const k = tw(t, T.inside - 0.05, T.inside + 0.55); x = lerp(221, 884, k); y = lerp(GROUND - 185, GROUND - 90, clamp(k * 4)) - 40 * Math.sin(Math.PI * clamp(k * 4)) - 34 * (bump(t, T.coffee, 0.3) + bump(t, T.snacks, 0.3) + bump(t, T.drinks, 0.3)); s = lerp(0.26, 0.3, k); run = k > 0.2 && k < 0.98; look = [0.6, -0.4]; }
    ctx.save(); ctx.globalAlpha = a; drawBuck(ctx, x, y, { s, t, run, look, flip, streaks: run && s > 0.4 }); ctx.restore();
  }

  function stageA(ctx, t) { // the pump and the gallon up close
    const c = toCol(t), f = tw(t, T.fees - 0.05, T.fees + 0.4), colX = lerp(560, 230, c);
    pump(ctx, 250 - 620 * c, 875 + Math.sin(t * 1.3) * 4, 1, 1 - c);
    const lit = { crude: clamp((t - T.crude + 0.05) / 0.2), refin: clamp((t - T.refin + 0.05) / 0.2), tax: clamp((t - T.taxes + 0.05) / 0.2), rest: clamp((t - T.long + 0.05) / 0.2) };
    Object.keys(lit).forEach((k) => { lit[k] *= 1 - 0.75 * f; });
    column(ctx, colX, t, { fill: tw(t, T.and + 0.2, T.keeps + 0.2, out), lit, sliver: clamp((t - T.n13 + 0.06) / 0.12) * (0.75 + 0.25 * Math.sin(t * 6) ** 2), band: 0.85 * f });
    chip(ctx, `ONE GALLON, ${money(PRICE)}`, lerp(656, 250, c), 1192, pop(t, T.gallon, 0.3) * (1 - f), { size: 30, ...CHIP.paper });
    // the 13 cents, pointed out at the top of the column
    const kA = pop(t, T.n13 - 0.05, 0.3) * (1 - c);
    if (kA > 0) {
      ctx.save(); ctx.globalAlpha = clamp(kA); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(660, 611); ctx.lineTo(716, 611); ctx.lineTo(742, 650); ctx.stroke(); ctx.restore();
      text(ctx, `${KEEP}¢`, 862, 680, { font: FONT, size: 170 * (0.7 + 0.3 * kA), fill: C.gold, alpha: clamp(kA), stroke: C.ink, sw: 18 });
      chip(ctx, "THE STATION KEEPS", 846, 560, kA, { size: 32, ...CHIP.gold });
    }
    // what a station sells
    const sA = win(t, T.share, T.chain + 0.1, 0.2, 0.25);
    split(ctx, 1240, SALES_FUEL, `FUEL ${Math.round(SALES_FUEL * 100)}%`, `STORE ${Math.round((1 - SALES_FUEL) * 100)}%`, "rgba(255,255,255,.2)", tw(t, T.share + 0.05, T.n65 + 0.5, out), sA, C.white);
    chip(ctx, "WHAT A STATION SELLS", 236, 1192, pop(t, T.share + 0.05, 0.28) * clamp((T.chain + 0.1 - t) / 0.2), { size: 28 });
    // where the price of the gallon goes: crude, refineries, taxes, then the rest
    const h = COL.bot - COL.top, rows = [["CRUDE OIL", SHARE.crude, T.crude, 0], ["REFINERIES", SHARE.refin, T.refin, SHARE.crude], ["TAXES", SHARE.tax, T.taxes, SHARE.crude + SHARE.refin], ["THE REST", SHARE.rest, T.long, 1 - SHARE.rest]];
    rows.forEach(([name, sh, t0, below], i) => {
      const k = pop(t, t0 - 0.05, 0.28) * (1 - f); if (k <= 0) return;
      const y = COL.bot - h * (below + sh / 2), a = clamp(k);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "rgba(244,238,220,.7)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(330, y); ctx.lineTo(366, y); ctx.stroke(); ctx.restore();
      text(ctx, name, 384, y, { font: FONT, size: 42 * (0.8 + 0.2 * k), align: "left", fill: i === 2 ? C.red : C.white, alpha: a, stroke: C.ink, sw: 12 });
      text(ctx, money(PRICE * sh), 856, y, { font: FONT, size: 52 * (0.8 + 0.2 * k), align: "right", fill: C.gold, alpha: a, stroke: C.ink, sw: 12 });
    });
    const sumK = pop(t, T.taxes + 0.45, 0.3) * (1 - f);
    chip(ctx, `${Math.round((SHARE.crude + SHARE.refin + SHARE.tax) * 100)}% OF THE PRICE`, 590, 1106, sumK, { size: 38, ...CHIP.gold });
    text(ctx, "the rest: pipelines, trucks and the station", 384, 597, { font: "Inter", size: 27, fill: C.paper, align: "left", alpha: 0.8 * clamp((t - T.reach + 0.3) / 0.2) * (1 - f) });
    // the station's markup, one coin per cent
    if (f > 0) {
      const R = 30, G = 72, cx = 650, cy = 890, lk = tw(t, T.left, T.left + 0.3);
      ctx.save(); ctx.globalAlpha = f; ctx.strokeStyle = "rgba(244,238,220,.5)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(325, COL.top); ctx.lineTo(400, cy - 2 * G - R - 14); ctx.moveTo(325, COL.top + MARKUP * h / PRICE); ctx.lineTo(400, cy + 2 * G + R + 14); ctx.stroke(); ctx.restore();
      for (let i = 0; i < MARKUP; i++) {
        const col = i % 7, row = Math.floor(i / 7), x = cx + (col - 3) * G, y = cy + (row - 2) * G, k = pop(t, T.markup - 0.1 + i * 0.012, 0.22);
        let kind = "all";
        if (i < OTHER) kind = t >= (i < 7 ? T.rent : T.staff) - 0.03 + (i % 7) * 0.02 ? "other" : "all";
        else if (i < OTHER + CARD) kind = t >= T.n8 - 0.03 + (i - OTHER) * 0.03 ? "card" : "all";
        else kind = t >= T.left ? "keep" : "all";
        if (k > 0) coin(ctx, x, y, R, kind, k * (kind === "keep" ? 1 + 0.16 * bump(t, T.n13b, 0.5) : 1));
      }
      chip(ctx, `ITS MARKUP: ABOUT ${MARKUP}¢`, cx, 660, pop(t, T.markup - 0.05, 0.28), { size: 36, ...CHIP.paper });
      const oK = pop(t, T.staff + 0.12, 0.26), cK = pop(t, T.n8 - 0.03, 0.26);
      if (oK > 0) text(ctx, `RENT, STAFF + MORE: ${OTHER}¢`, cx, cy - 1.5 * G, { font: FONT, size: 36 * (0.8 + 0.2 * oK), fill: C.white, stroke: C.ink, sw: 12 });
      chip(ctx, `CARD FEES ${CARD}¢`, cx + 20, cy + 6, cK, { size: 40, ...CHIP.red });
      text(ctx, "1 coin = 1 cent", cx, cy + 2 * G + R + 30, { font: "Inter", size: 26, fill: C.paper, alpha: 0.75 * f });
      const nK = pop(t, T.n13b - 0.05, 0.32);
      if (nK > 0) {
        text(ctx, `${KEEP}¢`, 640, 1206, { font: FONT, size: 172 * (0.7 + 0.3 * nK), fill: C.gold, stroke: C.ink, sw: 18 });
        chip(ctx, "A GALLON, AFTER EXPENSES", 640, 1312, nK, { size: 30, ...CHIP.gold });
      }
    }
    const srcA = win(t, T.crude, T.job, 0.3, 0.2);
    text(ctx, "Sources: EIA (2025 average price), NACS (station costs)", 540, 1376, { font: "Inter", size: 26, fill: C.white, alpha: 0.55 * srcA });
  }

  function stageB(ctx, t, first) { // across the street
    const lit = first ? 0 : litK(t);
    wide(ctx, t, lit);
    if (first) { car(ctx, lerp(215, -420, tw(t, 0, 1.0, ease.easeCubicIn)), t); return; } // the last customer pulls away
    const cK = carIn(t);
    car(ctx, lerp(1330, 215, cK), t, bump(t, T.stop + 0.08, 0.35));
    const jobK = pop(t, T.diff - 0.05, 0.28) * clamp((T.reveal - t) / 0.2);
    chip(ctx, t >= T.stop - 0.04 ? "STOP THE CAR" : "THE PUMP'S JOB:", 270, 660, jobK * (1 + 0.2 * bump(t, T.stop - 0.04, 0.35)), { size: 44, ...(t >= T.stop - 0.04 ? CHIP.gold : CHIP.paper) });
    // 61% of the profit
    const nK = pop(t, T.n61 - 0.05, 0.3);
    if (nK > 0) {
      text(ctx, `${Math.round((1 - PROFIT_FUEL) * 100)}%`, 268, 612, { font: FONT, size: 176 * (0.7 + 0.3 * nK), fill: C.gold, stroke: C.ink, sw: 18 });
      text(ctx, "OF THE PROFIT", 268, 712, { font: FONT, size: 38, fill: C.white, alpha: clamp((t - T.profit + 0.1) / 0.15), stroke: C.ink, sw: 10, ls: 1 });
    }
    const named = t >= T.inside - 0.05;
    split(ctx, 1236, PROFIT_FUEL, `FUEL ${Math.round(PROFIT_FUEL * 100)}%`, named ? `INSIDE ${Math.round((1 - PROFIT_FUEL) * 100)}%` : "?", C.green, tw(t, T.n61, T.profit, out), clamp((t - T.n61 + 0.05) / 0.2));
    icon(ctx, "coffee", 640, 650, 1.15 * pop(t, T.coffee - 0.04, 0.26)); icon(ctx, "snacks", 780, 650, 1.15 * pop(t, T.snacks - 0.04, 0.26)); icon(ctx, "drinks", 920, 650, 1.15 * pop(t, T.drinks - 0.04, 0.26));
    text(ctx, "Source: NACS, 2025 data. Profit means gross profit.", 540, 1376, { font: "Inter", size: 26, fill: C.white, alpha: 0.6 * clamp((t - T.n61) / 0.3) });
  }

  function draw(ctx, t) {
    const shake = 0.8 * bump(t, T.n13, 0.35) + 0.6 * bump(t, T.stop + 0.05, 0.3), sx = Math.sin(t * 90) * 12 * shake, sy = Math.cos(t * 70) * 9 * shake;
    const z = 1 + 0.018 * Math.sin(t * 0.7) + 0.05 * (bump(t, T.n13) + bump(t, T.n65) + bump(t, T.n8, 0.35) + bump(t, T.n13b, 0.5) + bump(t, T.n61, 0.5) + bump(t, T.inside, 0.5));
    background(ctx, t);
    ctx.save(); ctx.translate(540 + sx, 960 + sy); ctx.scale(z, z); ctx.translate(-540, -960);

    const a = zin(t), b = zout(t);
    if (a < 1) { // open on the whole station, then push in on the pump
      ctx.save(); ctx.globalAlpha = 1 - clamp((a - 0.2) / 0.4);
      const push = 1 + 0.07 * tw(t, 0, T.and, ease.easeLinear);
      ctx.translate(lerp(400, 250, a), lerp(1053, 875, a)); ctx.scale(lerp(push, 3.2, a), lerp(push, 3.2, a)); ctx.translate(-400, -1053);
      stageB(ctx, t, true); ctx.restore();
    }
    if (a > 0 && b < 1) {
      ctx.save(); ctx.globalAlpha = clamp((a - 0.15) / 0.45) * (1 - clamp(b / 0.6));
      if (a < 1) { ctx.translate(lerp(400, 250, a), lerp(1053, 875, a)); ctx.scale(lerp(0.31, 1, a), lerp(0.31, 1, a)); ctx.translate(-250, -875); }
      if (b > 0) { ctx.translate(540, 900); ctx.scale(lerp(1, 0.55, b), lerp(1, 0.55, b)); ctx.translate(-540, -900); }
      stageA(ctx, t); ctx.restore();
    }
    if (b > 0) {
      ctx.save(); ctx.globalAlpha = clamp((b - 0.25) / 0.6);
      ctx.translate(540, 960); ctx.scale(lerp(1.7, 1, b), lerp(1.7, 1, b)); ctx.translate(-540, -960);
      stageB(ctx, t, false); ctx.restore();
    }
    headline(ctx, "13¢ A GALLON", "IS ALL IT KEEPS", 1, { k2: 1 + 0.1 * bump(t, T.n13) });
    const named = t >= T.inside - 0.05, qK = pop(t, T.share + 0.1, 0.3) * (1 + 0.12 * bump(t, T.diff, 0.5) + 0.2 * bump(t, T.inside - 0.05, 0.5));
    chip(ctx, named ? "THE REAL PROFIT: INSIDE THE STORE" : "THE REAL PROFIT: ?", 540, 480, qK, { size: 36, ...(named ? CHIP.green : CHIP.gold) });
    buck(ctx, t);
    ctx.restore();
    vignette(ctx);
    drawCaptions(ctx, t, chunks);
  }

  const sfx = [
    { t: 0.02, type: "whoosh", dur: 0.7 }, { t: T.and - 0.12, type: "whoosh", dur: 0.5 }, { t: T.and + 0.2, type: "rise", dur: Math.max(0.4, T.keeps - T.and) }, { t: T.n13 - 0.05, type: "ding" },
    { t: T.share + 0.05, type: "swish" }, { t: T.n65, type: "pop" }, { t: T.chain - 0.05, type: "whoosh", dur: 0.45 },
    { t: T.crude - 0.05, type: "thud" }, { t: T.refin - 0.05, type: "pop" }, { t: T.taxes - 0.05, type: "pop" }, { t: T.taxes + 0.45, type: "beep" }, { t: T.long - 0.05, type: "pop" },
    { t: T.fees - 0.05, type: "swish" }, { t: T.markup - 0.1, type: "rise", dur: 0.5 }, { t: T.rent, type: "pop" }, { t: T.staff, type: "pop" }, { t: T.n8 - 0.03, type: "thud" },
    { t: T.left, type: "swish" }, { t: T.n13b - 0.05, type: "ding" }, { t: T.job - 0.05, type: "whoosh", dur: 0.6 }, { t: T.diff - 0.05, type: "pop" },
    { t: T.stop - 0.04, type: "thud" }, { t: T.n61 - 0.05, type: "ding" }, { t: T.n61, type: "rise", dur: Math.max(0.4, T.profit - T.n61) }, { t: T.inside - 0.05, type: "whoosh", dur: 0.4 },
    { t: T.coffee - 0.04, type: "pop" }, { t: T.snacks - 0.04, type: "pop" }, { t: T.drinks - 0.04, type: "ding" },
  ];
  return { width: W, height: H, fps: 30, duration: D, draw, sfx };
};
